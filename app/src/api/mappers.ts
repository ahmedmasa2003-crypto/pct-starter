// The real server returns raw MySQL column names (snake_case) for most
// resources — these turn that into the camelCase shape the screens already
// expect (see docs/DECISIONS.md for why mock/types.ts is camelCase).
import type {
  Blueprint,
  BlueprintCert,
  Certification,
  Domain,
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
