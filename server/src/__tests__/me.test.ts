import request from 'supertest';

import { createApp } from '../app';
import * as institutionRepository from '../repositories/institution.repository';
import * as roadmapRepository from '../repositories/roadmap.repository';
import * as savedRoadmapRepository from '../repositories/saved-roadmap.repository';
import * as topicRepository from '../repositories/topic.repository';
import * as userCertRepository from '../repositories/user-cert.repository';
import * as certificationRepository from '../repositories/certification.repository';
import * as userRepository from '../repositories/user.repository';
import { hashPassword } from '../utils/password';
import { signToken } from '../utils/jwt';

jest.mock('../repositories/certification.repository');
jest.mock('../repositories/institution.repository');
jest.mock('../repositories/roadmap.repository');
jest.mock('../repositories/saved-roadmap.repository');
jest.mock('../repositories/topic.repository');
jest.mock('../repositories/user-cert.repository');
jest.mock('../repositories/user.repository');

const mockedCertRepo = jest.mocked(certificationRepository);
const mockedInstitutionRepo = jest.mocked(institutionRepository);
const mockedRoadmapRepo = jest.mocked(roadmapRepository);
const mockedSavedRoadmapRepo = jest.mocked(savedRoadmapRepository);
const mockedTopicRepo = jest.mocked(topicRepository);
const mockedUserCertRepo = jest.mocked(userCertRepository);
const mockedUserRepo = jest.mocked(userRepository);

const authHeader = `Bearer ${signToken({ sub: 1, role: 'student' })}`;

beforeEach(() => {
  jest.clearAllMocks();
});

describe('GET /api/me/certs', () => {
  it('requires authentication', async () => {
    const response = await request(createApp()).get('/api/me/certs');
    expect(response.status).toBe(401);
  });

  it("returns the caller's tracker rows", async () => {
    mockedUserCertRepo.findByUser.mockResolvedValue([]);
    const response = await request(createApp()).get('/api/me/certs').set('Authorization', authHeader);
    expect(response.status).toBe(200);
    expect(mockedUserCertRepo.findByUser).toHaveBeenCalledWith(1);
  });
});

describe('POST /api/me/certs', () => {
  it('returns 404 when the certification does not exist', async () => {
    mockedCertRepo.findById.mockResolvedValue(null);
    const response = await request(createApp())
      .post('/api/me/certs')
      .set('Authorization', authHeader)
      .send({ certificationId: 999 });
    expect(response.status).toBe(404);
  });

  it('adds the certification to the tracker', async () => {
    mockedCertRepo.findById.mockResolvedValue({ id: 5 } as never);
    mockedUserCertRepo.create.mockResolvedValue({ id: 1, user_id: 1, certification_id: 5, status: 'planned' } as never);
    const response = await request(createApp())
      .post('/api/me/certs')
      .set('Authorization', authHeader)
      .send({ certificationId: 5 });
    expect(response.status).toBe(201);
  });
});

const TOPICS = [
  { id: 11, certification_id: 5, topic_order: 1, title_en: 'Topic A', title_ar: 'أ' },
  { id: 12, certification_id: 5, topic_order: 2, title_en: 'Topic B', title_ar: 'ب' },
];

function trackerRow(status: string) {
  return { id: 3, user_id: 1, certification_id: 5, status } as never;
}

describe('PATCH /api/me/certs/:certId (manual status change)', () => {
  it('no longer exists, so students cannot set a status by hand', async () => {
    const response = await request(createApp())
      .patch('/api/me/certs/5')
      .set('Authorization', authHeader)
      .send({ status: 'completed' });
    expect(response.status).toBe(404);
  });
});

describe('GET /api/me/certs/:certId', () => {
  it('returns 404 when the certification is not in the tracker', async () => {
    mockedUserCertRepo.findOne.mockResolvedValue(null);
    const response = await request(createApp()).get('/api/me/certs/5').set('Authorization', authHeader);
    expect(response.status).toBe(404);
  });

  it('returns the checklist with ticked topics marked done', async () => {
    mockedUserCertRepo.findOne.mockResolvedValue(trackerRow('in_progress'));
    mockedTopicRepo.findByCertification.mockResolvedValue(TOPICS as never);
    mockedTopicRepo.findDoneTopicIds.mockResolvedValue([11]);
    const response = await request(createApp()).get('/api/me/certs/5').set('Authorization', authHeader);
    expect(response.status).toBe(200);
    expect(response.body.topics.map((topic: { done: boolean }) => topic.done)).toEqual([true, false]);
  });
});

