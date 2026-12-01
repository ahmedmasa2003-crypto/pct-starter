import request from 'supertest';

import { createApp } from '../app';
import * as certificationRepository from '../repositories/certification.repository';
import * as institutionRepository from '../repositories/institution.repository';
import * as quizRepository from '../repositories/quiz.repository';
import * as topicRepository from '../repositories/topic.repository';
import * as userCertRepository from '../repositories/user-cert.repository';
import * as userRepository from '../repositories/user.repository';
import { signToken } from '../utils/jwt';

jest.mock('../repositories/certification.repository');
jest.mock('../repositories/institution.repository');
jest.mock('../repositories/quiz.repository');
jest.mock('../repositories/topic.repository');
jest.mock('../repositories/user-cert.repository');
jest.mock('../repositories/user.repository');

const mockedCertRepo = jest.mocked(certificationRepository);
const mockedInstitutionRepo = jest.mocked(institutionRepository);
const mockedQuizRepo = jest.mocked(quizRepository);
const mockedTopicRepo = jest.mocked(topicRepository);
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

  it('reports real completions: this month, and completed / tracked', async () => {
    mockedUserRepo.findById.mockResolvedValue({ id: 1, institution_id: 7 } as never);
    mockedUserRepo.findAll.mockResolvedValue([{ id: 10 }] as never);
    const today = new Date();
    mockedUserCertRepo.findByUser.mockResolvedValue([
      { status: 'completed', completed_at: today }, // this month
      { status: 'completed', completed_at: new Date(today.getFullYear() - 1, 0, 15) }, // last year
      { status: 'in_progress', completed_at: null },
      { status: 'planned', completed_at: null },
    ] as never);
    const response = await request(createApp())
      .get('/api/client/dashboard')
      .set('Authorization', clientAuthHeader);
    expect(response.body.completedThisMonth).toBe(1);
    expect(response.body.completionRate).toBe(50); // 2 of 4 tracked
  });
});

describe('client reports were removed', () => {
  it('GET /api/client/reports/:type no longer exists', async () => {
    mockedUserRepo.findById.mockResolvedValue({ id: 1, institution_id: 7 } as never);
    const response = await request(createApp())
      .get('/api/client/reports/completion-rate?format=csv')
      .set('Authorization', clientAuthHeader);
    expect(response.status).toBe(404);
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

// The client (user 1) belongs to institution 10. Student 7 is theirs,
// student 8 belongs to another institution (20).
function mockUsers() {
  mockedUserRepo.findById.mockImplementation(async (id: number) => {
    if (id === 1) return { id: 1, role: 'client', institution_id: 10 } as never;
    if (id === 7) return { id: 7, role: 'student', institution_id: 10, full_name: 'Own Student', email: 'own@x.test', status: 'active' } as never;
    if (id === 8) return { id: 8, role: 'student', institution_id: 20, full_name: 'Other Student', email: 'other@x.test', status: 'active' } as never;
    return null;
  });
}

describe('client proof reviews (own institution only)', () => {
  it('lists only the institution\'s pending proofs', async () => {
    mockUsers();
    mockedUserCertRepo.findPendingReviews.mockResolvedValue([]);
    const response = await request(createApp()).get('/api/client/reviews').set('Authorization', clientAuthHeader);
    expect(response.status).toBe(200);
    expect(mockedUserCertRepo.findPendingReviews).toHaveBeenCalledWith(10);
  });

  it('approves a proof from its own student, recording the client as reviewer', async () => {
    mockUsers();
    mockedUserCertRepo.findById.mockResolvedValue({ id: 4, user_id: 7, status: 'pending_review' } as never);
    const response = await request(createApp())
      .post('/api/client/reviews/4/approve')
      .set('Authorization', clientAuthHeader);
    expect(response.status).toBe(200);
    expect(mockedUserCertRepo.approve).toHaveBeenCalledWith(4, 1);
  });

  it('cannot approve a proof from another institution\'s student', async () => {
    mockUsers();
    mockedUserCertRepo.findById.mockResolvedValue({ id: 5, user_id: 8, status: 'pending_review' } as never);
    const response = await request(createApp())
      .post('/api/client/reviews/5/approve')
      .set('Authorization', clientAuthHeader);
    expect(response.status).toBe(404);
    expect(mockedUserCertRepo.approve).not.toHaveBeenCalled();
  });

  it('cannot reject a proof from another institution\'s student', async () => {
    mockUsers();
    mockedUserCertRepo.findById.mockResolvedValue({ id: 5, user_id: 8, status: 'pending_review' } as never);
    const response = await request(createApp())
      .post('/api/client/reviews/5/reject')
      .set('Authorization', clientAuthHeader)
      .send({ reason: 'Not found on the provider site' });
    expect(response.status).toBe(404);
    expect(mockedUserCertRepo.reject).not.toHaveBeenCalled();
  });

  it('blocks a student from the client reviews', async () => {
    const response = await request(createApp())
      .post('/api/client/reviews/4/approve')
      .set('Authorization', studentAuthHeader);
    expect(response.status).toBe(403);
  });
});

describe('GET /api/client/students/:id/progress', () => {
  it('shows an own student\'s certifications with topics and quiz scores', async () => {
    mockUsers();
    mockedUserCertRepo.findByUser.mockResolvedValue([{ id: 3, user_id: 7, certification_id: 5, status: 'in_progress' }] as never);
    mockedCertRepo.findById.mockResolvedValue({ id: 5, name: 'Cert', provider: 'P' } as never);
    mockedTopicRepo.findByCertification.mockResolvedValue([{ id: 11, topic_order: 1, title_en: 'A', title_ar: 'أ' }] as never);
    mockedTopicRepo.findDoneTopicIds.mockResolvedValue([11]);
    mockedQuizRepo.findStatsByUserCert.mockResolvedValue(new Map([[11, { questionCount: 6, bestPercent: 83, passed: true }]]));
    const response = await request(createApp())
      .get('/api/client/students/7/progress')
      .set('Authorization', clientAuthHeader);
    expect(response.status).toBe(200);
    expect(response.body.certs[0].certification_name).toBe('Cert');
    expect(response.body.certs[0].topics[0]).toMatchObject({ done: true, has_quiz: true, best_percent: 83 });
  });

  it('returns 404 for another institution\'s student', async () => {
    mockUsers();
    const response = await request(createApp())
      .get('/api/client/students/8/progress')
      .set('Authorization', clientAuthHeader);
    expect(response.status).toBe(404);
    expect(mockedUserCertRepo.findByUser).not.toHaveBeenCalled();
  });
});
