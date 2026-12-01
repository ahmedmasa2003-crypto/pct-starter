import request from 'supertest';

import { createApp } from '../app';
import * as blueprintRepository from '../repositories/blueprint.repository';
import * as certificationRepository from '../repositories/certification.repository';
import * as roadmapRepository from '../repositories/roadmap.repository';
import * as quizRepository from '../repositories/quiz.repository';
import * as topicRepository from '../repositories/topic.repository';
import * as userCertRepository from '../repositories/user-cert.repository';
import * as userRepository from '../repositories/user.repository';
import { signToken } from '../utils/jwt';

jest.mock('../repositories/blueprint.repository');
jest.mock('../repositories/certification.repository');
jest.mock('../repositories/roadmap.repository');
jest.mock('../repositories/quiz.repository');
jest.mock('../repositories/topic.repository');
jest.mock('../repositories/user-cert.repository');
jest.mock('../repositories/user.repository');

const mockedBlueprintRepo = jest.mocked(blueprintRepository);
const mockedCertRepo = jest.mocked(certificationRepository);
const mockedRoadmapRepo = jest.mocked(roadmapRepository);
const mockedTopicRepo = jest.mocked(topicRepository);
const mockedQuizRepo = jest.mocked(quizRepository);
const mockedUserCertRepo = jest.mocked(userCertRepository);
const mockedUserRepo = jest.mocked(userRepository);

const adminAuthHeader = `Bearer ${signToken({ sub: 1, role: 'admin' })}`;
const studentAuthHeader = `Bearer ${signToken({ sub: 2, role: 'student' })}`;

beforeEach(() => {
  jest.clearAllMocks();
});

describe('role gating', () => {
  it('blocks a student from any /api/admin route', async () => {
    const response = await request(createApp())
      .get('/api/admin/stats')
      .set('Authorization', studentAuthHeader);
    expect(response.status).toBe(403);
  });

  it('rejects an unauthenticated request', async () => {
    const response = await request(createApp()).get('/api/admin/stats');
    expect(response.status).toBe(401);
  });
});

describe('GET /api/admin/stats', () => {
  it('aggregates counts for an admin', async () => {
    mockedUserRepo.findAll.mockResolvedValue([{ id: 1 }, { id: 2 }] as never);
    mockedCertRepo.findAll.mockResolvedValue([{ id: 1 }] as never);
    mockedBlueprintRepo.findAll.mockResolvedValue([{ status: 'published' }, { status: 'draft' }] as never);
    mockedUserCertRepo.findByUser.mockResolvedValue([{ id: 1 }] as never);
    mockedUserCertRepo.findPendingReviews.mockResolvedValue([{ id: 9 }] as never);

    const response = await request(createApp())
      .get('/api/admin/stats')
      .set('Authorization', adminAuthHeader);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      totalUsers: 2,
      totalCertifications: 1,
      totalTracked: 2,
      publishedBlueprints: 1,
      pendingReviews: 1,
    });
  });
});

describe('certification management', () => {
  it('creates a certification with valid input', async () => {
    mockedCertRepo.create.mockResolvedValue({ id: 1 } as never);
    const response = await request(createApp())
      .post('/api/admin/certifications')
      .set('Authorization', adminAuthHeader)
      .send({
        name: 'New Cert',
        provider: 'AWS',
        domainId: 1,
        difficulty: 'beginner',
        studyWeeks: 4,
        examUrl: 'https://example.com/cert',
      });
    expect(response.status).toBe(201);
    // New certifications get the default final study topics.
    expect(mockedTopicRepo.createDefaults).toHaveBeenCalledWith(1);
  });

  it('rejects an invalid exam URL', async () => {
    const response = await request(createApp())
      .post('/api/admin/certifications')
      .set('Authorization', adminAuthHeader)
      .send({ name: 'Bad Cert', provider: 'AWS', domainId: 1, difficulty: 'beginner', studyWeeks: 4, examUrl: 'not-a-url' });
    expect(response.status).toBe(400);
  });

  it('deletes a certification', async () => {
    const response = await request(createApp())
      .delete('/api/admin/certifications/5')
      .set('Authorization', adminAuthHeader);
    expect(response.status).toBe(204);
    expect(mockedCertRepo.remove).toHaveBeenCalledWith(5);
  });
});

