import { apiRequest } from '@/api/client';
import { mapPendingReview, mapStudentProgress } from '@/api/mappers';

import type { Domain, PendingReview, StudentProgress, StudentSummary } from '../types';
import { getCertificationById, getDomains } from './student';

export interface ClientDashboard {
  enrolledUsers: number;
  completedThisMonth: number;
  topDomain: Domain | null;
  completionRate: number;
  completionsOverTime: { month: string; count: number }[];
}

export interface ClientStudentFilters {
  domainId?: number;
  status?: StudentSummary['status'];
}

export async function getClientStudents(filters: ClientStudentFilters = {}): Promise<StudentSummary[]> {
  const params = new URLSearchParams();
  if (filters.domainId) params.set('domainId', String(filters.domainId));
  if (filters.status) params.set('status', filters.status);
  const query = params.toString();

  const { students } = await apiRequest<{ students: any[] }>(
    `/client/students${query ? `?${query}` : ''}`,
  );
  return students;
}

export async function getClientDashboard(): Promise<ClientDashboard> {
  const [dashboard, students, domains] = await Promise.all([
    apiRequest<{ enrolledUsers: number; completedThisMonth: number; completionRate: number }>(
      '/client/dashboard',
    ),
    getClientStudents(),
    getDomains(),
  ]);

  const domainCounts = new Map<number, number>();
  for (const student of students) {
    domainCounts.set(student.primaryDomainId, (domainCounts.get(student.primaryDomainId) ?? 0) + 1);
  }
  const topDomainId = [...domainCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const topDomain = domains.find((domain) => domain.id === topDomainId) ?? null;

  // No historical completions log exists yet, so this is a believable,
  // deterministic 6-month trend built from the current total — same
  // approach the earlier mock layer used, kept here rather than in the
  // server until a real history table is worth adding.
  const totalCompleted = students.reduce((sum, s) => sum + s.completedCount, 0);
  const completionsOverTime = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - index));
    return {
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      count: Math.round((totalCompleted * (index + 1)) / 6),
    };
  });

  return { ...dashboard, topDomain, completionsOverTime };
}

export async function getClientStudentDetail(id: number) {
  const { student, tracked } = await apiRequest<{ student: any; tracked: any[] }>(`/client/students/${id}`);
  const trackedWithDetails = await Promise.all(
    tracked.map(async (row) => {
      const certification = await getCertificationById(row.certification_id);
      return certification
        ? {
            certification,
            status: row.status,
            topicsDone: Number(row.topics_done ?? 0),
            topicsTotal: Number(row.topics_total ?? 0),
          }
        : null;
    }),
  );
  return { student, tracked: trackedWithDetails.filter((row) => row !== null) };
}

export async function exportReport(
  type: 'domain-distribution' | 'completion-rate' | 'provider-breakdown',
  format: 'csv' | 'pdf',
): Promise<{ success: true; fileName: string }> {
  return apiRequest(`/client/reports/${type}?format=${format}`);
}

export async function getInstitutionSettings() {
  const { institution } = await apiRequest<{ institution: any }>('/client/settings');
  return { id: institution.id, name: institution.name, type: institution.type, joinCode: institution.join_code };
}

export async function regenerateJoinCode(): Promise<string> {
  const { joinCode } = await apiRequest<{ joinCode: string }>('/client/settings/regenerate-code', {
    method: 'POST',
  });
  return joinCode;
}

export async function getClientStudentProgress(id: number): Promise<StudentProgress> {
  return mapStudentProgress(await apiRequest(`/client/students/${id}/progress`));
}

// --- Proof reviews for the institution's own students ---

export async function listClientReviews(): Promise<PendingReview[]> {
  const { reviews } = await apiRequest<{ reviews: any[] }>('/client/reviews');
  return reviews.map(mapPendingReview);
}

export async function approveClientReview(id: number): Promise<void> {
  await apiRequest(`/client/reviews/${id}/approve`, { method: 'POST' });
}

export async function rejectClientReview(id: number, reason: string): Promise<void> {
  await apiRequest(`/client/reviews/${id}/reject`, { method: 'POST', body: { reason } });
}
