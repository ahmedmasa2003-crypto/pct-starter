import request from 'supertest';

import { createApp } from '../app';
import * as courseRepository from '../repositories/course.repository';
import * as institutionRepository from '../repositories/institution.repository';
import * as quizRepository from '../repositories/quiz.repository';
import * as roadmapRepository from '../repositories/roadmap.repository';
import * as savedRoadmapRepository from '../repositories/saved-roadmap.repository';
import * as topicRepository from '../repositories/topic.repository';
import * as userCertRepository from '../repositories/user-cert.repository';
import * as certificationRepository from '../repositories/certification.repository';
import * as userRepository from '../repositories/user.repository';
import { hashPassword } from '../utils/password';
import { signToken } from '../utils/jwt';

jest.mock('../repositories/certification.repository');
jest.mock('../repositories/course.repository');
jest.mock('../repositories/institution.repository');
jest.mock('../repositories/quiz.repository');
jest.mock('../repositories/roadmap.repository');
jest.mock('../repositories/saved-roadmap.repository');
jest.mock('../repositories/topic.repository');
jest.mock('../repositories/user-cert.repository');
jest.mock('../repositories/user.repository');

const mockedCertRepo = jest.mocked(certificationRepository);
const mockedInstitutionRepo = jest.mocked(institutionRepository);
const mockedQuizRepo = jest.mocked(quizRepository);
const mockedRoadmapRepo = jest.mocked(roadmapRepository);
const mockedSavedRoadmapRepo = jest.mocked(savedRoadmapRepository);
const mockedTopicRepo = jest.mocked(topicRepository);
const mockedUserCertRepo = jest.mocked(userCertRepository);
const mockedUserRepo = jest.mocked(userRepository);

const authHeader = `Bearer ${signToken({ sub: 1, role: 'student' })}`;

