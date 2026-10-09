import request from 'supertest';

import { createApp } from '../app';
import * as certificationRepository from '../repositories/certification.repository';
import * as domainRepository from '../repositories/domain.repository';
import { signToken } from '../utils/jwt';

jest.mock('../repositories/domain.repository');
jest.mock('../repositories/certification.repository');

const mockedDomainRepo = jest.mocked(domainRepository);
const mockedCertRepo = jest.mocked(certificationRepository);

const token = signToken({ sub: 1, role: 'student' });
const authHeader = `Bearer ${token}`;

beforeEach(() => {
  jest.clearAllMocks();
});

describe('GET /api/domains', () => {
  it('requires authentication', async () => {
    const response = await request(createApp()).get('/api/domains');
    expect(response.status).toBe(401);
  });

  it('returns the domain list', async () => {
    mockedDomainRepo.findAll.mockResolvedValue([]);
    const response = await request(createApp()).get('/api/domains').set('Authorization', authHeader);
    expect(response.status).toBe(200);
    expect(response.body.domains).toEqual([]);
  });
});

describe('GET /api/certifications', () => {
  it('returns filtered certifications', async () => {
    mockedCertRepo.findAll.mockResolvedValue([]);
    const response = await request(createApp())
      .get('/api/certifications?domainId=1&difficulty=beginner')
      .set('Authorization', authHeader);
    expect(response.status).toBe(200);
    expect(mockedCertRepo.findAll).toHaveBeenCalledWith({ domainId: 1, difficulty: 'beginner' });
  });
});

describe('GET /api/certifications/:id', () => {
  it('returns 404 for an unknown certification', async () => {
    mockedCertRepo.findById.mockResolvedValue(null);
    const response = await request(createApp())
      .get('/api/certifications/999')
      .set('Authorization', authHeader);
    expect(response.status).toBe(404);
  });
});
