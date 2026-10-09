import request from 'supertest';

import { createApp } from '../app';
import * as certificationRepository from '../repositories/certification.repository';
import * as institutionRepository from '../repositories/institution.repository';
import * as userCertRepository from '../repositories/user-cert.repository';
import * as userRepository from '../repositories/user.repository';
import { signToken } from '../utils/jwt';

jest.mock('../repositories/certification.repository');
jest.mock('../repositories/institution.repository');
jest.mock('../repositories/user-cert.repository');
jest.mock('../repositories/user.repository');

const mockedCertRepo = jest.mocked(certificationRepository);
const mockedInstitutionRepo = jest.mocked(institutionRepository);
const mockedUserCertRepo = jest.mocked(userCertRepository);
const mockedUserRepo = jest.mocked(userRepository);

const clientAuthHeader = `Bearer ${signToken({ sub: 1, role: 'client' })}`;
const studentAuthHeader = `Bearer ${signToken({ sub: 2, role: 'student' })}`;

beforeEach(() => {
  jest.clearAllMocks();
});

describe('role gating', () => {
  it('blocks a student from any /api/client route', async () => {
    const response = await request(createApp())
      .get('/api/client/dashboard')
      .set('Authorization', studentAuthHeader);
    expect(response.status).toBe(403);
  });
});

describe('institution scoping', () => {
  it('rejects a client account with no institution', async () => {
    mockedUserRepo.findById.mockResolvedValue({ id: 1, institution_id: null } as never);
    const response = await request(createApp())
      .get('/api/client/dashboard')
      .set('Authorization', clientAuthHeader);
    expect(response.status).toBe(403);
  });

  it("only returns students belonging to the caller's own institution", async () => {
    mockedUserRepo.findById.mockResolvedValue({ id: 1, institution_id: 7 } as never);
    mockedUserRepo.findAll.mockResolvedValue([]);
    const response = await request(createApp())
      .get('/api/client/students')
      .set('Authorization', clientAuthHeader);
    expect(response.status).toBe(200);
    expect(mockedUserRepo.findAll).toHaveBeenCalledWith({ institutionId: 7, role: 'student' });
  });

  it('returns 404 for a student from a different institution', async () => {
    mockedUserRepo.findById
      .mockResolvedValueOnce({ id: 1, institution_id: 7 } as never) // caller
      .mockResolvedValueOnce({ id: 50, institution_id: 8 } as never); // target student
    const response = await request(createApp())
      .get('/api/client/students/50')
      .set('Authorization', clientAuthHeader);
    expect(response.status).toBe(404);
  });
});

describe('GET /api/client/dashboard', () => {
  it('computes aggregate stats scoped to the institution', async () => {
    mockedUserRepo.findById.mockResolvedValue({ id: 1, institution_id: 7 } as never);
    mockedUserRepo.findAll.mockResolvedValue([{ id: 10 }, { id: 11 }] as never);
    mockedUserCertRepo.findByUser.mockResolvedValue([{ status: 'completed' }] as never);

    const response = await request(createApp())
      .get('/api/client/dashboard')
      .set('Authorization', clientAuthHeader);

    expect(response.status).toBe(200);
    expect(response.body.enrolledUsers).toBe(2);
  });
});

describe('GET /api/client/students domain filter', () => {
  it("computes each student's primary domain from their tracked certifications", async () => {
    mockedUserRepo.findById.mockResolvedValue({ id: 1, institution_id: 7 } as never);
    mockedUserRepo.findAll.mockResolvedValue([{ id: 10, full_name: 'S', email: 's@x.com', status: 'active' }] as never);
    mockedUserCertRepo.findByUser.mockResolvedValue([
      { certification_id: 1, status: 'completed' },
      { certification_id: 2, status: 'completed' },
    ] as never);
    mockedCertRepo.findById.mockResolvedValue({ domain_id: 3 } as never);

    const response = await request(createApp())
      .get('/api/client/students?domainId=3')
      .set('Authorization', clientAuthHeader);

    expect(response.status).toBe(200);
    expect(response.body.students).toHaveLength(1);
    expect(response.body.students[0].primaryDomainId).toBe(3);
  });

  it('excludes students whose primary domain does not match the filter', async () => {
    mockedUserRepo.findById.mockResolvedValue({ id: 1, institution_id: 7 } as never);
    mockedUserRepo.findAll.mockResolvedValue([{ id: 10, full_name: 'S', email: 's@x.com', status: 'active' }] as never);
    mockedUserCertRepo.findByUser.mockResolvedValue([{ certification_id: 1, status: 'completed' }] as never);
    mockedCertRepo.findById.mockResolvedValue({ domain_id: 3 } as never);

    const response = await request(createApp())
      .get('/api/client/students?domainId=9')
      .set('Authorization', clientAuthHeader);

    expect(response.status).toBe(200);
    expect(response.body.students).toHaveLength(0);
  });
});

describe('POST /api/client/settings/regenerate-code', () => {
  it('generates and persists a new join code', async () => {
    mockedUserRepo.findById.mockResolvedValue({ id: 1, institution_id: 7 } as never);
    const response = await request(createApp())
      .post('/api/client/settings/regenerate-code')
      .set('Authorization', clientAuthHeader);
    expect(response.status).toBe(200);
    expect(typeof response.body.joinCode).toBe('string');
    expect(mockedInstitutionRepo.updateJoinCode).toHaveBeenCalledWith(7, expect.any(String));
  });
});

describe('GET /api/client/reports/:type', () => {
  it('returns a simulated export result', async () => {
    mockedUserRepo.findById.mockResolvedValue({ id: 1, institution_id: 7 } as never);
    const response = await request(createApp())
      .get('/api/client/reports/completion-rate?format=csv')
      .set('Authorization', clientAuthHeader);
    expect(response.status).toBe(200);
    expect(response.body.fileName).toBe('completion-rate.csv');
  });
});
