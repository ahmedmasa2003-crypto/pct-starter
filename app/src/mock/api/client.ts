import { certifications } from '../data/certifications';
import { domains } from '../data/domains';
import { institutions as initialInstitutions } from '../data/institutions';
import { students } from '../data/students';
import type { Domain, StudentSummary } from '../types';
import { delay } from './delay';

let institutionsStore = [...initialInstitutions];

export interface ClientDashboard {
  enrolledUsers: number;
  completedThisMonth: number;
  topDomain: Domain | null;
  completionRate: number;
  completionsOverTime: { month: string; count: number }[];
}

export async function getClientDashboard(): Promise<ClientDashboard> {
  await delay();
  const enrolledUsers = students.length;
  const totalCompleted = students.reduce((sum, s) => sum + s.completedCount, 0);
  const avgCompletionRate = Math.round(
    students.reduce((sum, s) => sum + s.completionPercent, 0) / (students.length || 1),
  );

  const domainCounts = new Map<number, number>();
  for (const student of students) {
    domainCounts.set(student.primaryDomainId, (domainCounts.get(student.primaryDomainId) ?? 0) + 1);
  }
  const topDomainId = [...domainCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const topDomain = domains.find((domain) => domain.id === topDomainId) ?? null;

  // A believable, deterministic 6-month trend built from the current total
  // rather than a real historical log (there isn't one yet in demo mode).
  const completionsOverTime = Array.from({ length: 6 }, (_, index) => {
    const monthsAgo = 5 - index;
    const date = new Date();
    date.setMonth(date.getMonth() - monthsAgo);
    const share = (index + 1) / 6;
    return {
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      count: Math.round(totalCompleted * share),
    };
  });

  return {
    enrolledUsers,
    completedThisMonth: Math.max(1, Math.round(totalCompleted / 6)),
    topDomain,
    completionRate: avgCompletionRate,
    completionsOverTime,
  };
}

export interface ClientStudentFilters {
  domainId?: number;
  status?: StudentSummary['status'];
}

export async function getClientStudents(filters: ClientStudentFilters = {}): Promise<StudentSummary[]> {
  await delay();
  return students.filter((student) => {
    if (filters.domainId && student.primaryDomainId !== filters.domainId) return false;
    if (filters.status && student.status !== filters.status) return false;
    return true;
  });
}

export async function getClientStudentDetail(id: number) {
  await delay();
  const student = students.find((row) => row.id === id);
  if (!student) return undefined;

  // A read-only, illustrative tracker for this student — built from the
  // domain's certifications rather than a real per-student join table.
  const domainCerts = certifications.filter((cert) => cert.domainId === student.primaryDomainId);
  const tracked = domainCerts.slice(0, student.certsTracked).map((cert, index) => ({
    certification: cert,
    status:
      index < student.completedCount
        ? ('completed' as const)
        : index < student.completedCount + student.inProgressCount
          ? ('in_progress' as const)
          : ('planned' as const),
  }));

  return { student, tracked };
}

export async function exportReport(
  type: 'domain-distribution' | 'completion-rate' | 'provider-breakdown',
  format: 'csv' | 'pdf',
): Promise<{ success: true; fileName: string }> {
  await delay(400);
  // Demo mode simulates the export instead of generating a real file — the
  // real version runs on the server (PROJECT_SPEC.md section 3.3).
  return { success: true, fileName: `${type}.${format}` };
}

export async function getInstitutionSettings() {
  await delay();
  return institutionsStore[0];
}

export async function regenerateJoinCode(): Promise<string> {
  await delay();
  const newCode = `DEMO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  institutionsStore = institutionsStore.map((institution, index) =>
    index === 0 ? { ...institution, joinCode: newCode } : institution,
  );
  return newCode;
}
