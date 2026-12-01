import type { Response } from 'express';

import type { AuthenticatedRequest } from '../middleware/auth';
import * as certificationRepository from '../repositories/certification.repository';
import * as institutionRepository from '../repositories/institution.repository';
import * as userCertRepository from '../repositories/user-cert.repository';
import type { UserCertRecord } from '../repositories/user-cert.repository';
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

async function primaryDomainId(certs: UserCertRecord[]): Promise<number> {
  const domainCounts = new Map<number, number>();
  for (const cert of certs) {
    const certification = await certificationRepository.findById(cert.certification_id);
    if (!certification) continue;
    domainCounts.set(certification.domain_id, (domainCounts.get(certification.domain_id) ?? 0) + 1);
  }
  const top = [...domainCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  return top ? top[0] : 0;
}

async function toStudentSummary(user: userRepository.UserRecord, certs: UserCertRecord[]) {
  const completedCount = certs.filter((row) => row.status === 'completed').length;
  // Awaiting admin review still counts as in progress for institution stats.
  const inProgressCount = certs.filter((row) => row.status === 'in_progress' || row.status === 'pending_review').length;
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    registeredAt: user.created_at,
    primaryDomainId: await primaryDomainId(certs),
    certsTracked: certs.length,
    completedCount,
    inProgressCount,
    completionPercent: certs.length === 0 ? 0 : Math.round((completedCount / certs.length) * 100),
    status: user.status,
  };
}

export async function getDashboard(req: AuthenticatedRequest, res: Response): Promise<void> {
  const institutionId = await requireInstitutionId(req, res);
  if (institutionId === null) return;

  const students = await userRepository.findAll({ institutionId, role: 'student' });
  // Real numbers only (these used to be estimated from the total):
  // - completedThisMonth: certifications approved in the current calendar month
  // - completionRate: share of all tracked certifications that are completed
  const now = new Date();
  let totalTracked = 0;
  let totalCompleted = 0;
  let completedThisMonth = 0;
  for (const student of students) {
    const certs = await userCertRepository.findByUser(student.id);
    totalTracked += certs.length;
    for (const cert of certs) {
      if (cert.status !== 'completed') continue;
      totalCompleted += 1;
      const completedAt = cert.completed_at ? new Date(cert.completed_at) : null;
      if (completedAt && completedAt.getFullYear() === now.getFullYear() && completedAt.getMonth() === now.getMonth()) {
        completedThisMonth += 1;
      }
    }
  }

  res.status(200).json({
    enrolledUsers: students.length,
    completedThisMonth,
    completionRate: totalTracked === 0 ? 0 : Math.round((totalCompleted / totalTracked) * 100),
  });
}

export async function getStudents(req: AuthenticatedRequest, res: Response): Promise<void> {
  const institutionId = await requireInstitutionId(req, res);
  if (institutionId === null) return;

  const students = await userRepository.findAll({ institutionId, role: 'student' });
  let summaries = await Promise.all(
    students.map(async (student) => {
      const certs = await userCertRepository.findByUser(student.id);
      return toStudentSummary(student, certs);
    }),
  );

  const domainId = req.query.domainId ? Number(req.query.domainId) : undefined;
  if (domainId) {
    summaries = summaries.filter((summary) => summary.primaryDomainId === domainId);
  }
  const status = req.query.status === 'suspended' || req.query.status === 'active' ? req.query.status : undefined;
  if (status) {
    summaries = summaries.filter((summary) => summary.status === status);
  }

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
    student: await toStudentSummary(student, certs),
    tracked: certs,
  });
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