describe('roadmap step management', () => {
  it('adds a step', async () => {
    mockedRoadmapRepo.addStep.mockResolvedValue({ id: 1 } as never);
    const response = await request(createApp())
      .post('/api/admin/roadmaps/1/steps')
      .set('Authorization', adminAuthHeader)
      .send({ certificationId: 3, noteEn: 'note', noteAr: 'ملاحظة' });
    expect(response.status).toBe(201);
  });

  it('rejects reordering past the first step', async () => {
    mockedRoadmapRepo.findStepById.mockResolvedValue({ id: 1, roadmap_id: 1, step_order: 1 } as never);
    mockedRoadmapRepo.findSteps.mockResolvedValue([{ id: 1, roadmap_id: 1, step_order: 1 } as never]);
    const response = await request(createApp())
      .patch('/api/admin/roadmaps/steps/1')
      .set('Authorization', adminAuthHeader)
      .send({ direction: 'up' });
    expect(response.status).toBe(400);
  });
});

describe('user management', () => {
  it('rejects creating a user with an email already in use', async () => {
    mockedUserRepo.findByEmail.mockResolvedValue({ id: 9 } as never);
    const response = await request(createApp())
      .post('/api/admin/users')
      .set('Authorization', adminAuthHeader)
      .send({ fullName: 'A User', email: 'taken@pct.test', password: 'password123', role: 'student' });
    expect(response.status).toBe(409);
  });

  it('can create a user with any of the three roles', async () => {
    mockedUserRepo.findByEmail.mockResolvedValue(null);
    mockedUserRepo.create.mockResolvedValue({ id: 10, role: 'client' } as never);
    const response = await request(createApp())
      .post('/api/admin/users')
      .set('Authorization', adminAuthHeader)
      .send({ fullName: 'A Client', email: 'client2@pct.test', password: 'password123', role: 'client' });
    expect(response.status).toBe(201);
    expect(mockedUserRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({ role: 'client' }),
    );
  });

  it('suspends a user', async () => {
    const response = await request(createApp())
      .post('/api/admin/users/3/suspend')
      .set('Authorization', adminAuthHeader);
    expect(response.status).toBe(204);
    expect(mockedUserRepo.updateStatus).toHaveBeenCalledWith(3, 'suspended');
  });

  it('deletes a user', async () => {
    const response = await request(createApp())
      .delete('/api/admin/users/3')
      .set('Authorization', adminAuthHeader);
    expect(response.status).toBe(204);
    expect(mockedUserRepo.remove).toHaveBeenCalledWith(3);
  });
});

describe('blueprint management', () => {
  it('lists blueprints including drafts', async () => {
    mockedBlueprintRepo.findAll.mockResolvedValue([{ id: 1, status: 'draft' }] as never);
    const response = await request(createApp())
      .get('/api/admin/blueprints')
      .set('Authorization', adminAuthHeader);
    expect(response.status).toBe(200);
    expect(mockedBlueprintRepo.findAll).toHaveBeenCalledWith();
    expect(response.body.blueprints).toHaveLength(1);
  });

  it('creates a blueprint', async () => {
    mockedBlueprintRepo.create.mockResolvedValue({ id: 1 } as never);
    const response = await request(createApp())
      .post('/api/admin/blueprints')
      .set('Authorization', adminAuthHeader)
      .send({ fullName: 'New Profile', currentRole: 'Engineer', employer: 'Acme' });
    expect(response.status).toBe(201);
  });

  it('toggles publish status', async () => {
    mockedBlueprintRepo.togglePublish.mockResolvedValue({ id: 1, status: 'published' } as never);
    const response = await request(createApp())
      .post('/api/admin/blueprints/1/publish')
      .set('Authorization', adminAuthHeader);
    expect(response.status).toBe(200);
  });
});

