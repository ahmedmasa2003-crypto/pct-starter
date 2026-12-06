import request from 'supertest';

import { createApp } from '../app';
import * as courseRepository from '../repositories/course.repository';
import * as topicRepository from '../repositories/topic.repository';
import * as userCertRepository from '../repositories/user-cert.repository';
import { computeCourseState } from '../utils/course-gating';
import { signToken } from '../utils/jwt';

jest.mock('../repositories/course.repository');
jest.mock('../repositories/topic.repository');
jest.mock('../repositories/user-cert.repository');

const course = jest.mocked(courseRepository);
const topics = jest.mocked(topicRepository);
const userCerts = jest.mocked(userCertRepository);
const auth = `Bearer ${signToken({ sub: 1, role: 'student' })}`;

// Chapter 1 (topic 101): video 11 -> slides 12 -> quiz 13. Chapter 2 (topic 102): video 21.
const CHAPTERS = [
  { id: 1, certification_id: 5, chapter_order: 1, title_en: 'One', title_ar: 'واحد', topic_id: 101 },
  { id: 2, certification_id: 5, chapter_order: 2, title_en: 'Two', title_ar: 'اثنان', topic_id: 102 },
];
const lesson = (id: number, chapter_id: number, type: string, order: number) => ({
  id, chapter_id, lesson_order: order, type, title_en: `L${id}`, title_ar: `د${id}`, duration_minutes: 5,
  video_url: type === 'video' ? 'https://www.youtube.com/watch?v=abc' : null,
  slides_json: null, source_url: 'https://learn.microsoft.com/x',
});
const LESSONS = [lesson(11, 1, 'video', 1), lesson(12, 1, 'slides', 2), lesson(13, 1, 'quiz', 3), lesson(21, 2, 'video', 1)];
const done = (...ids: number[]) => ids.map((id) => ({ lesson_id: id, completed_at: new Date(), best_percent: null }));

function setup(completed: number[] = [], status = 'in_progress') {
  userCerts.findOne.mockResolvedValue({ id: 9, user_id: 1, certification_id: 5, status } as never);
  userCerts.findById.mockResolvedValue({ id: 9, user_id: 1, certification_id: 5, status } as never);
  course.findChapters.mockResolvedValue(CHAPTERS as never);
  course.findLessons.mockResolvedValue(LESSONS as never);
  course.findProgress.mockResolvedValue(done(...completed) as never);
  course.findLessonById.mockImplementation(async (id) => (LESSONS.find((l) => l.id === id) ?? null) as never);
  topics.findByCertification.mockResolvedValue([{ id: 101 }, { id: 102 }] as never);
  topics.findDoneTopicIds.mockResolvedValue([]);
}

beforeEach(() => jest.resetAllMocks());

describe('computeCourseState', () => {
  const shape = [
    { id: 1, lessons: [{ id: 11 }, { id: 12 }] },
    { id: 2, lessons: [{ id: 21 }] },
  ];

  it('opens only the first lesson of the first chapter at the start', () => {
    const state = computeCourseState(shape, new Set());
    expect(state.chapters[0].lessons.map((l) => l.locked)).toEqual([false, true]);
    expect(state.chapters[1].locked).toBe(true);
    expect(state.chapters[1].lessons[0].locked).toBe(true);
  });

  it('opens the next lesson only after the previous one is completed', () => {
    const state = computeCourseState(shape, new Set([11]));
    expect(state.chapters[0].lessons.map((l) => l.locked)).toEqual([false, false]);
    expect(state.chapters[1].locked).toBe(true);
  });

  it('does not open a lesson whose predecessor is missing, even if it is done itself', () => {
    const state = computeCourseState(shape, new Set([12]));
    expect(state.chapters[0].lessons[1].locked).toBe(true);
    expect(state.chapters[0].completed).toBe(false);
  });

  it('opens the next chapter when all lessons of the previous one are done', () => {
    const state = computeCourseState(shape, new Set([11, 12]));
    expect(state.chapters[0].completed).toBe(true);
    expect(state.chapters[1].locked).toBe(false);
    expect(state.completed).toBe(false);
  });

  it('completes the course only when every chapter is complete', () => {
    expect(computeCourseState(shape, new Set([11, 12, 21])).completed).toBe(true);
    expect(computeCourseState([], new Set()).completed).toBe(false);
  });
});

