import type { Response } from 'express';

import type { AuthenticatedRequest } from '../middleware/auth';
import * as certificationRepository from '../repositories/certification.repository';
import * as institutionRepository from '../repositories/institution.repository';
import * as quizRepository from '../repositories/quiz.repository';
import * as roadmapRepository from '../repositories/roadmap.repository';
import * as savedRoadmapRepository from '../repositories/saved-roadmap.repository';
import * as topicRepository from '../repositories/topic.repository';
import * as userCertRepository from '../repositories/user-cert.repository';
import * as userRepository from '../repositories/user.repository';
import {
  addTrackerCertSchema,
  passwordChangeSchema,
  profileUpdateSchema,
  proofSubmissionSchema,
  quizSubmissionSchema,
  topicToggleSchema,
} from '../schemas/me.schema';
import { comparePassword, hashPassword } from '../utils/password';

function requireUserId(req: AuthenticatedRequest, res: Response): number | null {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return null;
  }
  return req.user.id;
}

export async function getMyCerts(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = requireUserId(req, res);
  if (userId === null) return;
  const certs = await userCertRepository.findByUser(userId);
  res.status(200).json({ certs });
}

export async function addMyCert(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = requireUserId(req, res);
  if (userId === null) return;

  const parsed = addTrackerCertSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }

  const certification = await certificationRepository.findById(parsed.data.certificationId);
  if (!certification) {
    res.status(404).json({ error: 'Certification not found' });
    return;
  }

  const created = await userCertRepository.create(userId, certification.id);
  res.status(201).json({ cert: created });
}

// --- Study checklist + proof ---
// The student never sets a status directly. Ticking topics moves a cert
// between planned and in_progress; sending proof moves it to pending_review;
// only an admin can move it to completed (admin.controller.ts).

const LOCKED_STATUSES = new Set(['pending_review', 'completed']);

// A quiz is passed with this share of correct answers (the real Microsoft
// exams need 700 out of 1000, so 70% feels familiar).
export const QUIZ_PASS_PERCENT = 70;

async function buildTrackerDetail(row: userCertRepository.UserCertRecord) {
  const [topics, doneIds, quizStats] = await Promise.all([
    topicRepository.findByCertification(row.certification_id),
    topicRepository.findDoneTopicIds(row.id),
    quizRepository.findStatsByUserCert(row.id, row.certification_id),
  ]);
  const done = new Set(doneIds);
  return {
    cert: row,
    topics: topics.map((topic) => {
      const stats = quizStats.get(topic.id);
      const questionCount = stats?.questionCount ?? 0;
      const blockedBy = firstUnpassedEarlierQuiz(topics, quizStats, topic);
      return {
        ...topic,
        done: done.has(topic.id),
        has_quiz: questionCount > 0,
        question_count: questionCount,
        best_percent: stats?.bestPercent ?? null,
        quiz_passed: stats?.passed ?? false,
        quiz_locked: questionCount > 0 && blockedBy !== null,
        // The quiz the student must pass first (shown in the app), if locked.
        locked_by_topic_id: questionCount > 0 ? (blockedBy?.id ?? null) : null,
      };
    }),
  };
}

// Quizzes unlock in order: a topic's quiz (and the final practice exam) can
// only be taken once every EARLIER topic that has a quiz has been passed.
// Returns the first earlier quiz topic that is not passed yet, or null.
// Lessons themselves stay readable; only the quiz is locked.
function firstUnpassedEarlierQuiz(
  topics: topicRepository.TopicRecord[],
  quizStats: Map<number, quizRepository.TopicQuizStats>,
  topic: topicRepository.TopicRecord,
): topicRepository.TopicRecord | null {
  const earlier = topics
    .filter((other) => other.topic_order < topic.topic_order)
    .sort((a, b) => a.topic_order - b.topic_order);
  for (const other of earlier) {
    const stats = quizStats.get(other.id);
    if ((stats?.questionCount ?? 0) > 0 && !stats?.passed) return other;
  }
  return null;
}

// Nothing ticked = planned, anything ticked = in progress. Only called while
// the checklist is not locked (never touches pending_review / completed).
async function syncProgressStatus(row: userCertRepository.UserCertRecord): Promise<void> {
  const doneCount = (await topicRepository.findDoneTopicIds(row.id)).length;
  const newStatus = doneCount === 0 ? 'planned' : 'in_progress';
  if (newStatus !== row.status) {
    await userCertRepository.setProgressStatus(row.id, newStatus);
  }
}

