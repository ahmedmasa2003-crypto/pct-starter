import type { Response } from 'express';

import type { AuthenticatedRequest } from '../middleware/auth';
import * as certificationRepository from '../repositories/certification.repository';
import * as institutionRepository from '../repositories/institution.repository';
import * as roadmapRepository from '../repositories/roadmap.repository';
import * as savedRoadmapRepository from '../repositories/saved-roadmap.repository';
import * as userCertRepository from '../repositories/user-cert.repository';
import * as userRepository from '../repositories/user.repository';
import { addTrackerCertSchema, passwordChangeSchema, profileUpdateSchema, trackerStatusSchema } from '../schemas/me.schema';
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

export async function updateMyCertStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = requireUserId(req, res);
  if (userId === null) return;

  const parsed = trackerStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    return;
  }

  const certificationId = Number(req.params.certId);
  const updated = await userCertRepository.updateStatus(userId, certificationId, parsed.data.status);
  if (!updated) {
    res.status(404).json({ error: 'This certification is not in your tracker' });
    return;
  }
  res.status(200).json({ cert: updated });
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

  res.status(200).json({ totalTracked: myCerts.length, completed, inProgress, recommended });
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