describe('GET /api/me/certs/:certId/course', () => {
  it('returns the chapter tree with lock state and progress per chapter', async () => {
    setup([11]);
    const res = await request(createApp()).get('/api/me/certs/5/course').set('Authorization', auth);
    expect(res.status).toBe(200);
    expect(res.body.chapters[0]).toMatchObject({ lessons_done: 1, lessons_total: 3, locked: false, completed: false });
    expect(res.body.chapters[0].lessons.map((l: { locked: boolean }) => l.locked)).toEqual([false, false, true]);
    expect(res.body.chapters[1].locked).toBe(true);
  });

  it('answers 404 when the certification has no course', async () => {
    setup();
    course.findChapters.mockResolvedValue([]);
    const res = await request(createApp()).get('/api/me/certs/5/course').set('Authorization', auth);
    expect(res.status).toBe(404);
  });

  it('requires login', async () => {
    expect((await request(createApp()).get('/api/me/certs/5/course')).status).toBe(401);
  });
});

describe('opening a lesson', () => {
  it('refuses a locked lesson (403) so it cannot be read by calling the API directly', async () => {
    setup();
    const res = await request(createApp()).get('/api/me/certs/5/lessons/13').set('Authorization', auth);
    expect(res.status).toBe(403);
  });

  it('refuses a lesson of a locked chapter', async () => {
    setup([11]);
    const res = await request(createApp()).get('/api/me/certs/5/lessons/21').set('Authorization', auth);
    expect(res.status).toBe(403);
  });

  it('opens the next lesson once the previous is complete', async () => {
    setup([11]);
    const res = await request(createApp()).get('/api/me/certs/5/lessons/12').set('Authorization', auth);
    expect(res.status).toBe(200);
  });

  it('never sends quiz answers', async () => {
    setup([11, 12]);
    course.findQuestionsByLesson.mockResolvedValue([
      { id: 1, question_en: 'Q', question_ar: 'س', options_json: [{ en: 'a', ar: 'أ' }], correct_index: 0, explanation_en: 'x', explanation_ar: 'ص' },
    ] as never);
    const res = await request(createApp()).get('/api/me/certs/5/lessons/13').set('Authorization', auth);
    expect(res.status).toBe(200);
    expect(JSON.stringify(res.body)).not.toContain('correct_index');
  });

  it('answers 404 for a lesson of another course', async () => {
    setup();
    const res = await request(createApp()).get('/api/me/certs/5/lessons/999').set('Authorization', auth);
    expect(res.status).toBe(404);
  });
});

describe('POST complete (video / slides)', () => {
  const complete = (lessonId: number, body: object = {}) =>
    request(createApp()).post(`/api/me/certs/5/lessons/${lessonId}/complete`).set('Authorization', auth).send(body);

  it('refuses to complete a locked lesson (cannot skip ahead)', async () => {
    setup();
    const res = await complete(12, { reachedLastSlide: true });
    expect(res.status).toBe(403);
    expect(course.markCompleted).not.toHaveBeenCalled();
  });

  it('refuses a video reported below 90% watched', async () => {
    setup();
    const res = await complete(11, { watchedPercent: 89 });
    expect(res.status).toBe(400);
    expect(course.markCompleted).not.toHaveBeenCalled();
  });

  it('accepts a video at 90% watched, or one whose player reports no progress', async () => {
    setup();
    expect((await complete(11, { watchedPercent: 90 })).status).toBe(200);
    expect((await complete(11)).status).toBe(200);
    expect(course.markCompleted).toHaveBeenCalledWith(9, 11);
  });

  it('requires the last slide to be reached', async () => {
    setup([11]);
    expect((await complete(12, {})).status).toBe(400);
    expect((await complete(12, { reachedLastSlide: false })).status).toBe(400);
    expect((await complete(12, { reachedLastSlide: true })).status).toBe(200);
  });

  it('does not complete a quiz this way', async () => {
    setup([11, 12]);
    expect((await complete(13, { reachedLastSlide: true })).status).toBe(400);
  });

  it('ticks the chapter topic only when the last lesson of the chapter is done', async () => {
    setup([11]);
    // Slides done, but the quiz is still missing: chapter not complete.
    course.findProgress.mockResolvedValueOnce(done(11) as never).mockResolvedValue(done(11, 12) as never);
    await complete(12, { reachedLastSlide: true });
    expect(topics.setDone).not.toHaveBeenCalled();
  });

  it('is locked once the course is under review', async () => {
    setup([11], 'pending_review');
    expect((await complete(12, { reachedLastSlide: true })).status).toBe(409);
  });
});

