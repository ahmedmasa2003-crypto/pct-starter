import type { Response } from 'express';

import type { AuthenticatedRequest } from '../middleware/auth';
import * as userRepository from '../repositories/user.repository';

// Which students the caller may see and review:
// - an admin: every student (institutionId = null)
// - a client: only students of the client's own institution
// Used by the review and student-progress handlers shared by /admin and /client.
export interface StudentScope {
  reviewerId: number;
  institutionId: number | null;
}

export async function resolveScope(req: AuthenticatedRequest, res: Response): Promise<StudentScope | null> {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated' });
    return null;
  }
  if (req.user.role === 'admin') {
    return { reviewerId: req.user.id, institutionId: null };
  }
  const me = await userRepository.findById(req.user.id);
  if (!me?.institution_id) {
    res.status(403).json({ error: 'Your account is not linked to an institution' });
    return null;
  }
  return { reviewerId: req.user.id, institutionId: me.institution_id };
}

// True when the student is visible in this scope. A student outside a
// client's institution is treated as "not found" (404), never revealed.
export async function isStudentInScope(studentId: number, scope: StudentScope): Promise<boolean> {
  if (scope.institutionId === null) return true;
  const student = await userRepository.findById(studentId);
  return student?.institution_id === scope.institutionId;
}
