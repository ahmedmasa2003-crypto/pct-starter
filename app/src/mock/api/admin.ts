import { blueprints as initialBlueprints } from '../data/blueprints';
import { certifications as initialCertifications } from '../data/certifications';
import { roadmapSteps as initialRoadmapSteps, roadmaps } from '../data/roadmaps';
import { students as initialStudents } from '../data/students';
import type { Blueprint, Certification, RoadmapStep, StudentSummary } from '../types';
import { delay } from './delay';

// Admin edits mutate these in-memory copies, not the shared read-only mock
// data files — resets on reload, same trade-off as ../state.ts.
let certificationsStore: Certification[] = [...initialCertifications];
let roadmapStepsStore: RoadmapStep[] = [...initialRoadmapSteps];
let blueprintsStore: Blueprint[] = [...initialBlueprints];
let studentsStore: StudentSummary[] = [...initialStudents];
let nextId = 9000;

export async function getAdminStats() {
  await delay();
  return {
    totalUsers: studentsStore.length,
    totalCertifications: certificationsStore.length,
    totalTracked: studentsStore.reduce((sum, student) => sum + student.certsTracked, 0),
    publishedBlueprints: blueprintsStore.filter((bp) => bp.status === 'published').length,
  };
}

export async function listCertificationsAdmin(): Promise<Certification[]> {
  await delay();
  return certificationsStore;
}

export type CertificationInput = Omit<Certification, 'id'>;

export async function createCertification(input: CertificationInput): Promise<Certification> {
  await delay();
  const created: Certification = { ...input, id: nextId++ };
  certificationsStore = [...certificationsStore, created];
  return created;
}

export async function updateCertification(
  id: number,
  patch: Partial<CertificationInput>,
): Promise<Certification | undefined> {
  await delay();
  certificationsStore = certificationsStore.map((cert) => (cert.id === id ? { ...cert, ...patch } : cert));
  return certificationsStore.find((cert) => cert.id === id);
}

export async function deleteCertification(id: number): Promise<void> {
  await delay();
  certificationsStore = certificationsStore.filter((cert) => cert.id !== id);
}

export async function listRoadmapsAdmin() {
  await delay();
  return roadmaps.map((roadmap) => ({
    ...roadmap,
    steps: roadmapStepsStore
      .filter((step) => step.roadmapId === roadmap.id)
      .sort((a, b) => a.stepOrder - b.stepOrder),
  }));
}

export async function addRoadmapStep(
  roadmapId: number,
  certificationId: number,
  noteEn: string,
  noteAr: string,
): Promise<RoadmapStep> {
  await delay();
  const stepOrder = roadmapStepsStore.filter((step) => step.roadmapId === roadmapId).length + 1;
  const created: RoadmapStep = { id: nextId++, roadmapId, certificationId, stepOrder, noteEn, noteAr };
  roadmapStepsStore = [...roadmapStepsStore, created];
  return created;
}

export async function removeRoadmapStep(stepId: number): Promise<void> {
  await delay();
  roadmapStepsStore = roadmapStepsStore.filter((step) => step.id !== stepId);
}

export async function reorderRoadmapStep(stepId: number, direction: 'up' | 'down'): Promise<void> {
  await delay();
  const step = roadmapStepsStore.find((row) => row.id === stepId);
  if (!step) return;
  const siblings = roadmapStepsStore
    .filter((row) => row.roadmapId === step.roadmapId)
    .sort((a, b) => a.stepOrder - b.stepOrder);
  const index = siblings.findIndex((row) => row.id === stepId);
  const swapIndex = direction === 'up' ? index - 1 : index + 1;
  if (swapIndex < 0 || swapIndex >= siblings.length) return;

  const swapStep = siblings[swapIndex];
  roadmapStepsStore = roadmapStepsStore.map((row) => {
    if (row.id === step.id) return { ...row, stepOrder: swapStep.stepOrder };
    if (row.id === swapStep.id) return { ...row, stepOrder: step.stepOrder };
    return row;
  });
}

export async function listUsersAdmin(): Promise<StudentSummary[]> {
  await delay();
  return studentsStore;
}

export async function suspendUser(id: number): Promise<void> {
  await delay();
  studentsStore = studentsStore.map((s) => (s.id === id ? { ...s, status: 'suspended' } : s));
}

export async function activateUser(id: number): Promise<void> {
  await delay();
  studentsStore = studentsStore.map((s) => (s.id === id ? { ...s, status: 'active' } : s));
}

export async function deleteUser(id: number): Promise<void> {
  await delay();
  studentsStore = studentsStore.filter((s) => s.id !== id);
}

// Demo mode: pretends a temporary password was generated and sent, without a
// real mailer or password store behind it.
export async function resetUserPassword(_id: number): Promise<string> {
  await delay();
  return 'Temp1234!';
}

export async function listBlueprintsAdmin(): Promise<Blueprint[]> {
  await delay();
  return blueprintsStore;
}

export type BlueprintInput = Omit<Blueprint, 'id' | 'isSample'>;

export async function createBlueprint(input: BlueprintInput): Promise<Blueprint> {
  await delay();
  const created: Blueprint = { ...input, id: nextId++, isSample: false };
  blueprintsStore = [...blueprintsStore, created];
  return created;
}

export async function updateBlueprint(id: number, patch: Partial<BlueprintInput>): Promise<Blueprint | undefined> {
  await delay();
  blueprintsStore = blueprintsStore.map((bp) => (bp.id === id ? { ...bp, ...patch } : bp));
  return blueprintsStore.find((bp) => bp.id === id);
}

export async function togglePublishBlueprint(id: number): Promise<void> {
  await delay();
  blueprintsStore = blueprintsStore.map((bp) =>
    bp.id === id ? { ...bp, status: bp.status === 'published' ? 'draft' : 'published' } : bp,
  );
}

export async function deleteBlueprint(id: number): Promise<void> {
  await delay();
  blueprintsStore = blueprintsStore.filter((bp) => bp.id !== id);
}
