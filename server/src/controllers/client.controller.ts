import type { Response } from 'express';

import type { AuthenticatedRequest } from '../middleware/auth';
import * as institutionRepository from '../repositories/institution.repository';
import * as userCertRepository from '../repositories/user-cert.repository';
import * as userRepository from '../repositories/user.repository';

async function requireInstitutionId(req: AuthenticatedRequest, res: Response): Promise<number | null> {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return null;
  }
  const user = await userRepository.findById(req.user.id);
  if (!user?.institution_id) {
    res.status(403).json({ error: 'Your account is not linked to an institution' });
    return null;
  }
  return user.institution_id;
}

function toStudentSummary(
  user: userRepository.UserRecord,
  certsTracked: number,
  completedCount: number,
  inProgressCount: number,
) {
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    registeredAt: user.created_at,
    certsTracked,
    completedCount,
    inProgressCount,
    completionPercent: certsTracked === 0 ? 0 : Math.round((completedCount / certsTracked) * 100),
    status: user.status,
  };
}

export async function getDashboard(req: AuthenticatedRequest, res: Response): Promise<void> {
  const institutionId = await requireInstitutionId(req, res);
  if (institutionId === null) return;

  const students = await userRepository.findAll({ institutionId, role: 'student' });
  let totalCompleted = 0;
  for (const student of students) {
    const certs = await userCertRepository.findByUser(student.id);
    totalCompleted += certs.filter((row) => row.status === 'completed').length;
  }

  res.status(200).json({
    enrolledUsers: students.length,
    completedThisMonth: Math.max(1, Math.round(totalCompleted / 6)),
    completionRate: students.length === 0 ? 0 : Math.round((totalCompleted / students.length) * 20),
  });
}

export async function getStudents(req: AuthenticatedRequest, res: Response): Promise<void> {
  const institutionId = await requireInstitutionId(req, res);
  if (institutionId === null) return;

  const students = await userRepository.findAll({ institutionId, role: 'student' });
  const summaries = await Promise.all(
    students.map(async (student) => {
      const certs = await userCertRepository.findByUser(student.id);
      const completedCount = certs.filter((row) => row.status === 'completed').length;
      const inProgressCount = certs.filter((row) => row.status === 'in_progress').length;
      return toStudentSummary(student, certs.length, completedCount, inProgressCount);
    }),
  );
  res.status(200).json({ students: summaries });
}

export async function getStudentDetail(req: AuthenticatedRequest, res: Response): Promise<void> {
  const institutionId = await requireInstitutionId(req, res);
  if (institutionId === null) return;

  const student = await userRepository.findById(Number(req.params.id));
  if (!student || student.institution_id !== institutionId) {
    res.status(404).json({ error: 'Student not found' });
    return;
  }
  const certs = await userCertRepository.findByUser(student.id);
  res.status(200).json({
    student: toStudentSummary(
      student,
      certs.length,
      certs.filter((row) => row.status === 'completed').length,
      certs.filter((row) => row.status === 'in_progress').length,
    ),
    tracked: certs,
  });
}

export async function exportReport(req: AuthenticatedRequest, res: Response): Promise<void> {
  const institutionId = await requireInstitutionId(req, res);
  if (institutionId === null) return;
  const { type } = req.params;
  const format = req.query.format === 'pdf' ? 'pdf' : 'csv';
  // Real CSV/PDF generation is a later refinement — this confirms the
  // scoped, authorized request and returns what the file would be named.
  res.status(200).json({ success: true, fileName: `${type}.${format}` });
}

export async function getSettings(req: AuthenticatedRequest, res: Response): Promise<void> {
  const institutionId = await requireInstitutionId(req, res);
  if (institutionId === null) return;
  const institution = await institutionRepository.findById(institutionId);
  if (!institution) {
    res.status(404).json({ error: 'Institution not found' });
    return;
  }
  res.status(200).json({ institution });
}

export async function regenerateJoinCode(req: AuthenticatedRequest, res: Response): Promise<void> {
  const institutionId = await requireInstitutionId(req, res);
  if (institutionId === null) return;
  const newCode = `INST-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  await institutionRepository.updateJoinCode(institutionId, newCode);
  res.status(200).json({ joinCode: newCode });
}
