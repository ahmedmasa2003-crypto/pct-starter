import type { Request, Response } from 'express';

import * as blueprintRepository from '../repositories/blueprint.repository';
import * as certificationRepository from '../repositories/certification.repository';
import * as roadmapRepository from '../repositories/roadmap.repository';
import * as topicRepository from '../repositories/topic.repository';
import * as userCertRepository from '../repositories/user-cert.repository';
import * as userRepository from '../repositories/user.repository';
import type { AuthenticatedRequest } from '../middleware/auth';
import { adminCreateUserSchema, adminUpdateUserSchema, reviewRejectSchema } from '../schemas/admin.schema';
import { blueprintInputSchema, blueprintUpdateSchema } from '../schemas/blueprint.schema';
import { certificationInputSchema, certificationUpdateSchema } from '../schemas/certification.schema';
import { roadmapStepInputSchema, stepDirectionSchema } from '../schemas/roadmap.schema';
import { hashPassword } from '../utils/password';

// --- Dashboard stats ---

export async function getStats(_req: Request, res: Response): Promise<void> {
  const [users, certifications, blueprints, pendingReviews] = await Promise.all([
    userRepository.findAll(),
    certificationRepository.findAll(),
    blueprintRepository.findAll(),
    userCertRepository.findPendingReviews(),
  ]);
  let totalTracked = 0;
  for (const user of users) {
    totalTracked += (await userCertRepository.findByUser(user.id)).length;
  }
  res.status(200).json({
    totalUsers: users.length,
    totalCertifications: certifications.length,
    totalTracked,
    publishedBlueprints: blueprints.filter((bp) => bp.status === 'published').length,
    pendingReviews: pendingReviews.length,
  });
}

// --- Certifications ---

export async function createCertification(req: Request, res: Response): Promise<void> {
  const parsed = certificationInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const created = await certificationRepository.create(parsed.data);
  // So students can still finish a certification that has no custom topics yet.
  await topicRepository.createDefaults(created.id);
  res.status(201).json({ certification: created });
}

export async function updateCertification(req: Request, res: Response): Promise<void> {
  const parsed = certificationUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const updated = await certificationRepository.update(Number(req.params.id), parsed.data);
  if (!updated) {
    res.status(404).json({ error: 'Certification not found' });
    return;
  }
  res.status(200).json({ certification: updated });
}

export async function deleteCertification(req: Request, res: Response): Promise<void> {
  await certificationRepository.remove(Number(req.params.id));
  res.status(204).send();
}

// --- Roadmap steps ---

export async function addRoadmapStep(req: Request, res: Response): Promise<void> {
  const parsed = roadmapStepInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const roadmapId = Number(req.params.id);
  const created = await roadmapRepository.addStep(
    roadmapId,
    parsed.data.certificationId,
    parsed.data.noteEn,
    parsed.data.noteAr,
  );
  res.status(201).json({ step: created });
}

export async function removeRoadmapStep(req: Request, res: Response): Promise<void> {
  await roadmapRepository.removeStep(Number(req.params.stepId));
  res.status(204).send();
}

export async function reorderRoadmapStep(req: Request, res: Response): Promise<void> {
  const parsed = stepDirectionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const stepId = Number(req.params.stepId);
  const step = await roadmapRepository.findStepById(stepId);
  if (!step) {
    res.status(404).json({ error: 'Step not found' });
    return;
  }
  const siblings = (await roadmapRepository.findSteps(step.roadmap_id)).sort(
    (a, b) => a.step_order - b.step_order,
  );
  const index = siblings.findIndex((row) => row.id === stepId);
  const swapIndex = parsed.data.direction === 'up' ? index - 1 : index + 1;
  if (swapIndex < 0 || swapIndex >= siblings.length) {
    res.status(400).json({ error: 'Cannot move step further in that direction' });
    return;
  }
  await roadmapRepository.swapStepOrder(stepId, siblings[swapIndex].id);
  res.status(204).send();
}

// --- Users ---

function toPublicUser(user: userRepository.UserRecord) {
  return {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    role: user.role,
    institutionId: user.institution_id,
    status: user.status,
    createdAt: user.created_at,
  };
}

export async function listUsers(req: Request, res: Response): Promise<void> {
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const users = await userRepository.findAll({ search });
  const summaries = await Promise.all(
    users.map(async (user) => {
      const certs = await userCertRepository.findByUser(user.id);
      const completedCount = certs.filter((row) => row.status === 'completed').length;
      return {
        ...toPublicUser(user),
        registeredAt: user.created_at,
        certsTracked: certs.length,
        completedCount,
        inProgressCount: certs.filter((row) => row.status === 'in_progress' || row.status === 'pending_review').length,
        completionPercent: certs.length === 0 ? 0 : Math.round((completedCount / certs.length) * 100),
      };
    }),
  );
  res.status(200).json({ users: summaries });
}