describe('PUT /api/me/certs/:certId/topics/:topicId', () => {
  it('rejects a body without a boolean', async () => {
    const response = await request(createApp())
      .put('/api/me/certs/5/topics/11')
      .set('Authorization', authHeader)
      .send({ done: 'yes' });
    expect(response.status).toBe(400);
  });

  it('moves a planned cert to in progress when the first topic is ticked', async () => {
    mockedUserCertRepo.findOne.mockResolvedValue(trackerRow('planned'));
    mockedUserCertRepo.findById.mockResolvedValue(trackerRow('in_progress'));
    mockedTopicRepo.findByCertification.mockResolvedValue(TOPICS as never);
    mockedTopicRepo.findDoneTopicIds.mockResolvedValue([11]);
    const response = await request(createApp())
      .put('/api/me/certs/5/topics/11')
      .set('Authorization', authHeader)
      .send({ done: true });
    expect(response.status).toBe(200);
    expect(mockedTopicRepo.setDone).toHaveBeenCalledWith(3, 11, true);
    expect(mockedUserCertRepo.setProgressStatus).toHaveBeenCalledWith(3, 'in_progress');
  });

  it('moves back to planned when every topic is unticked', async () => {
    mockedUserCertRepo.findOne.mockResolvedValue(trackerRow('in_progress'));
    mockedUserCertRepo.findById.mockResolvedValue(trackerRow('planned'));
    mockedTopicRepo.findByCertification.mockResolvedValue(TOPICS as never);
    mockedTopicRepo.findDoneTopicIds.mockResolvedValue([]);
    const response = await request(createApp())
      .put('/api/me/certs/5/topics/11')
      .set('Authorization', authHeader)
      .send({ done: false });
    expect(response.status).toBe(200);
    expect(mockedUserCertRepo.setProgressStatus).toHaveBeenCalledWith(3, 'planned');
  });

  it('never marks a cert completed, even with every topic ticked', async () => {
    mockedUserCertRepo.findOne.mockResolvedValue(trackerRow('in_progress'));
    mockedUserCertRepo.findById.mockResolvedValue(trackerRow('in_progress'));
    mockedTopicRepo.findByCertification.mockResolvedValue(TOPICS as never);
    mockedTopicRepo.findDoneTopicIds.mockResolvedValue([11, 12]);
    const response = await request(createApp())
      .put('/api/me/certs/5/topics/12')
      .set('Authorization', authHeader)
      .send({ done: true });
    expect(response.status).toBe(200);
    expect(mockedUserCertRepo.setProgressStatus).not.toHaveBeenCalled();
    expect(response.body.cert.status).toBe('in_progress');
  });

  it('locks the checklist while proof is being reviewed', async () => {
    mockedUserCertRepo.findOne.mockResolvedValue(trackerRow('pending_review'));
    const response = await request(createApp())
      .put('/api/me/certs/5/topics/11')
      .set('Authorization', authHeader)
      .send({ done: false });
    expect(response.status).toBe(409);
    expect(mockedTopicRepo.setDone).not.toHaveBeenCalled();
  });

  it('returns 404 for a topic that belongs to another certification', async () => {
    mockedUserCertRepo.findOne.mockResolvedValue(trackerRow('planned'));
    mockedTopicRepo.findByCertification.mockResolvedValue(TOPICS as never);
    const response = await request(createApp())
      .put('/api/me/certs/5/topics/999')
      .set('Authorization', authHeader)
      .send({ done: true });
    expect(response.status).toBe(404);
  });
});

describe('POST /api/me/certs/:certId/proof', () => {
  it('rejects a missing credential ID', async () => {
    const response = await request(createApp())
      .post('/api/me/certs/5/proof')
      .set('Authorization', authHeader)
      .send({});
    expect(response.status).toBe(400);
  });

  it('accepts proof before any topic is ticked (student already certified)', async () => {
    mockedUserCertRepo.findOne.mockResolvedValue(trackerRow('planned'));
    mockedUserCertRepo.findById.mockResolvedValue(trackerRow('pending_review'));
    mockedTopicRepo.findByCertification.mockResolvedValue(TOPICS as never);
    mockedTopicRepo.findDoneTopicIds.mockResolvedValue([]);
    const response = await request(createApp())
      .post('/api/me/certs/5/proof')
      .set('Authorization', authHeader)
      .send({ credentialId: 'AWS-12345' });
    expect(response.status).toBe(200);
    expect(mockedUserCertRepo.submitProof).toHaveBeenCalledWith(3, 'AWS-12345', null);
  });

  it('sends the cert for review when every topic is ticked', async () => {
    mockedUserCertRepo.findOne.mockResolvedValue(trackerRow('in_progress'));
    mockedUserCertRepo.findById.mockResolvedValue(trackerRow('pending_review'));
    mockedTopicRepo.findByCertification.mockResolvedValue(TOPICS as never);
    mockedTopicRepo.findDoneTopicIds.mockResolvedValue([11, 12]);
    const response = await request(createApp())
      .post('/api/me/certs/5/proof')
      .set('Authorization', authHeader)
      .send({ credentialId: 'AWS-12345', credentialUrl: 'https://example.com/verify/12345' });
    expect(response.status).toBe(200);
    expect(mockedUserCertRepo.submitProof).toHaveBeenCalledWith(3, 'AWS-12345', 'https://example.com/verify/12345');
    expect(response.body.cert.status).toBe('pending_review');
  });

  it('refuses a second proof once already sent', async () => {
    mockedUserCertRepo.findOne.mockResolvedValue(trackerRow('pending_review'));
    const response = await request(createApp())
      .post('/api/me/certs/5/proof')
      .set('Authorization', authHeader)
      .send({ credentialId: 'AWS-12345' });
    expect(response.status).toBe(409);
  });
});

