import type { Response } from 'express';

import type { AuthenticatedRequest } from '../middleware/auth';
import * as userCertRepository from '../repositories/user-cert.repository';
import { reviewRejectSchema } from '../schemas/admin.schema';
import { isStudentInScope, resolveScope, type StudentScope } from './scope';

// --- Certification proof reviews ---
// A student sends the credential ID from their certificate; a reviewer checks
// it on the provider's site and approves (-> completed) or rejects it.
// Mounted twice: /admin/reviews (an admin reviews everyone) and
// /client/reviews (an institution reviews only its own students).

export async function listPendingReviews(req: AuthenticatedRequest, res: Response): Promise<void> {
  const scope = await resolveScope(req, res);
  if (!scope) return;
  const reviews = await userCertRepository.findPendingReviews(scope.institutionId);
  res.status(200).json({ reviews });
}

async function findPendingOr404(req: AuthenticatedRequest, res: Response, scope: StudentScope) {
  const row = await userCertRepository.findById(Number(req.params.id));
  if (!row || row.status !== 'pending_review' || !(await isStudentInScope(row.user_id, scope))) {
    res.status(404).json({ error: 'No pending review with this id' });
    return null;
  }
  return row;
}

export async function approveReview(req: AuthenticatedRequest, res: Response): Promise<void> {
  const scope = await resolveScope(req, res);
  if (!scope) return;
  const row = await findPendingOr404(req, res, scope);
  if (!row) return;
  await userCertRepository.approve(row.id, scope.reviewerId);
  res.status(200).json({ cert: await userCertRepository.findById(row.id) });
}

export async function rejectReview(req: AuthenticatedRequest, res: Response): Promise<void> {
  const parsed = reviewRejectSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const scope = await resolveScope(req, res);
  if (!scope) return;
  const row = await findPendingOr404(req, res, scope);
  if (!row) return;
  // Back to whatever the checklist says: planned if nothing is ticked
  // (proof may be sent before studying), otherwise in progress.
  const statusAfterReject = Number(row.topics_done) > 0 ? 'in_progress' : 'planned';
  await userCertRepository.reject(row.id, scope.reviewerId, parsed.data.reason, statusAfterReject);
  res.status(200).json({ cert: await userCertRepository.findById(row.id) });
}