describe('certification proof reviews', () => {
  it('GET /api/admin/reviews lists pending proofs', async () => {
    mockedUserCertRepo.findPendingReviews.mockResolvedValue([{ id: 4, certification_id: 5 }] as never);
    mockedQuizRepo.findStatsByUserCert.mockResolvedValue(
      new Map([
        [11, { questionCount: 6, bestPercent: 100, passed: true }],
        [12, { questionCount: 6, bestPercent: 80, passed: true }],
        [13, { questionCount: 0, bestPercent: null, passed: false }],
      ]),
    );
    const response = await request(createApp())
      .get('/api/admin/reviews')
      .set('Authorization', adminAuthHeader);
    expect(response.status).toBe(200);
    expect(response.body.reviews).toHaveLength(1);
    // Average of the topics that have a quiz: (100 + 80) / 2.
    expect(response.body.reviews[0].avg_quiz_percent).toBe(90);
  });

  it('blocks a student from approving their own proof', async () => {
    const response = await request(createApp())
      .post('/api/admin/reviews/4/approve')
      .set('Authorization', studentAuthHeader);
    expect(response.status).toBe(403);
    expect(mockedUserCertRepo.approve).not.toHaveBeenCalled();
  });

  it('approves a pending proof and records the reviewer', async () => {
    mockedUserCertRepo.findById.mockResolvedValue({ id: 4, status: 'pending_review' } as never);
    const response = await request(createApp())
      .post('/api/admin/reviews/4/approve')
      .set('Authorization', adminAuthHeader);
    expect(response.status).toBe(200);
    expect(mockedUserCertRepo.approve).toHaveBeenCalledWith(4, 1);
  });

  it('returns 404 when the row is not waiting for review', async () => {
    mockedUserCertRepo.findById.mockResolvedValue({ id: 4, status: 'in_progress' } as never);
    const response = await request(createApp())
      .post('/api/admin/reviews/4/approve')
      .set('Authorization', adminAuthHeader);
    expect(response.status).toBe(404);
    expect(mockedUserCertRepo.approve).not.toHaveBeenCalled();
  });

  it('requires a reason to reject', async () => {
    const response = await request(createApp())
      .post('/api/admin/reviews/4/reject')
      .set('Authorization', adminAuthHeader)
      .send({ reason: '' });
    expect(response.status).toBe(400);
    expect(mockedUserCertRepo.reject).not.toHaveBeenCalled();
  });

  it('rejects a pending proof with a reason, back to in progress when topics are ticked', async () => {
    mockedUserCertRepo.findById.mockResolvedValue({ id: 4, status: 'pending_review', topics_done: 2 } as never);
    const response = await request(createApp())
      .post('/api/admin/reviews/4/reject')
      .set('Authorization', adminAuthHeader)
      .send({ reason: 'Credential ID not found on the provider site' });
    expect(response.status).toBe(200);
    expect(mockedUserCertRepo.reject).toHaveBeenCalledWith(
      4,
      1,
      'Credential ID not found on the provider site',
      'in_progress',
    );
  });

  it('rejects back to planned when no topics were ticked', async () => {
    mockedUserCertRepo.findById.mockResolvedValue({ id: 4, status: 'pending_review', topics_done: 0 } as never);
    const response = await request(createApp())
      .post('/api/admin/reviews/4/reject')
      .set('Authorization', adminAuthHeader)
      .send({ reason: 'Credential ID not found' });
    expect(response.status).toBe(200);
    expect(mockedUserCertRepo.reject).toHaveBeenCalledWith(4, 1, 'Credential ID not found', 'planned');
  });
});

describe('GET /api/admin/users/:id/progress', () => {
  it('lets an admin see any student\'s progress', async () => {
    mockedUserRepo.findById.mockResolvedValue({ id: 9, full_name: 'Any Student', email: 'a@x.test', institution_id: 99, status: 'active' } as never);
    mockedUserCertRepo.findByUser.mockResolvedValue([{ id: 3, user_id: 9, certification_id: 5, status: 'planned' }] as never);
    mockedCertRepo.findById.mockResolvedValue({ id: 5, name: 'Cert', provider: 'P' } as never);
    mockedTopicRepo.findByCertification.mockResolvedValue([]);
    mockedTopicRepo.findDoneTopicIds.mockResolvedValue([]);
    mockedQuizRepo.findStatsByUserCert.mockResolvedValue(new Map());
    const response = await request(createApp())
      .get('/api/admin/users/9/progress')
      .set('Authorization', adminAuthHeader);
    expect(response.status).toBe(200);
    expect(response.body.student.full_name).toBe('Any Student');
    expect(response.body.certs).toHaveLength(1);
  });

  it('returns 404 for an unknown user', async () => {
    mockedUserRepo.findById.mockResolvedValue(null);
    const response = await request(createApp())
      .get('/api/admin/users/999/progress')
      .set('Authorization', adminAuthHeader);
    expect(response.status).toBe(404);
  });

  it('blocks a student', async () => {
    const response = await request(createApp())
      .get('/api/admin/users/9/progress')
      .set('Authorization', studentAuthHeader);
    expect(response.status).toBe(403);
  });
});
