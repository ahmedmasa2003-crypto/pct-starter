// Every certification that has a structured course. The seed reads this list.
import { AZURE_AI_COURSE, COURSE_CERT_NAME } from './azure-ai-course';
import { CISCO_CCNA_COURSE } from './cisco-ccna-course';
import type { CourseDef } from './course-types';
import { GOOGLE_ADA_COURSE } from './google-ada-course';

export const COURSES: readonly CourseDef[] = [
  { certName: COURSE_CERT_NAME, chapters: AZURE_AI_COURSE },
  GOOGLE_ADA_COURSE,
  CISCO_CCNA_COURSE,
];