export async function createUser(req: Request, res: Response): Promise<void> {
  const parsed = adminCreateUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const existing = await userRepository.findByEmail(parsed.data.email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists' });
    return;
  }
  const passwordHash = await hashPassword(parsed.data.password);
  const created = await userRepository.create({
    fullName: parsed.data.fullName,
    email: parsed.data.email,
    passwordHash,
    institutionId: parsed.data.institutionId ?? null,
    role: parsed.data.role,
  });
  res.status(201).json({ user: toPublicUser(created) });
}

export async function updateUser(req: Request, res: Response): Promise<void> {
  const parsed = adminUpdateUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const id = Number(req.params.id);
  if (parsed.data.role) {
    await userRepository.updateRole(id, parsed.data.role);
  }
  const updated = await userRepository.updateProfile(id, {
    fullName: parsed.data.fullName,
    institutionId: parsed.data.institutionId,
  });
  if (!updated) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.status(200).json({ user: toPublicUser(updated) });
}

export async function suspendUser(req: Request, res: Response): Promise<void> {
  await userRepository.updateStatus(Number(req.params.id), 'suspended');
  res.status(204).send();
}

export async function activateUser(req: Request, res: Response): Promise<void> {
  await userRepository.updateStatus(Number(req.params.id), 'active');
  res.status(204).send();
}

export async function resetUserPassword(req: Request, res: Response): Promise<void> {
  const tempPassword = `Temp${Math.random().toString(36).slice(2, 8)}!`;
  const passwordHash = await hashPassword(tempPassword);
  await userRepository.updatePasswordHash(Number(req.params.id), passwordHash);
  res.status(200).json({ temporaryPassword: tempPassword });
}

export async function deleteUser(req: Request, res: Response): Promise<void> {
  await userRepository.remove(Number(req.params.id));
  res.status(204).send();
}

// --- Blueprints ---

export async function listBlueprints(_req: Request, res: Response): Promise<void> {
  const blueprints = await blueprintRepository.findAll();
  res.status(200).json({ blueprints });
}

export async function createBlueprint(req: Request, res: Response): Promise<void> {
  const parsed = blueprintInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const created = await blueprintRepository.create(parsed.data);
  res.status(201).json({ blueprint: created });
}

export async function updateBlueprint(req: Request, res: Response): Promise<void> {
  const parsed = blueprintUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const updated = await blueprintRepository.update(Number(req.params.id), parsed.data);
  if (!updated) {
    res.status(404).json({ error: 'Blueprint not found' });
    return;
  }
  res.status(200).json({ blueprint: updated });
}

export async function togglePublishBlueprint(req: Request, res: Response): Promise<void> {
  const updated = await blueprintRepository.togglePublish(Number(req.params.id));
  if (!updated) {
    res.status(404).json({ error: 'Blueprint not found' });
    return;
  }
  res.status(200).json({ blueprint: updated });
}

export async function deleteBlueprint(req: Request, res: Response): Promise<void> {
  await blueprintRepository.remove(Number(req.params.id));
  res.status(204).send();
}

// --- Certification proof reviews ---
// A student sends their credential ID once every study topic is ticked; an
// admin checks it on the provider's site and approves or rejects it here.

export async function listPendingReviews(_req: Request, res: Response): Promise<void> {
  const reviews = await userCertRepository.findPendingReviews();
  res.status(200).json({ reviews });
}

async function findPendingOr404(req: Request, res: Response) {
  const row = await userCertRepository.findById(Number(req.params.id));
  if (!row || row.status !== 'pending_review') {
    res.status(404).json({ error: 'No pending review with this id' });
    return null;
  }
  return row;
}

export async function approveReview(req: AuthenticatedRequest, res: Response): Promise<void> {
  const row = await findPendingOr404(req, res);
  if (!row || !req.user) return;
  await userCertRepository.approve(row.id, req.user.id);
  res.status(200).json({ cert: await userCertRepository.findById(row.id) });
}

export async function rejectReview(req: AuthenticatedRequest, res: Response): Promise<void> {
  const parsed = reviewRejectSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const row = await findPendingOr404(req, res);
  if (!row || !req.user) return;
  // Back to whatever the checklist says: planned if nothing is ticked
  // (proof may be sent before studying), otherwise in progress.
  const statusAfterReject = Number(row.topics_done) > 0 ? 'in_progress' : 'planned';
  await userCertRepository.reject(row.id, req.user.id, parsed.data.reason, statusAfterReject);
  res.status(200).json({ cert: await userCertRepository.findById(row.id) });
}
