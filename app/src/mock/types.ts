// Field names here mirror what the real API will return in JSON (camelCase,
// the same shape server/src/controllers/auth.controller.ts already produces
// for users) rather than the raw snake_case MySQL columns from
// docs/PROJECT_SPEC.md. That way a screen calling a mock function today can
// call a real `fetch()` against the server tomorrow with the same shape and
// zero changes to the screen itself. See docs/DECISIONS.md.

export type UserRole = 'student' | 'admin' | 'client';
export type UserStatus = 'active' | 'suspended';
export type AppLanguageCode = 'en' | 'ar';

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  bio: string | null;
  language: AppLanguageCode;
  institutionId: number | null;
  status: UserStatus;
}

export interface Institution {
  id: number;
  name: string;
  type: 'university' | 'college' | 'company';
  joinCode: string;
}

export interface Domain {
  id: number;
  slug: string;
  nameEn: string;
  nameAr: string;
  icon: string;
}

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface Certification {
  id: number;
  name: string;
  provider: string;
  domainId: number;
  difficulty: Difficulty;
  studyWeeks: number;
  examUrl: string;
  descriptionEn: string;
  descriptionAr: string;
}

export type TrackerStatus = 'planned' | 'in_progress' | 'completed';

export interface UserCert {
  id: number;
  userId: number;
  certificationId: number;
  status: TrackerStatus;
  startedAt: string | null;
  completedAt: string | null;
  notes: string | null;
}

export interface Roadmap {
  id: number;
  domainId: number;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
}

export interface RoadmapStep {
  id: number;
  roadmapId: number;
  certificationId: number;
  stepOrder: number;
  noteEn: string;
  noteAr: string;
}

export interface Blueprint {
  id: number;
  fullName: string;
  currentRole: string;
  employer: string;
  bio: string;
  photoUrl: string | null;
  status: 'draft' | 'published';
  isSample: boolean;
}

export interface BlueprintCert {
  id: number;
  blueprintId: number;
  certificationId: number;
  achievedDate: string;
}

// A pre-aggregated row for admin/client tables — shaped like what a real
// `GET /admin/users` or `GET /client/students` endpoint would return, so the
// screens never need to compute these aggregates themselves.
export interface StudentSummary {
  id: number;
  fullName: string;
  email: string;
  registeredAt: string;
  primaryDomainId: number;
  certsTracked: number;
  completedCount: number;
  inProgressCount: number;
  completionPercent: number;
  status: UserStatus;
}
