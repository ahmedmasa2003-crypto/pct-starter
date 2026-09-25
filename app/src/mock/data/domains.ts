import type { Domain } from '../types';

export const domains: Domain[] = [
  { id: 1, slug: 'cloud-computing', nameEn: 'Cloud Computing', nameAr: 'الحوسبة السحابية', icon: 'cloud' },
  { id: 2, slug: 'cybersecurity', nameEn: 'Cybersecurity', nameAr: 'الأمن السيبراني', icon: 'shield' },
  {
    id: 3,
    slug: 'software-engineering',
    nameEn: 'Software Engineering',
    nameAr: 'هندسة البرمجيات',
    icon: 'code',
  },
  { id: 4, slug: 'data-science', nameEn: 'Data Science', nameAr: 'علم البيانات', icon: 'chart-bar' },
  { id: 5, slug: 'networking', nameEn: 'Networking', nameAr: 'الشبكات', icon: 'network' },
];
