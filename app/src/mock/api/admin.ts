import { apiRequest } from '@/api/client';
import {
  mapBlueprint,
  mapCertification,
  mapPendingReview,
  mapRoadmap,
  mapRoadmapStep,
  mapStudentProgress,
} from '@/api/mappers';

import type { Blueprint, Certification, PendingReview, RoadmapStep, StudentProgress, StudentSummary } from '../types';

export async function getAdminStats() {
  return apiRequest<{
    totalUsers: number;
    totalCertifications: number;
    totalTracked: number;
    publishedBlueprints: number;
    pendingReviews: number;
  }>('/admin/stats');
}

export async function listCertificationsAdmin(): Promise<Certification[]> {
  const { certifications } = await apiRequest<{ certifications: any[] }>('/certifications');
  return certifications.map(mapCertification);
}

export type CertificationInput = Omit<Certification, 'id'>;

export async function createCertification(input: CertificationInput): Promise<Certification> {
  const { certification } = await apiRequest<{ certification: any }>('/admin/certifications', {
    method: 'POST',
    body: input,
  });
  return mapCertification(certification);
}

export async function updateCertification(
  id: number,
  patch: Partial<CertificationInput>,
): Promise<Certification | undefined> {
  const { certification } = await apiRequest<{ certification: any }>(`/admin/certifications/${id}`, {
    method: 'PATCH',
    body: patch,
  });
  return mapCertification(certification);
}

export async function deleteCertification(id: number): Promise<void> {
  await apiRequest(`/admin/certifications/${id}`, { method: 'DELETE' });
}

export async function listRoadmapsAdmin() {
  const { roadmaps } = await apiRequest<{ roadmaps: any[] }>('/roadmaps');
  return Promise.all(
    roadmaps.map(async (raw) => {
      const { steps } = await apiRequest<{ roadmap: any; steps: any[] }>(`/roadmaps/${raw.id}`);
      return { ...mapRoadmap(raw), steps: steps.map(mapRoadmapStep) };
    }),
  );
}

export async function addRoadmapStep(
  roadmapId: number,
  certificationId: number,
  noteEn: string,
  noteAr: string,
): Promise<RoadmapStep> {
  const { step } = await apiRequest<{ step: any }>(`/admin/roadmaps/${roadmapId}/steps`, {
    method: 'POST',
    body: { certificationId, noteEn, noteAr },
  });
  return mapRoadmapStep(step);
}

export async function removeRoadmapStep(stepId: number): Promise<void> {
  await apiRequest(`/admin/roadmaps/steps/${stepId}`, { method: 'DELETE' });
}

export async function reorderRoadmapStep(stepId: number, direction: 'up' | 'down'): Promise<void> {
  await apiRequest(`/admin/roadmaps/steps/${stepId}`, { method: 'PATCH', body: { direction } });
}

export async function listUsersAdmin(): Promise<StudentSummary[]> {
  const { users } = await apiRequest<{ users: any[] }>('/admin/users');
  return users.map((user) => ({
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    registeredAt: user.registeredAt,
    primaryDomainId: 0,
    certsTracked: user.certsTracked,
    completedCount: user.completedCount,
    inProgressCount: user.inProgressCount,
    completionPercent: user.completionPercent,
    status: user.status,
    role: user.role,
  }));
}

export async function getStudentProgressAdmin(id: number): Promise<StudentProgress> {
  return mapStudentProgress(await apiRequest(`/admin/users/${id}/progress`));
}

export async function suspendUser(id: number): Promise<void> {
  await apiRequest(`/admin/users/${id}/suspend`, { method: 'POST' });
}

export async function activateUser(id: number): Promise<void> {
  await apiRequest(`/admin/users/${id}/activate`, { method: 'POST' });
}

export async function deleteUser(id: number): Promise<void> {
  await apiRequest(`/admin/users/${id}`, { method: 'DELETE' });
}

export async function resetUserPassword(id: number): Promise<string> {
  const { temporaryPassword } = await apiRequest<{ temporaryPassword: string }>(
    `/admin/users/${id}/reset-password`,
    { method: 'POST' },
  );
  return temporaryPassword;
}

export async function listBlueprintsAdmin(): Promise<Blueprint[]> {
  const { blueprints } = await apiRequest<{ blueprints: any[] }>('/admin/blueprints');
  return blueprints.map(mapBlueprint);
}

export type BlueprintInput = Omit<Blueprint, 'id' | 'isSample'>;

export async function createBlueprint(input: BlueprintInput): Promise<Blueprint> {
  const { blueprint } = await apiRequest<{ blueprint: any }>('/admin/blueprints', {
    method: 'POST',
    body: input,
  });
  return mapBlueprint(blueprint);
}

export async function updateBlueprint(id: number, patch: Partial<BlueprintInput>): Promise<Blueprint | undefined> {
  const { blueprint } = await apiRequest<{ blueprint: any }>(`/admin/blueprints/${id}`, {
    method: 'PATCH',
    body: patch,
  });
  return mapBlueprint(blueprint);
}

export async function togglePublishBlueprint(id: number): Promise<void> {
  await apiRequest(`/admin/blueprints/${id}/publish`, { method: 'POST' });
}

export async function deleteBlueprint(id: number): Promise<void> {
  await apiRequest(`/admin/blueprints/${id}`, { method: 'DELETE' });
}

// --- Certification proof reviews ---

export async function listPendingReviews(): Promise<PendingReview[]> {
  const { reviews } = await apiRequest<{ reviews: any[] }>('/admin/reviews');
  return reviews.map(mapPendingReview);
}

export async function approveReview(id: number): Promise<void> {
  await apiRequest(`/admin/reviews/${id}/approve`, { method: 'POST' });
}

export async function rejectReview(id: number, reason: string): Promise<void> {
  await apiRequest(`/admin/reviews/${id}/reject`, { method: 'POST', body: { reason } });
}