describe('POST quiz', () => {
  const QUESTIONS = [0, 1, 2, 3, 4].map((i) => ({
    id: i + 1, question_en: 'Q', question_ar: 'س', options_json: [{ en: 'a', ar: 'أ' }, { en: 'b', ar: 'ب' }],
    correct_index: 0, explanation_en: null, explanation_ar: null,
  }));
  const submit = (correctCount: number) =>
    request(createApp())
      .post('/api/me/certs/5/lessons/13/quiz')
      .set('Authorization', auth)
      .send({ answers: QUESTIONS.map((q, i) => ({ questionId: q.id, choice: i < correctCount ? 0 : 1 })) });

  it('refuses a locked quiz', async () => {
    setup([11]);
    course.findQuestionsByLesson.mockResolvedValue(QUESTIONS as never);
    expect((await submit(5)).status).toBe(403);
    expect(course.recordQuizAttempt).not.toHaveBeenCalled();
  });

  it('fails below 70% but records the attempt so the best score is kept (retry allowed)', async () => {
    setup([11, 12]);
    course.findQuestionsByLesson.mockResolvedValue(QUESTIONS as never);
    const res = await submit(3); // 60%
    expect(res.status).toBe(200);
    expect(res.body.result).toMatchObject({ percent: 60, passed: false });
    expect(course.recordQuizAttempt).toHaveBeenCalledWith(9, 13, 3, 5, false);
    expect(topics.setDone).not.toHaveBeenCalled();
  });

  it('passes at exactly 70% and completes the chapter, ticking its topic', async () => {
    setup([11, 12]);
    course.findQuestionsByLesson.mockResolvedValue(QUESTIONS.slice(0, 10) as never);
    // 5 questions: 3.5 is not possible, so use 4/5 = 80%; and check the 70% boundary with 7/10 below.
    course.findProgress.mockResolvedValueOnce(done(11, 12) as never).mockResolvedValue(done(11, 12, 13) as never);
    const res = await submit(4);
    expect(res.body.result).toMatchObject({ percent: 80, passed: true });
    expect(topics.setDone).toHaveBeenCalledWith(9, 101, true);
  });

  it('counts 7 of 10 as a pass', async () => {
    setup([11, 12]);
    const ten = Array.from({ length: 10 }, (_, i) => ({ ...QUESTIONS[0], id: i + 1 }));
    course.findQuestionsByLesson.mockResolvedValue(ten as never);
    const res = await request(createApp())
      .post('/api/me/certs/5/lessons/13/quiz')
      .set('Authorization', auth)
      .send({ answers: ten.map((q, i) => ({ questionId: q.id, choice: i < 7 ? 0 : 1 })) });
    expect(res.body.result).toMatchObject({ percent: 70, passed: true });
  });
});

describe('course completion', () => {
  it('sends the course for review only when the last chapter is finished', async () => {
    setup([11, 12, 13]);
    topics.findByCertification.mockResolvedValue([{ id: 101 }, { id: 102 }] as never);
    topics.findDoneTopicIds.mockResolvedValue([101, 102]);
    course.findProgress.mockResolvedValueOnce(done(11, 12, 13) as never).mockResolvedValue(done(11, 12, 13, 21) as never);
    const res = await request(createApp())
      .post('/api/me/certs/5/lessons/21/complete')
      .set('Authorization', auth)
      .send({ watchedPercent: 95 });
    expect(res.status).toBe(200);
    expect(topics.setDone).toHaveBeenCalledWith(9, 102, true);
    expect(userCerts.sendForReview).toHaveBeenCalledWith(9);
  });
});
