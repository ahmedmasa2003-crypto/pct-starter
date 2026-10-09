import { apiRequest } from '@/api/client';
import {
  mapBlueprint,
  mapBlueprintCert,
  mapCertification,
  mapDomain,
  mapRoadmap,
  mapRoadmapStep,
  mapUserCert,
} from '@/api/mappers';

import type { Blueprint, BlueprintCert, Certification, Difficulty, Roadmap, RoadmapStep, UserCert } from '../types';

export interface CertificationFilters {
  search?: string;
  domainId?: number;
  provider?: string;
  difficulty?: Difficulty;
}

export async function getDomains() {
  const { domains } = await apiRequest<{ domains: any[] }>('/domains');
  return domains.map(mapDomain);
}

export async function getCertifications(filters: CertificationFilters = {}) {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.domainId) params.set('domainId', String(filters.domainId));
  if (filters.provider) params.set('provider', filters.provider);
  if (filters.difficulty) params.set('difficulty', filters.difficulty);
  const query = params.toString();

  const { certifications } = await apiRequest<{ certifications: any[] }>(
    `/certifications${query ? `?${query}` : ''}`,
  );
  return certifications.map(mapCertification);
}

export async function getCertificationById(id: number): Promise<Certification | undefined> {
  try {
    const { certification } = await apiRequest<{ certification: any }>(`/certifications/${id}`);
    return mapCertification(certification);
  } catch {
    return undefined;
  }
}

// The real /me/* endpoints identify the caller from their JWT, not from this
// userId — kept as a parameter so the screens (which already pass
// `user.id`) do not need to change.
export async function getMyCerts(_userId: number): Promise<UserCert[]> {
  const { certs } = await apiRequest<{ certs: any[] }>('/me/certs');
  return certs.map(mapUserCert);
}

export async function addMyCert(_userId: number, certificationId: number): Promise<UserCert> {
  const { cert } = await apiRequest<{ cert: any }>('/me/certs', {
    method: 'POST',
    body: { certificationId },
  });
  return mapUserCert(cert);
}

export async function updateMyCertStatus(
  _userId: number,
  certificationId: number,
  status: UserCert['status'],
): Promise<UserCert | undefined> {
  const { cert } = await apiRequest<{ cert: any }>(`/me/certs/${certificationId}`, {
    method: 'PATCH',
    body: { status },
  });
  return mapUserCert(cert);
}

export async function removeMyCert(_userId: number, certificationId: number): Promise<void> {
  await apiRequest(`/me/certs/${certificationId}`, { method: 'DELETE' });
}

export async function getRoadmaps(domainId?: number): Promise<Roadmap[]> {
  const { roadmaps } = await apiRequest<{ roadmaps: any[] }>(
    domainId ? `/roadmaps?domain=${domainId}` : '/roadmaps',
  );
  return roadmaps.map(mapRoadmap);
}

export async function getRoadmapDetail(
  roadmapId: number,
): Promise<{ roadmap: Roadmap; steps: RoadmapStep[] } | undefined> {
  try {
    const { roadmap, steps } = await apiRequest<{ roadmap: any; steps: any[] }>(`/roadmaps/${roadmapId}`);
    return { roadmap: mapRoadmap(roadmap), steps: steps.map(mapRoadmapStep) };
  } catch {
    return undefined;
  }
}

export async function getSavedRoadmaps(_userId: number): Promise<number[]> {
  const { roadmapIds } = await apiRequest<{ roadmapIds: number[] }>('/me/roadmaps');
  return roadmapIds;
}

export async function saveRoadmap(_userId: number, roadmapId: number): Promise<void> {
  await apiRequest(`/me/roadmaps/${roadmapId}`, { method: 'POST' });
}

export async function unsaveRoadmap(_userId: number, roadmapId: number): Promise<void> {
  await apiRequest(`/me/roadmaps/${roadmapId}`, { method: 'DELETE' });
}

export interface DashboardSummary {
  totalTracked: number;
  completed: number;
  inProgress: number;
  recommended: Certification | null;
}

export async function getMyDashboard(_userId: number): Promise<DashboardSummary> {
  const raw = await apiRequest<{
    totalTracked: number;
    completed: number;
    inProgress: number;
    recommended: any | null;
  }>('/me/dashboard');
  return { ...raw, recommended: raw.recommended ? mapCertification(raw.recommended) : null };
}

export async function getBlueprints(): Promise<Blueprint[]> {
  const { blueprints } = await apiRequest<{ blueprints: any[] }>('/blueprints');
  return blueprints.map(mapBlueprint);
}

export async function getBlueprintDetail(
  blueprintId: number,
): Promise<{ blueprint: Blueprint; certs: (BlueprintCert & { certification: Certification })[] } | undefined> {
  try {
    const { blueprint, certs } = await apiRequest<{ blueprint: any; certs: any[] }>(
      `/blueprints/${blueprintId}`,
    );
    const certsWithDetails = await Promise.all(
      certs.map(async (cert) => {
        const certification = await getCertificationById(cert.certification_id);
        return { ...mapBlueprintCert(cert), certification: certification as Certification };
      }),
    );
    return { blueprint: mapBlueprint(blueprint), certs: certsWithDetails.filter((row) => row.certification) };
  } catch {
    return undefined;
  }
}
