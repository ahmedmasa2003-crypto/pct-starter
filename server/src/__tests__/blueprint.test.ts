import request from 'supertest';

import { createApp } from '../app';
import * as blueprintRepository from '../repositories/blueprint.repository';
import { signToken } from '../utils/jwt';

jest.mock('../repositories/blueprint.repository');

const mockedBlueprintRepo = jest.mocked(blueprintRepository);
const authHeader = `Bearer ${signToken({ sub: 1, role: 'student' })}`;

beforeEach(() => {
  jest.clearAllMocks();
});

describe('GET /api/blueprints', () => {
  it('requires authentication', async () => {
    const response = await request(createApp()).get('/api/blueprints');
    expect(response.status).toBe(401);
  });

  it('only requests published blueprints', async () => {
    mockedBlueprintRepo.findAll.mockResolvedValue([]);
    const response = await request(createApp()).get('/api/blueprints').set('Authorization', authHeader);
    expect(response.status).toBe(200);
    expect(mockedBlueprintRepo.findAll).toHaveBeenCalledWith(true);
  });
});

describe('GET /api/blueprints/:id', () => {
  it('returns 404 for an unknown blueprint', async () => {
    mockedBlueprintRepo.findById.mockResolvedValue(null);
    const response = await request(createApp())
      .get('/api/blueprints/999')
      .set('Authorization', authHeader);
    expect(response.status).toBe(404);
  });
});