describe('DELETE /api/me/certs/:certId', () => {
  it('removes the certification from the tracker', async () => {
    const response = await request(createApp())
      .delete('/api/me/certs/5')
      .set('Authorization', authHeader);
    expect(response.status).toBe(204);
    expect(mockedUserCertRepo.remove).toHaveBeenCalledWith(1, 5);
  });
});

describe('roadmap saving', () => {
  it('GET /api/me/roadmaps returns saved ids', async () => {
    mockedSavedRoadmapRepo.findSavedRoadmapIds.mockResolvedValue([1, 2]);
    const response = await request(createApp())
      .get('/api/me/roadmaps')
      .set('Authorization', authHeader);
    expect(response.status).toBe(200);
    expect(response.body.roadmapIds).toEqual([1, 2]);
  });

  it('POST /api/me/roadmaps/:id saves a roadmap', async () => {
    const response = await request(createApp())
      .post('/api/me/roadmaps/3')
      .set('Authorization', authHeader);
    expect(response.status).toBe(204);
    expect(mockedSavedRoadmapRepo.save).toHaveBeenCalledWith(1, 3);
  });
});

describe('GET /api/me/dashboard', () => {
  it('returns zeroed stats with no tracked certs', async () => {
    mockedUserCertRepo.findByUser.mockResolvedValue([]);
    mockedSavedRoadmapRepo.findSavedRoadmapIds.mockResolvedValue([]);
    const response = await request(createApp())
      .get('/api/me/dashboard')
      .set('Authorization', authHeader);
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ totalTracked: 0, completed: 0, inProgress: 0, pendingReview: 0, recommended: null });
  });

  it('recommends the next uncompleted step of a saved roadmap', async () => {
    mockedUserCertRepo.findByUser.mockResolvedValue([]);
    mockedSavedRoadmapRepo.findSavedRoadmapIds.mockResolvedValue([1]);
    mockedRoadmapRepo.findSteps.mockResolvedValue([
      { id: 1, roadmap_id: 1, certification_id: 7, step_order: 1 } as never,
    ]);
    mockedCertRepo.findById.mockResolvedValue({ id: 7, name: 'Next Cert' } as never);
    const response = await request(createApp())
      .get('/api/me/dashboard')
      .set('Authorization', authHeader);
    expect(response.status).toBe(200);
    expect(response.body.recommended.name).toBe('Next Cert');
  });
});

describe('PATCH /api/me/profile', () => {
  it('rejects an invalid institution join code', async () => {
    mockedInstitutionRepo.findByJoinCode.mockResolvedValue(null);
    const response = await request(createApp())
      .patch('/api/me/profile')
      .set('Authorization', authHeader)
      .send({ institutionJoinCode: 'DOES-NOT-EXIST' });
    expect(response.status).toBe(400);
  });

  it('updates the profile and never returns the password hash', async () => {
    mockedUserRepo.updateProfile.mockResolvedValue({
      id: 1,
      full_name: 'New Name',
      email: 'a@b.com',
      password_hash: 'secret-hash',
      role: 'student',
      bio: null,
      language: 'en',
      institution_id: null,
      status: 'active',
    } as never);
    const response = await request(createApp())
      .patch('/api/me/profile')
      .set('Authorization', authHeader)
      .send({ fullName: 'New Name' });
    expect(response.status).toBe(200);
    expect(response.body.user.password_hash).toBeUndefined();
  });
});

describe('PATCH /api/me/password', () => {
  it('rejects the wrong current password', async () => {
    const passwordHash = await hashPassword('correct-password');
    mockedUserRepo.findById.mockResolvedValue({ id: 1, password_hash: passwordHash } as never);
    const response = await request(createApp())
      .patch('/api/me/password')
      .set('Authorization', authHeader)
      .send({ currentPassword: 'wrong-password', newPassword: 'newpassword123' });
    expect(response.status).toBe(401);
  });

  it('changes the password when the current one is correct', async () => {
    const passwordHash = await hashPassword('correct-password');
    mockedUserRepo.findById.mockResolvedValue({ id: 1, password_hash: passwordHash } as never);
    const response = await request(createApp())
      .patch('/api/me/password')
      .set('Authorization', authHeader)
      .send({ currentPassword: 'correct-password', newPassword: 'newpassword123' });
    expect(response.status).toBe(200);
    expect(mockedUserRepo.updatePasswordHash).toHaveBeenCalledWith(1, expect.any(String));
  });
});