beforeEach(() => {
  jest.clearAllMocks();
  // By default a certification has no structured course.
  jest.mocked(courseRepository).findChapters.mockResolvedValue([]);
  // By default no topic has a quiz (plain checklist behaviour).
  mockedQuizRepo.findStatsByUserCert.mockResolvedValue(new Map());
  mockedQuizRepo.findQuestionsByTopic.mockResolvedValue([]);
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

  it('never marks a cert completed by itself — every topic ticked only sends it for review', async () => {
    mockedUserCertRepo.findOne.mockResolvedValue(trackerRow('in_progress'));
    mockedUserCertRepo.findById.mockResolvedValue(trackerRow('pending_review'));
    mockedTopicRepo.findByCertification.mockResolvedValue(TOPICS as never);
    mockedTopicRepo.findDoneTopicIds.mockResolvedValue([11, 12]);
    const response = await request(createApp())
      .put('/api/me/certs/5/topics/12')
      .set('Authorization', authHeader)
      .send({ done: true });
    expect(response.status).toBe(200);
    expect(mockedUserCertRepo.setProgressStatus).not.toHaveBeenCalled();
    expect(mockedUserCertRepo.sendForReview).toHaveBeenCalledWith(3);
    expect(mockedUserCertRepo.approve).not.toHaveBeenCalled();
    expect(response.body.cert.status).toBe('pending_review');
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

describe('automatic review when every topic is done', () => {
  it('the old manual proof endpoint no longer exists', async () => {
    const response = await request(createApp())
      .post('/api/me/certs/5/proof')
      .set('Authorization', authHeader)
      .send({ credentialId: 'AWS-12345' });
    expect(response.status).toBe(404);
  });

  it('ticking the last topic sends the certification for review', async () => {
    mockedUserCertRepo.findOne.mockResolvedValue(trackerRow('in_progress'));
    mockedUserCertRepo.findById.mockResolvedValue(trackerRow('pending_review'));
    mockedTopicRepo.findByCertification.mockResolvedValue(TOPICS as never);
    mockedTopicRepo.findDoneTopicIds.mockResolvedValue([11, 12]);
    const response = await request(createApp())
      .put('/api/me/certs/5/topics/12')
      .set('Authorization', authHeader)
      .send({ done: true });
    expect(response.status).toBe(200);
    expect(mockedUserCertRepo.sendForReview).toHaveBeenCalledWith(3);
    expect(mockedUserCertRepo.setProgressStatus).not.toHaveBeenCalled();
    expect(response.body.cert.status).toBe('pending_review');
  });

  it('does not send for review while topics are still missing', async () => {
    mockedUserCertRepo.findOne.mockResolvedValue(trackerRow('planned'));
    mockedUserCertRepo.findById.mockResolvedValue(trackerRow('in_progress'));
    mockedTopicRepo.findByCertification.mockResolvedValue(TOPICS as never);
    mockedTopicRepo.findDoneTopicIds.mockResolvedValue([11]);
    await request(createApp())
      .put('/api/me/certs/5/topics/11')
      .set('Authorization', authHeader)
      .send({ done: true });
    expect(mockedUserCertRepo.sendForReview).not.toHaveBeenCalled();
  });

  it('passing the final quiz (with everything else done) sends it for review', async () => {
    mockedUserCertRepo.findOne.mockResolvedValue(trackerRow('in_progress'));
    mockedUserCertRepo.findById.mockResolvedValue(trackerRow('pending_review'));
    mockedTopicRepo.findByCertification.mockResolvedValue(TOPICS as never);
    mockedTopicRepo.findDoneTopicIds.mockResolvedValue([11, 12]);
    mockedQuizRepo.findQuestionsByTopic.mockResolvedValue(QUESTIONS as never);
    mockedQuizRepo.findStatsByUserCert.mockResolvedValue(
      new Map([
        [11, { questionCount: 2, bestPercent: 100, passed: true }],
        [12, { questionCount: 2, bestPercent: null, passed: false }],
      ]),
    );
    const response = await request(createApp())
      .post('/api/me/certs/5/topics/12/quiz')
      .set('Authorization', authHeader)
      .send({ answers: [{ questionId: 101, choice: 0 }, { questionId: 102, choice: 1 }] });
    expect(response.status).toBe(200);
    expect(mockedTopicRepo.setDone).toHaveBeenCalledWith(3, 12, true);
    expect(mockedUserCertRepo.sendForReview).toHaveBeenCalledWith(3);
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

const QUESTIONS = [
  { id: 101, topic_id: 11, question_order: 1, question_en: 'Q1', question_ar: 'س1', options_json: [{ en: 'A', ar: 'أ' }, { en: 'B', ar: 'ب' }], correct_index: 0, explanation_en: 'E1', explanation_ar: 'ش1' },
  { id: 102, topic_id: 11, question_order: 2, question_en: 'Q2', question_ar: 'س2', options_json: [{ en: 'A', ar: 'أ' }, { en: 'B', ar: 'ب' }], correct_index: 1, explanation_en: 'E2', explanation_ar: 'ش2' },
];

describe('in-app quizzes', () => {
  function setUpQuizTopic(status: string) {
    mockedUserCertRepo.findOne.mockResolvedValue(trackerRow(status));
    mockedUserCertRepo.findById.mockResolvedValue(trackerRow(status));
    mockedTopicRepo.findByCertification.mockResolvedValue(TOPICS as never);
    mockedQuizRepo.findQuestionsByTopic.mockResolvedValue(QUESTIONS as never);
  }

  it('GET quiz never sends the correct answers', async () => {
    setUpQuizTopic('planned');
    const response = await request(createApp())
      .get('/api/me/certs/5/topics/11/quiz')
      .set('Authorization', authHeader);
    expect(response.status).toBe(200);
    expect(response.body.questions).toHaveLength(2);
    expect(JSON.stringify(response.body)).not.toContain('correct_index');
    expect(JSON.stringify(response.body)).not.toContain('explanation');
  });

  it('GET quiz returns 404 for a topic without questions', async () => {
    mockedUserCertRepo.findOne.mockResolvedValue(trackerRow('planned'));
    mockedTopicRepo.findByCertification.mockResolvedValue(TOPICS as never);
    const response = await request(createApp())
      .get('/api/me/certs/5/topics/12/quiz')
      .set('Authorization', authHeader);
    expect(response.status).toBe(404);
  });

  it('passing the quiz ticks the topic and records the attempt', async () => {
    setUpQuizTopic('planned');
    mockedTopicRepo.findDoneTopicIds.mockResolvedValue([11]);
    const response = await request(createApp())
      .post('/api/me/certs/5/topics/11/quiz')
      .set('Authorization', authHeader)
      .send({ answers: [{ questionId: 101, choice: 0 }, { questionId: 102, choice: 1 }] });
    expect(response.status).toBe(200);
    expect(response.body.result).toMatchObject({ score: 2, total: 2, percent: 100, passed: true });
    expect(mockedQuizRepo.recordAttempt).toHaveBeenCalledWith(3, 11, 2, 2, true);
    expect(mockedTopicRepo.setDone).toHaveBeenCalledWith(3, 11, true);
    expect(mockedUserCertRepo.setProgressStatus).toHaveBeenCalledWith(3, 'in_progress');
  });

  it('failing the quiz records the attempt but does not tick the topic', async () => {
    setUpQuizTopic('planned');
    const response = await request(createApp())
      .post('/api/me/certs/5/topics/11/quiz')
      .set('Authorization', authHeader)
      .send({ answers: [{ questionId: 101, choice: 1 }, { questionId: 102, choice: null }] });
    expect(response.status).toBe(200);
    expect(response.body.result).toMatchObject({ score: 0, percent: 0, passed: false });
    expect(response.body.review[0]).toMatchObject({ chosen: 1, correctIndex: 0, correct: false });
    expect(mockedQuizRepo.recordAttempt).toHaveBeenCalledWith(3, 11, 0, 2, false);
    expect(mockedTopicRepo.setDone).not.toHaveBeenCalled();
  });

  it('does not change a locked checklist even when passing', async () => {
    setUpQuizTopic('pending_review');
    const response = await request(createApp())
      .post('/api/me/certs/5/topics/11/quiz')
      .set('Authorization', authHeader)
      .send({ answers: [{ questionId: 101, choice: 0 }, { questionId: 102, choice: 1 }] });
    expect(response.status).toBe(200);
    expect(mockedTopicRepo.setDone).not.toHaveBeenCalled();
  });

  it('rejects a malformed submission', async () => {
    const response = await request(createApp())
      .post('/api/me/certs/5/topics/11/quiz')
      .set('Authorization', authHeader)
      .send({ answers: [{ questionId: 'x', choice: 0 }] });
    expect(response.status).toBe(400);
  });

  it('a quiz topic cannot be ticked by hand', async () => {
    setUpQuizTopic('planned');
    const response = await request(createApp())
      .put('/api/me/certs/5/topics/11')
      .set('Authorization', authHeader)
      .send({ done: true });
    expect(response.status).toBe(409);
    expect(mockedTopicRepo.setDone).not.toHaveBeenCalled();
  });
});

describe('quizzes unlock in order', () => {
  // Topic 11 (order 1) and topic 12 (order 2) both have quizzes.
  function setUp(firstPassed: boolean) {
    mockedUserCertRepo.findOne.mockResolvedValue(trackerRow('in_progress'));
    mockedUserCertRepo.findById.mockResolvedValue(trackerRow('in_progress'));
    mockedTopicRepo.findByCertification.mockResolvedValue(TOPICS as never);
    mockedTopicRepo.findDoneTopicIds.mockResolvedValue(firstPassed ? [11] : []);
    mockedQuizRepo.findQuestionsByTopic.mockResolvedValue(QUESTIONS as never);
    mockedQuizRepo.findStatsByUserCert.mockResolvedValue(
      new Map([
        [11, { questionCount: 2, bestPercent: firstPassed ? 100 : 50, passed: firstPassed }],
        [12, { questionCount: 2, bestPercent: null, passed: false }],
      ]),
    );
  }

  it('refuses to load the second quiz before the first is passed', async () => {
    setUp(false);
    const response = await request(createApp())
      .get('/api/me/certs/5/topics/12/quiz')
      .set('Authorization', authHeader);
    expect(response.status).toBe(403);
    expect(response.body.lockedByTopicId).toBe(11);
  });

  it('refuses to grade a locked quiz (even if the app is bypassed)', async () => {
    setUp(false);
    const response = await request(createApp())
      .post('/api/me/certs/5/topics/12/quiz')
      .set('Authorization', authHeader)
      .send({ answers: [{ questionId: 101, choice: 0 }, { questionId: 102, choice: 1 }] });
    expect(response.status).toBe(403);
    expect(mockedQuizRepo.recordAttempt).not.toHaveBeenCalled();
    expect(mockedTopicRepo.setDone).not.toHaveBeenCalled();
  });

  it('opens the second quiz once the first is passed', async () => {
    setUp(true);
    const response = await request(createApp())
      .get('/api/me/certs/5/topics/12/quiz')
      .set('Authorization', authHeader);
    expect(response.status).toBe(200);
  });

  it('the first quiz is never locked', async () => {
    setUp(false);
    const response = await request(createApp())
      .get('/api/me/certs/5/topics/11/quiz')
      .set('Authorization', authHeader);
    expect(response.status).toBe(200);
  });

  it('marks locked quizzes in the checklist', async () => {
    setUp(false);
    const response = await request(createApp()).get('/api/me/certs/5').set('Authorization', authHeader);
    expect(response.status).toBe(200);
    const [first, second] = response.body.topics;
    expect(first).toMatchObject({ quiz_locked: false, locked_by_topic_id: null });
    expect(second).toMatchObject({ quiz_locked: true, locked_by_topic_id: 11 });
  });
});
