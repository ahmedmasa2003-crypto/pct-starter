// The real server returns raw MySQL column names (snake_case) for most
// resources — these turn that into the camelCase shape the screens already
// expect (see docs/DECISIONS.md for why mock/types.ts is camelCase).
import type {
  Blueprint,
  BlueprintCert,
  Certificate,
  Certification,
  CertTopic,
  Domain,
  PendingReview,
  StudentProgress,
  Roadmap,
  RoadmapStep,
  UserCert,
} from '../mock/types';

export function mapDomain(raw: any): Domain {
  return { id: raw.id, slug: raw.slug, nameEn: raw.name_en, nameAr: raw.name_ar, icon: raw.icon ?? '' };
}

export function mapCertification(raw: any): Certification {
  return {
    id: raw.id,
    name: raw.name,
    provider: raw.provider,
    domainId: raw.domain_id,
    difficulty: raw.difficulty,
    studyWeeks: raw.study_weeks,
    examUrl: raw.exam_url,
    descriptionEn: raw.description_en ?? '',
    descriptionAr: raw.description_ar ?? '',
  };
}

export function mapUserCert(raw: any): UserCert {
  return {
    id: raw.id,
    userId: raw.user_id,
    certificationId: raw.certification_id,
    status: raw.status,
    startedAt: raw.started_at,
    completedAt: raw.completed_at,
    notes: raw.notes,
    // MySQL COUNT() can arrive as a string, so force a number.
    topicsDone: Number(raw.topics_done ?? 0),
    topicsTotal: Number(raw.topics_total ?? 0),
    credentialId: raw.credential_id ?? null,
    credentialUrl: raw.credential_url ?? null,
    submittedAt: raw.submitted_at ?? null,
    reviewNote: raw.review_note ?? null,
    verificationCode: raw.verification_code ?? null,
  };
}

export function mapCertificate(raw: any): Certificate {
  return {
    studentName: raw.student_name,
    certificationName: raw.certification_name,
    provider: raw.provider,
    completedAt: raw.completed_at ?? null,
    verificationCode: raw.verification_code,
  };
}

export function mapTopic(raw: any): CertTopic {
  return {
    id: raw.id,
    order: raw.topic_order,
    titleEn: raw.title_en,
    titleAr: raw.title_ar,
    done: Boolean(raw.done),
    summaryEn: raw.summary_en ?? null,
    summaryAr: raw.summary_ar ?? null,
    learnUrl: raw.learn_url ?? null,
    timeLimitMinutes: raw.time_limit_minutes ?? null,
    hasQuiz: Boolean(raw.has_quiz),
    questionCount: Number(raw.question_count ?? 0),
    bestPercent: raw.best_percent ?? null,
    quizPassed: Boolean(raw.quiz_passed),
    quizLocked: Boolean(raw.quiz_locked),
    lockedByTopicId: raw.locked_by_topic_id ?? null,
  };
}

export function mapStudentProgress(raw: any): StudentProgress {
  return {
    student: {
      id: raw.student.id,
      fullName: raw.student.full_name,
      email: raw.student.email,
      status: raw.student.status,
    },
    certs: raw.certs.map((cert: any) => ({
      ...mapUserCert(cert),
      certificationName: cert.certification_name,
      provider: cert.provider,
      topics: cert.topics.map((topic: any) => ({
        id: topic.id,
        order: topic.topic_order,
        titleEn: topic.title_en,
        titleAr: topic.title_ar,
        done: Boolean(topic.done),
        hasQuiz: Boolean(topic.has_quiz),
        bestPercent: topic.best_percent ?? null,
      })),
    })),
  };
}

export function mapPendingReview(raw: any): PendingReview {
  return {
    id: raw.id,
    userId: raw.user_id,
    certificationId: raw.certification_id,
    certificationName: raw.certification_name,
    provider: raw.provider,
    studentName: raw.student_name,
    studentEmail: raw.student_email,
    topicsDone: Number(raw.topics_done ?? 0),
    topicsTotal: Number(raw.topics_total ?? 0),
    avgQuizPercent: raw.avg_quiz_percent ?? null,
    credentialId: raw.credential_id ?? null,
    credentialUrl: raw.credential_url ?? null,
    submittedAt: raw.submitted_at,
  };
}

export function mapRoadmap(raw: any): Roadmap {
  return {
    id: raw.id,
    domainId: raw.domain_id,
    titleEn: raw.title_en,
    titleAr: raw.title_ar,
    descriptionEn: raw.description_en ?? '',
    descriptionAr: raw.description_ar ?? '',
  };
}

export function mapRoadmapStep(raw: any): RoadmapStep {
  return {
    id: raw.id,
    roadmapId: raw.roadmap_id,
    certificationId: raw.certification_id,
    stepOrder: raw.step_order,
    noteEn: raw.note_en ?? '',
    noteAr: raw.note_ar ?? '',
  };
}

export function mapBlueprint(raw: any): Blueprint {
  return {
    id: raw.id,
    fullName: raw.full_name,
    currentRole: raw.current_role,
    employer: raw.employer,
    bio: raw.bio ?? '',
    photoUrl: raw.photo_url ?? null,
    status: raw.status,
    isSample: Boolean(raw.is_sample),
  };
}

export function mapBlueprintCert(raw: any): BlueprintCert {
  return {
    id: raw.id,
    blueprintId: raw.blueprint_id,
    certificationId: raw.certification_id,
    achievedDate: raw.achieved_date,
  };
}
