import request from 'supertest';

import { createApp } from '../app';
import * as roadmapRepository from '../repositories/roadmap.repository';
import { signToken } from '../utils/jwt';

jest.mock('../repositories/roadmap.repository');

const mockedRoadmapRepo = jest.mocked(roadmapRepository);
const authHeader = `Bearer ${signToken({ sub: 1, role: 'student' })}`;

beforeEach(() => {
  jest.clearAllMocks();
});

describe('GET /api/roadmaps', () => {
  it('requires authentication', async () => {
    const response = await request(createApp()).get('/api/roadmaps');
    expect(response.status).toBe(401);
  });

  it('returns roadmaps filtered by domain', async () => {
    mockedRoadmapRepo.findAll.mockResolvedValue([]);
    const response = await request(createApp())
      .get('/api/roadmaps?domain=2')
      .set('Authorization', authHeader);
    expect(response.status).toBe(200);
    expect(mockedRoadmapRepo.findAll).toHaveBeenCalledWith(2);
  });
});

describe('GET /api/roadmaps/:id', () => {
  it('returns 404 for an unknown roadmap', async () => {
    mockedRoadmapRepo.findById.mockResolvedValue(null);
    const response = await request(createApp()).get('/api/roadmaps/999').set('Authorization', authHeader);
    expect(response.status).toBe(404);
  });

  it('returns the roadmap with its steps', async () => {
    mockedRoadmapRepo.findById.mockResolvedValue({ id: 1, domain_id: 1 } as never);
    mockedRoadmapRepo.findSteps.mockResolvedValue([]);
    const response = await request(createApp()).get('/api/roadmaps/1').set('Authorization', authHeader);
    expect(response.status).toBe(200);
    expect(response.body.steps).toEqual([]);
  });
});
