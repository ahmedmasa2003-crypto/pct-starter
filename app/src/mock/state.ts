import type { Certification, UserCert } from './types';

// In-memory demo state. Resets on a full page reload — that's an accepted
// trade-off for a demo (see docs/DECISIONS.md); a real backend would persist
// this in the database instead.
let nextUserCertId = 1000;
export const userCertsByUserId = new Map<number, UserCert[]>();
export const savedRoadmapIdsByUserId = new Map<number, Set<number>>();

export function getUserCerts(userId: number): UserCert[] {
  return userCertsByUserId.get(userId) ?? [];
}

export function addUserCert(userId: number, certification: Certification): UserCert {
  const existing = getUserCerts(userId).find((row) => row.certificationId === certification.id);
  if (existing) {
    return existing;
  }
  const record: UserCert = {
    id: nextUserCertId++,
    userId,
    certificationId: certification.id,
    status: 'planned',
    startedAt: null,
    completedAt: null,
    notes: null,
  };
  userCertsByUserId.set(userId, [...getUserCerts(userId), record]);
  return record;
}

export function updateUserCertStatus(
  userId: number,
  certificationId: number,
  status: UserCert['status'],
): UserCert | undefined {
  const today = new Date().toISOString().slice(0, 10);
  const rows = getUserCerts(userId).map((row) => {
    if (row.certificationId !== certificationId) {
      return row;
    }
    return {
      ...row,
      status,
      startedAt: row.startedAt ?? (status !== 'planned' ? today : null),
      completedAt: status === 'completed' ? today : null,
    };
  });
  userCertsByUserId.set(userId, rows);
  return rows.find((row) => row.certificationId === certificationId);
}

export function removeUserCert(userId: number, certificationId: number): void {
  userCertsByUserId.set(
    userId,
    getUserCerts(userId).filter((row) => row.certificationId !== certificationId),
  );
}

export function getSavedRoadmapIds(userId: number): number[] {
  return [...(savedRoadmapIdsByUserId.get(userId) ?? new Set<number>())];
}

export function saveRoadmapForUser(userId: number, roadmapId: number): void {
  const set = savedRoadmapIdsByUserId.get(userId) ?? new Set<number>();
  set.add(roadmapId);
  savedRoadmapIdsByUserId.set(userId, set);
}

export function unsaveRoadmapForUser(userId: number, roadmapId: number): void {
  savedRoadmapIdsByUserId.get(userId)?.delete(roadmapId);
}