export async function getMyCertDetail(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = requireUserId(req, res);
  if (userId === null) return;

  const row = await userCertRepository.findOne(userId, Number(req.params.certId));
  if (!row) {
    res.status(404).json({ error: 'This certification is not in your tracker' });
    return;
  }
  res.status(200).json(await buildTrackerDetail(row));
}

export async function setTopicDone(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = requireUserId(req, res);
  if (userId === null) return;

  const parsed = topicToggleSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }

  const row = await userCertRepository.findOne(userId, Number(req.params.certId));
  if (!row) {
    res.status(404).json({ error: 'This certification is not in your tracker' });
    return;
  }
  if (LOCKED_STATUSES.has(row.status)) {
    res.status(409).json({ error: 'The checklist is locked while your proof is reviewed or after approval' });
    return;
  }

  const topics = await topicRepository.findByCertification(row.certification_id);
  const topicId = Number(req.params.topicId);
  if (!topics.some((topic) => topic.id === topicId)) {
    res.status(404).json({ error: 'Topic not found for this certification' });
    return;
  }
  // A topic with a quiz can only be ticked by passing that quiz.
  if ((await quizRepository.findQuestionsByTopic(topicId)).length > 0) {
    res.status(409).json({ error: 'This topic is ticked automatically when you pass its quiz' });
    return;
  }

  await topicRepository.setDone(row.id, topicId, parsed.data.done);
  await syncProgressStatus(row);

  const updated = await userCertRepository.findById(row.id);
  res.status(200).json(await buildTrackerDetail(updated ?? row));
}

// --- In-app quizzes / practice exam ---

// Loads a tracked cert + one of its topics, or answers 404 and returns null.
async function findTrackedTopic(req: AuthenticatedRequest, res: Response, userId: number) {
  const row = await userCertRepository.findOne(userId, Number(req.params.certId));
  if (!row) {
    res.status(404).json({ error: 'This certification is not in your tracker' });
    return null;
  }
  const topicId = Number(req.params.topicId);
  const topics = await topicRepository.findByCertification(row.certification_id);
  const topic = topics.find((t) => t.id === topicId);
  if (!topic) {
    res.status(404).json({ error: 'Topic not found for this certification' });
    return null;
  }
  const questions = await quizRepository.findQuestionsByTopic(topicId);
  if (questions.length === 0) {
    res.status(404).json({ error: 'This topic has no quiz' });
    return null;
  }
  // Enforced here (not only hidden in the app), for loading AND submitting.
  const quizStats = await quizRepository.findStatsByUserCert(row.id, row.certification_id);
  const blockedBy = firstUnpassedEarlierQuiz(topics, quizStats, topic);
  if (blockedBy) {
    res.status(403).json({
      error: `Pass the quiz for "${blockedBy.title_en}" first`,
      lockedByTopicId: blockedBy.id,
    });
    return null;
  }
  return { row, topic, questions };
}

export async function getTopicQuiz(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = requireUserId(req, res);
  if (userId === null) return;
  const found = await findTrackedTopic(req, res, userId);
  if (!found) return;

  // The correct answers and explanations are NOT sent here — the server
  // grades the answers, so they cannot be read from the app beforehand.
  res.status(200).json({
    topic: found.topic,
    passPercent: QUIZ_PASS_PERCENT,
    questions: found.questions.map((q) => ({
      id: q.id,
      question_en: q.question_en,
      question_ar: q.question_ar,
      options: q.options_json,
    })),
  });
}

export async function submitTopicQuiz(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = requireUserId(req, res);
  if (userId === null) return;

  const parsed = quizSubmissionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const found = await findTrackedTopic(req, res, userId);
  if (!found) return;
  const { row, topic, questions } = found;

  // Unanswered questions (e.g. the practice exam timer ran out) count as wrong.
  const chosenById = new Map(parsed.data.answers.map((a) => [a.questionId, a.choice]));
  const review = questions.map((q) => {
    const chosen = chosenById.get(q.id) ?? null;
    return {
      questionId: q.id,
      chosen,
      correctIndex: q.correct_index,
      correct: chosen === q.correct_index,
      explanation_en: q.explanation_en,
      explanation_ar: q.explanation_ar,
    };
  });
  const score = review.filter((r) => r.correct).length;
  const total = questions.length;
  const percent = Math.round((score / total) * 100);
  const passed = percent >= QUIZ_PASS_PERCENT;

  await quizRepository.recordAttempt(row.id, topic.id, score, total, passed);

  // Passing ticks the topic (and so may move planned -> in progress). While
  // proof is under review or approved the checklist stays as it is.
  if (passed && !LOCKED_STATUSES.has(row.status)) {
    await topicRepository.setDone(row.id, topic.id, true);
    await syncProgressStatus(row);
  }

  const updated = await userCertRepository.findById(row.id);
  res.status(200).json({
    result: { score, total, percent, passed, passPercent: QUIZ_PASS_PERCENT },
    review,
    detail: await buildTrackerDetail(updated ?? row),
  });
}

