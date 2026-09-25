import type { Blueprint, BlueprintCert } from '../types';

// These are clearly fictional sample profiles (isSample: true, shown with a
// "Sample profile" badge in the UI) — per PROJECT_SPEC.md section 6, not
// invented histories of real people. Admins can replace them with real,
// permissioned profiles later.
export const blueprints: Blueprint[] = [
  {
    id: 1,
    fullName: 'Layla Al-Fahad',
    currentRole: 'Cloud Security Engineer',
    employer: 'TechNova Systems',
    bio: 'Layla started in general IT support and moved into cloud security by stacking certifications one domain at a time.',
    photoUrl: null,
    status: 'published',
    isSample: true,
  },
  {
    id: 2,
    fullName: 'Omar Al-Rashid',
    currentRole: 'Backend Software Engineer',
    employer: 'BrightPath Software',
    bio: 'Omar taught himself to code, then used professional certificates to prove his skills to employers.',
    photoUrl: null,
    status: 'published',
    isSample: true,
  },
  {
    id: 3,
    fullName: 'Sara Al-Mutairi',
    currentRole: 'Data Analyst',
    employer: 'Insight Analytics Co.',
    bio: 'Sara moved from a business degree into data analytics through a structured certification path.',
    photoUrl: null,
    status: 'published',
    isSample: true,
  },
  {
    id: 4,
    fullName: 'Yousef Al-Harbi',
    currentRole: 'Network Engineer',
    employer: 'GulfLink Networks',
    bio: 'Yousef built his networking career step by step, from entry-level support to enterprise design.',
    photoUrl: null,
    status: 'published',
    isSample: true,
  },
  {
    id: 5,
    fullName: 'Noura Al-Dosari',
    currentRole: 'SOC Analyst',
    employer: 'SecureGrid Solutions',
    bio: 'Noura pursued cybersecurity certifications during university and landed a SOC analyst role before graduating.',
    photoUrl: null,
    status: 'published',
    isSample: true,
  },
];

export const blueprintCerts: BlueprintCert[] = [
  { id: 1, blueprintId: 1, certificationId: 1, achievedDate: '2022-03-01' },
  { id: 2, blueprintId: 1, certificationId: 7, achievedDate: '2022-11-15' },
  { id: 3, blueprintId: 1, certificationId: 5, achievedDate: '2023-08-01' },

  { id: 4, blueprintId: 2, certificationId: 12, achievedDate: '2021-05-01' },
  { id: 5, blueprintId: 2, certificationId: 13, achievedDate: '2022-01-10' },
  { id: 6, blueprintId: 2, certificationId: 14, achievedDate: '2023-02-20' },

  { id: 7, blueprintId: 3, certificationId: 16, achievedDate: '2021-09-01' },
  { id: 8, blueprintId: 3, certificationId: 17, achievedDate: '2022-02-15' },
  { id: 9, blueprintId: 3, certificationId: 18, achievedDate: '2023-06-01' },

  { id: 10, blueprintId: 4, certificationId: 21, achievedDate: '2020-04-01' },
  { id: 11, blueprintId: 4, certificationId: 22, achievedDate: '2020-10-01' },
  { id: 12, blueprintId: 4, certificationId: 23, achievedDate: '2021-09-01' },
  { id: 13, blueprintId: 4, certificationId: 24, achievedDate: '2023-03-01' },

  { id: 14, blueprintId: 5, certificationId: 6, achievedDate: '2022-05-01' },
  { id: 15, blueprintId: 5, certificationId: 8, achievedDate: '2022-09-01' },
  { id: 16, blueprintId: 5, certificationId: 9, achievedDate: '2023-12-01' },
];
