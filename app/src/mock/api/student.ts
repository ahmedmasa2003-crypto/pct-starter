import { API_BASE_URL, ApiError, apiRequest } from '@/api/client';
import {
  mapBlueprint,
  mapBlueprintCert,
  mapCertificate,
  mapCertification,
  mapDomain,
  mapRoadmap,
  mapRoadmapStep,
  mapTopic,
  mapUserCert,
} from '@/api/mappers';

import type {
  Blueprint,
  BlueprintCert,
  Certificate,
  Certification,
  CertTopic,
  Difficulty,
  QuizQuestion,
  QuizResult,
  QuizReviewItem,
  Roadmap,
  RoadmapStep,
  UserCert,
} from '../types';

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

export interface TrackerDetail {
  cert: UserCert;
  topics: CertTopic[];
  // true: progress comes from the structured course (chapters and lessons).
  hasCourse: boolean;
}

function mapTrackerDetail(raw: { cert: any; topics: any[]; has_course?: boolean }): TrackerDetail {
  return { cert: mapUserCert(raw.cert), topics: raw.topics.map(mapTopic), hasCourse: raw.has_course ?? false };
}

// Only call this for a certification already in the tracker — the server
// answers 404 otherwise.
export async function getMyCertDetail(certificationId: number): Promise<TrackerDetail> {
  return mapTrackerDetail(await apiRequest<{ cert: any; topics: any[] }>(`/me/certs/${certificationId}`));
}

// Ticking/unticking a topic is the only way a student moves their status;
// the server decides the new status and sends it back.
export async function setTopicDone(certificationId: number, topicId: number, done: boolean): Promise<TrackerDetail> {
  return mapTrackerDetail(
    await apiRequest<{ cert: any; topics: any[] }>(`/me/certs/${certificationId}/topics/${topicId}`, {
      method: 'PUT',
      body: { done },
    }),
  );
}

// --- In-app quizzes ---

export interface TopicQuiz {
  topic: CertTopic;
  passPercent: number;
  questions: QuizQuestion[];
}

export async function getTopicQuiz(certificationId: number, topicId: number): Promise<TopicQuiz> {
  const raw = await apiRequest<{ topic: any; passPercent: number; questions: any[] }>(
    `/me/certs/${certificationId}/topics/${topicId}/quiz`,
  );
  return {
    topic: mapTopic(raw.topic),
    passPercent: raw.passPercent,
    questions: raw.questions.map((q) => ({
      id: q.id,
      questionEn: q.question_en,
      questionAr: q.question_ar,
      options: q.options,
    })),
  };
}

export interface QuizSubmission {
  result: QuizResult;
  review: QuizReviewItem[];
  detail: TrackerDetail;
}

// The server grades the answers; it also ticks the topic when passed.
export async function submitTopicQuiz(
  certificationId: number,
  topicId: number,
  answers: { questionId: number; choice: number | null }[],
): Promise<QuizSubmission> {
  const raw = await apiRequest<{ result: QuizResult; review: any[]; detail: { cert: any; topics: any[] } }>(
    `/me/certs/${certificationId}/topics/${topicId}/quiz`,
    { method: 'POST', body: { answers } },
  );
  return {
    result: raw.result,
    review: raw.review.map((r) => ({
      questionId: r.questionId,
      chosen: r.chosen,
      correctIndex: r.correctIndex,
      correct: r.correct,
      explanationEn: r.explanation_en ?? null,
      explanationAr: r.explanation_ar ?? null,
    })),
    detail: mapTrackerDetail(raw.detail),
  };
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
  pendingReview: number;
  recommended: Certification | null;
}

export async function getMyDashboard(_userId: number): Promise<DashboardSummary> {
  const raw = await apiRequest<{
    totalTracked: number;
    completed: number;
    inProgress: number;
    pendingReview: number;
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

// --- PCT certificates of completion ---

// The signed-in student's certificate (only after the course is approved).
export async function getMyCertificate(certificationId: number): Promise<Certificate> {
  const { certificate } = await apiRequest<{ certificate: any }>(`/me/certs/${certificationId}/certificate`);
  return mapCertificate(certificate);
}

// Public check of a verification code — anyone can use it, no login needed.
// Returns null when the code is not valid (no red error banner: the verify
// screen shows its own "not valid" message).
export async function verifyCertificate(code: string): Promise<Certificate | null> {
  try {
    const { certificate } = await apiRequest<{ certificate: any }>(
      `/verify/${encodeURIComponent(code.trim())}`,
      { auth: false, silent: true },
    );
    return mapCertificate(certificate);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

// The certificate image (SVG) — opens in the browser, where it can be saved
// or printed. Public by code, like a shareable badge link.
export function certificateImageUrl(code: string): string {
  return `${API_BASE_URL}/verify/${encodeURIComponent(code)}/certificate.svg`;
}

// The certificate as a PDF file (opens in the browser, where it can be saved).
export function certificatePdfUrl(code: string): string {
  return `${API_BASE_URL}/verify/${encodeURIComponent(code)}/certificate.pdf`;
}