export async function submitProof(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = requireUserId(req, res);
  if (userId === null) return;

  const parsed = proofSubmissionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }

  const row = await userCertRepository.findOne(userId, Number(req.params.certId));
  if (!row) {
    res.status(404).json({ error: 'This certification is not in your tracker' });
    return;
  }
  if (LOCKED_STATUSES.has(row.status)) {
    res.status(409).json({ error: 'Proof has already been sent for this certification' });
    return;
  }

  // Proof can be sent at any point, even with no topics ticked — a student
  // who already holds the certificate should not have to tick boxes first.
  // The checklist is a study planner; the admin review is the real check.
  await userCertRepository.submitProof(row.id, parsed.data.credentialId, parsed.data.credentialUrl ?? null);
  const updated = await userCertRepository.findById(row.id);
  res.status(200).json(await buildTrackerDetail(updated ?? row));
}

export async function removeMyCert(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = requireUserId(req, res);
  if (userId === null) return;

  await userCertRepository.remove(userId, Number(req.params.certId));
  res.status(204).send();
}

export async function getSavedRoadmaps(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = requireUserId(req, res);
  if (userId === null) return;
  const roadmapIds = await savedRoadmapRepository.findSavedRoadmapIds(userId);
  res.status(200).json({ roadmapIds });
}

export async function saveRoadmap(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = requireUserId(req, res);
  if (userId === null) return;
  await savedRoadmapRepository.save(userId, Number(req.params.id));
  res.status(204).send();
}

export async function unsaveRoadmap(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = requireUserId(req, res);
  if (userId === null) return;
  await savedRoadmapRepository.unsave(userId, Number(req.params.id));
  res.status(204).send();
}

export async function getMyDashboard(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = requireUserId(req, res);
  if (userId === null) return;

  const myCerts = await userCertRepository.findByUser(userId);
  const completed = myCerts.filter((row) => row.status === 'completed').length;
  const inProgress = myCerts.filter((row) => row.status === 'in_progress').length;
  const pendingReview = myCerts.filter((row) => row.status === 'pending_review').length;
  const completedCertIds = new Set(
    myCerts.filter((row) => row.status === 'completed').map((row) => row.certification_id),
  );

  const savedRoadmapIds = await savedRoadmapRepository.findSavedRoadmapIds(userId);
  let recommended = null;
  for (const roadmapId of savedRoadmapIds) {
    const steps = await roadmapRepository.findSteps(roadmapId);
    const nextStep = steps.find((step) => !completedCertIds.has(step.certification_id));
    if (nextStep) {
      recommended = await certificationRepository.findById(nextStep.certification_id);
      break;
    }
  }

  res.status(200).json({ totalTracked: myCerts.length, completed, inProgress, pendingReview, recommended });
}

function toPublicUser(user: userRepository.UserRecord) {
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    role: user.role,
    bio: user.bio,
    language: user.language,
    institutionId: user.institution_id,
    status: user.status,
  };
}

export async function updateProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = requireUserId(req, res);
  if (userId === null) return;

  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }

  let institutionId: number | undefined;
  if (parsed.data.institutionJoinCode) {
    const institution = await institutionRepository.findByJoinCode(parsed.data.institutionJoinCode);
    if (!institution) {
      res.status(400).json({ error: 'Invalid institution join code' });
      return;
    }
    institutionId = institution.id;
  }

  const updated = await userRepository.updateProfile(userId, {
    fullName: parsed.data.fullName,
    bio: parsed.data.bio,
    language: parsed.data.language,
    institutionId,
  });
  if (!updated) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.status(200).json({ user: toPublicUser(updated) });
}

export async function changePassword(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = requireUserId(req, res);
  if (userId === null) return;

  const parsed = passwordChangeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }

  const user = await userRepository.findById(userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  const matches = await comparePassword(parsed.data.currentPassword, user.password_hash);
  if (!matches) {
    res.status(401).json({ error: 'Current password is incorrect' });
    return;
  }

  const newHash = await hashPassword(parsed.data.newPassword);
  await userRepository.updatePasswordHash(userId, newHash);
  res.status(200).json({ success: true });
}
