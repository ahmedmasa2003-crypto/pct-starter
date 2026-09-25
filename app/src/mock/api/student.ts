import { blueprintCerts, blueprints } from '../data/blueprints';
import { certifications } from '../data/certifications';
import { domains } from '../data/domains';
import { roadmapSteps, roadmaps } from '../data/roadmaps';
import {
  addUserCert,
  getSavedRoadmapIds,
  getUserCerts,
  removeUserCert,
  saveRoadmapForUser,
  unsaveRoadmapForUser,
  updateUserCertStatus,
} from '../state';
import type { Blueprint, BlueprintCert, Certification, Difficulty, Roadmap, RoadmapStep, UserCert } from '../types';
import { delay } from './delay';

export interface CertificationFilters {
  search?: string;
  domainId?: number;
  provider?: string;
  difficulty?: Difficulty;
}

export async function getDomains() {
  await delay();
  return domains;
}

export async function getCertifications(filters: CertificationFilters = {}) {
  await delay();
  const search = filters.search?.trim().toLowerCase();
  return certifications.filter((cert) => {
    if (search && !cert.name.toLowerCase().includes(search)) return false;
    if (filters.domainId && cert.domainId !== filters.domainId) return false;
    if (filters.provider && cert.provider !== filters.provider) return false;
    if (filters.difficulty && cert.difficulty !== filters.difficulty) return false;
    return true;
  });
}

export async function getCertificationById(id: number): Promise<Certification | undefined> {
  await delay();
  return certifications.find((cert) => cert.id === id);
}

export async function getMyCerts(userId: number): Promise<UserCert[]> {
  await delay();
  return getUserCerts(userId);
}

export async function addMyCert(userId: number, certificationId: number): Promise<UserCert> {
  await delay();
  const certification = certifications.find((cert) => cert.id === certificationId);
  if (!certification) {
    throw new Error('Certification not found');
  }
  return addUserCert(userId, certification);
}

export async function updateMyCertStatus(
  userId: number,
  certificationId: number,
  status: UserCert['status'],
): Promise<UserCert | undefined> {
  await delay();
  return updateUserCertStatus(userId, certificationId, status);
}

export async function removeMyCert(userId: number, certificationId: number): Promise<void> {
  await delay();
  removeUserCert(userId, certificationId);
}

export async function getRoadmaps(domainId?: number): Promise<Roadmap[]> {
  await delay();
  return domainId ? roadmaps.filter((roadmap) => roadmap.domainId === domainId) : roadmaps;
}

export async function getRoadmapDetail(
  roadmapId: number,
): Promise<{ roadmap: Roadmap; steps: RoadmapStep[] } | undefined> {
  await delay();
  const roadmap = roadmaps.find((item) => item.id === roadmapId);
  if (!roadmap) return undefined;
  const steps = roadmapSteps
    .filter((step) => step.roadmapId === roadmapId)
    .sort((a, b) => a.stepOrder - b.stepOrder);
  return { roadmap, steps };
}

export async function getSavedRoadmaps(userId: number): Promise<number[]> {
  await delay();
  return getSavedRoadmapIds(userId);
}

export async function saveRoadmap(userId: number, roadmapId: number): Promise<void> {
  await delay();
  saveRoadmapForUser(userId, roadmapId);
}

export async function unsaveRoadmap(userId: number, roadmapId: number): Promise<void> {
  await delay();
  unsaveRoadmapForUser(userId, roadmapId);
}

export interface DashboardSummary {
  totalTracked: number;
  completed: number;
  inProgress: number;
  recommended: Certification | null;
}

export async function getMyDashboard(userId: number): Promise<DashboardSummary> {
  await delay();
  const myCerts = getUserCerts(userId);
  const completed = myCerts.filter((row) => row.status === 'completed').length;
  const inProgress = myCerts.filter((row) => row.status === 'in_progress').length;

  const savedIds = getSavedRoadmapIds(userId);
  const completedCertIds = new Set(
    myCerts.filter((row) => row.status === 'completed').map((row) => row.certificationId),
  );

  let recommended: Certification | null = null;
  for (const roadmapId of savedIds) {
    const steps = roadmapSteps
      .filter((step) => step.roadmapId === roadmapId)
      .sort((a, b) => a.stepOrder - b.stepOrder);
    const nextStep = steps.find((step) => !completedCertIds.has(step.certificationId));
    if (nextStep) {
      recommended = certifications.find((cert) => cert.id === nextStep.certificationId) ?? null;
      break;
    }
  }

  return { totalTracked: myCerts.length, completed, inProgress, recommended };
}

export async function getBlueprints(): Promise<Blueprint[]> {
  await delay();
  return blueprints.filter((blueprint) => blueprint.status === 'published');
}

export async function getBlueprintDetail(
  blueprintId: number,
): Promise<{ blueprint: Blueprint; certs: (BlueprintCert & { certification: Certification })[] } | undefined> {
  await delay();
  const blueprint = blueprints.find((item) => item.id === blueprintId);
  if (!blueprint) return undefined;
  const certs = blueprintCerts
    .filter((row) => row.blueprintId === blueprintId)
    .map((row) => {
      const certification = certifications.find((cert) => cert.id === row.certificationId);
      if (!certification) return null;
      return { ...row, certification };
    })
    .filter((row): row is BlueprintCert & { certification: Certification } => row !== null)
    .sort((a, b) => a.achievedDate.localeCompare(b.achievedDate));
  return { blueprint, certs };
}
