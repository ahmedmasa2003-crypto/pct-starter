import request from 'supertest';

import { createApp } from '../app';
import * as institutionRepository from '../repositories/institution.repository';
import * as userRepository from '../repositories/user.repository';
import type { UserLanguage, UserRecord, UserRole, UserStatus } from '../repositories/user.repository';
import { hashPassword } from '../utils/password';

jest.mock('../repositories/user.repository');
jest.mock('../repositories/institution.repository');

const mockedUserRepo = jest.mocked(userRepository);
const mockedInstitutionRepo = jest.mocked(institutionRepository);

// Plain fields only (no RowDataPacket) so overriding one field doesn't drag
// in mysql2's branded `constructor` property.
interface UserRecordFields {
  id: number;
  full_name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  bio: string | null;
  language: UserLanguage;
  institution_id: number | null;
  status: UserStatus;
  created_at: Date;
}

function buildUserRecord(overrides: Partial<UserRecordFields> = {}): UserRecord {
  const fields: UserRecordFields = {
    id: 1,
    full_name: 'Test Student',
    email: 'student@example.com',
    password_hash: 'unused-in-this-test',
    role: 'student',
    bio: null,
    language: 'en',
    institution_id: null,
    status: 'active',
    created_at: new Date('2026-01-01'),
    ...overrides,
  };
  return fields as UserRecord;
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('POST /api/auth/register', () => {
  it('creates a new user and never returns the password hash', async () => {
    mockedUserRepo.findByEmail.mockResolvedValue(null);
    mockedUserRepo.create.mockResolvedValue(buildUserRecord());

    const response = await request(createApp()).post('/api/auth/register').send({
      fullName: 'Test Student',
      email: 'student@example.com',
      password: 'password123',
    });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe('student@example.com');
    expect(response.body.user.password_hash).toBeUndefined();
    expect(response.body.user.passwordHash).toBeUndefined();
  });

  it('rejects an email that is already registered', async () => {
    mockedUserRepo.findByEmail.mockResolvedValue(buildUserRecord());

    const response = await request(createApp()).post('/api/auth/register').send({
      fullName: 'Test Student',
      email: 'student@example.com',
      password: 'password123',
    });

    expect(response.status).toBe(409);
  });

  it('rejects an invalid institution join code', async () => {
    mockedUserRepo.findByEmail.mockResolvedValue(null);
    mockedInstitutionRepo.findByJoinCode.mockResolvedValue(null);

    const response = await request(createApp()).post('/api/auth/register').send({
      fullName: 'Test Student',
      email: 'student@example.com',
      password: 'password123',
      institutionJoinCode: 'DOES-NOT-EXIST',
    });

    expect(response.status).toBe(400);
  });

  it('rejects a password shorter than 8 characters', async () => {
    const response = await request(createApp()).post('/api/auth/register').send({
      fullName: 'Test Student',
      email: 'student@example.com',
      password: '123',
    });

    expect(response.status).toBe(400);
    expect(mockedUserRepo.create).not.toHaveBeenCalled();
  });
});

describe('POST /api/auth/login', () => {
  it('returns a token for correct credentials', async () => {
    const passwordHash = await hashPassword('password123');
    mockedUserRepo.findByEmail.mockResolvedValue(buildUserRecord({ password_hash: passwordHash }));

    const response = await request(createApp()).post('/api/auth/login').send({
      email: 'student@example.com',
      password: 'password123',
    });

    expect(response.status).toBe(200);
    expect(typeof response.body.token).toBe('string');
  });

  it('gives the same generic error for a wrong password as for an unknown email', async () => {
    const passwordHash = await hashPassword('password123');
    mockedUserRepo.findByEmail.mockResolvedValue(buildUserRecord({ password_hash: passwordHash }));

    const wrongPassword = await request(createApp()).post('/api/auth/login').send({
      email: 'student@example.com',
      password: 'wrong-password',
    });

    mockedUserRepo.findByEmail.mockResolvedValue(null);
    const unknownEmail = await request(createApp()).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'password123',
    });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.error).toBe('Email or password is incorrect');
    expect(unknownEmail.body.error).toBe(wrongPassword.body.error);
  });

  it('rejects a suspended account even with the correct password', async () => {
    const passwordHash = await hashPassword('password123');
    mockedUserRepo.findByEmail.mockResolvedValue(
      buildUserRecord({ password_hash: passwordHash, status: 'suspended' }),
    );

    const response = await request(createApp()).post('/api/auth/login').send({
      email: 'student@example.com',
      password: 'password123',
    });

    expect(response.status).toBe(403);
  });
});

describe('GET /api/auth/me', () => {
  it('rejects requests without a token', async () => {
    const response = await request(createApp()).get('/api/auth/me');

    expect(response.status).toBe(401);
  });

  it('returns the current user for a valid token', async () => {
    const passwordHash = await hashPassword('password123');
    mockedUserRepo.findByEmail.mockResolvedValue(buildUserRecord({ password_hash: passwordHash }));

    const loginResponse = await request(createApp()).post('/api/auth/login').send({
      email: 'student@example.com',
      password: 'password123',
    });
    const token: string = loginResponse.body.token;

    mockedUserRepo.findById.mockResolvedValue(buildUserRecord({ password_hash: passwordHash }));

    const response = await request(createApp())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe('student@example.com');
  });
});
