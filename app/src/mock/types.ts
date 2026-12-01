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

// The student never picks a status. The server works it out:
// planned (no topics ticked) -> in_progress (some ticked) -> pending_review
// (all ticked + proof sent) -> completed (admin approved the proof).
export type TrackerStatus = 'planned' | 'in_progress' | 'pending_review' | 'completed';

export interface UserCert {
  id: number;
  userId: number;
  certificationId: number;
  status: TrackerStatus;
  startedAt: string | null;
  completedAt: string | null;
  notes: string | null;
  topicsDone: number;
  topicsTotal: number;
  credentialId: string | null;
  credentialUrl: string | null;
  submittedAt: string | null;
  // Set when an admin rejected the proof — tells the student what to fix.
  reviewNote: string | null;
  // Set when the course is approved; printed on the PCT certificate.
  verificationCode: string | null;
}

// A PCT certificate of completion (public data only — what is printed on it).
export interface Certificate {
  studentName: string;
  certificationName: string;
  provider: string;
  completedAt: string | null;
  verificationCode: string;
}

export interface CertTopic {
  id: number;
  order: number;
  titleEn: string;
  titleAr: string;
  done: boolean;
  // In-app study (only some certifications have it). A topic with a quiz is
  // ticked by passing the quiz, not by tapping it.
  summaryEn: string | null;
  summaryAr: string | null;
  learnUrl: string | null;
  timeLimitMinutes: number | null;
  hasQuiz: boolean;
  questionCount: number;
  bestPercent: number | null;
  quizPassed: boolean;
  // Quizzes unlock in order: locked until every earlier quiz is passed.
  // lockedByTopicId = the quiz to pass first. (The lesson stays readable.)
  quizLocked: boolean;
  lockedByTopicId: number | null;
}

export interface QuizOption {
  en: string;
  ar: string;
}

// What the app receives before answering — no correct answers included.
export interface QuizQuestion {
  id: number;
  questionEn: string;
  questionAr: string;
  options: QuizOption[];
}

export interface QuizReviewItem {
  questionId: number;
  chosen: number | null;
  correctIndex: number;
  correct: boolean;
  explanationEn: string | null;
  explanationAr: string | null;
}

export interface QuizResult {
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  passPercent: number;
}

// A row in the Reviews list: one student finished every topic of one
// certification, and it was sent for review automatically.
export interface PendingReview {
  id: number;
  userId: number;
  certificationId: number;
  certificationName: string;
  provider: string;
  studentName: string;
  studentEmail: string;
  topicsDone: number;
  topicsTotal: number;
  // Average of the student's best quiz scores (null: the course has no quizzes).
  avgQuizPercent: number | null;
  // Only on old reviews from before they became automatic.
  credentialId: string | null;
  credentialUrl: string | null;
  submittedAt: string;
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
  // Only filled in the admin user list (it lists every role).
  role?: UserRole;
}

// One student's full progress, read-only (admin + client "Student progress").
export interface ProgressTopic {
  id: number;
  order: number;
  titleEn: string;
  titleAr: string;
  done: boolean;
  hasQuiz: boolean;
  bestPercent: number | null;
}

export interface ProgressCert extends UserCert {
  certificationName: string;
  provider: string;
  topics: ProgressTopic[];
}

export interface StudentProgress {
  student: { id: number; fullName: string; email: string; status: UserStatus };
  certs: ProgressCert[];
}
