import type { Response } from 'express';

import type { AuthenticatedRequest } from '../middleware/auth';
import * as certificationRepository from '../repositories/certification.repository';
import * as quizRepository from '../repositories/quiz.repository';
import * as topicRepository from '../repositories/topic.repository';
import * as userCertRepository from '../repositories/user-cert.repository';
import * as userRepository from '../repositories/user.repository';
import { isStudentInScope, resolveScope } from './scope';

// One student's full progress, read-only: every tracked certification with
// its status, ticked topics, best quiz scores and credential.
// Mounted twice: /admin/users/:id/progress (any student) and
// /client/students/:id/progress (only the client's own students).
export async function getStudentProgress(req: AuthenticatedRequest, res: Response): Promise<void> {
  const scope = await resolveScope(req, res);
  if (!scope) return;

  const studentId = Number(req.params.id);
  const student = await userRepository.findById(studentId);
  if (!student || !(await isStudentInScope(studentId, scope))) {
    res.status(404).json({ error: 'Student not found' });
    return;
  }

  const rows = await userCertRepository.findByUser(studentId);
  const certs = await Promise.all(
    rows.map(async (row) => {
      const [certification, topics, doneIds, quizStats] = await Promise.all([
        certificationRepository.findById(row.certification_id),
        topicRepository.findByCertification(row.certification_id),
        topicRepository.findDoneTopicIds(row.id),
        quizRepository.findStatsByUserCert(row.id, row.certification_id),
      ]);
      const done = new Set(doneIds);
      return {
        ...row,
        certification_name: certification?.name ?? '',
        provider: certification?.provider ?? '',
        topics: topics.map((topic) => {
          const stats = quizStats.get(topic.id);
          return {
            id: topic.id,
            topic_order: topic.topic_order,
            title_en: topic.title_en,
            title_ar: topic.title_ar,
            done: done.has(topic.id),
            has_quiz: (stats?.questionCount ?? 0) > 0,
            best_percent: stats?.bestPercent ?? null,
          };
        }),
      };
    }),
  );

  res.status(200).json({
    student: { id: student.id, full_name: student.full_name, email: student.email, status: student.status },
    certs,
  });
}
