import type { StudentSummary } from '../types';

// Pre-aggregated fake rows for the admin "User management" table and the
// client "Student progress" table, all linked to the one demo institution.
export const students: StudentSummary[] = [
  { id: 101, fullName: 'Ahmed Al-Qahtani', email: 'ahmed.q@demo-uni.test', registeredAt: '2025-09-01', primaryDomainId: 1, certsTracked: 4, completedCount: 2, inProgressCount: 1, completionPercent: 50, status: 'active' },
  { id: 102, fullName: 'Fatimah Al-Zahrani', email: 'fatimah.z@demo-uni.test', registeredAt: '2025-09-03', primaryDomainId: 2, certsTracked: 3, completedCount: 3, inProgressCount: 0, completionPercent: 100, status: 'active' },
  { id: 103, fullName: 'Khalid Al-Otaibi', email: 'khalid.o@demo-uni.test', registeredAt: '2025-09-05', primaryDomainId: 3, certsTracked: 5, completedCount: 1, inProgressCount: 2, completionPercent: 20, status: 'active' },
  { id: 104, fullName: 'Reem Al-Shehri', email: 'reem.s@demo-uni.test', registeredAt: '2025-09-10', primaryDomainId: 4, certsTracked: 2, completedCount: 0, inProgressCount: 1, completionPercent: 0, status: 'active' },
  { id: 105, fullName: 'Turki Al-Ghamdi', email: 'turki.g@demo-uni.test', registeredAt: '2025-09-12', primaryDomainId: 5, certsTracked: 4, completedCount: 2, inProgressCount: 2, completionPercent: 50, status: 'active' },
  { id: 106, fullName: 'Hessa Al-Dosari', email: 'hessa.d@demo-uni.test', registeredAt: '2025-09-14', primaryDomainId: 1, certsTracked: 3, completedCount: 1, inProgressCount: 1, completionPercent: 33, status: 'active' },
  { id: 107, fullName: 'Faisal Al-Harbi', email: 'faisal.h@demo-uni.test', registeredAt: '2025-09-16', primaryDomainId: 2, certsTracked: 2, completedCount: 0, inProgressCount: 0, completionPercent: 0, status: 'suspended' },
  { id: 108, fullName: 'Amal Al-Malki', email: 'amal.m@demo-uni.test', registeredAt: '2025-09-18', primaryDomainId: 3, certsTracked: 5, completedCount: 4, inProgressCount: 1, completionPercent: 80, status: 'active' },
  { id: 109, fullName: 'Saad Al-Subaie', email: 'saad.s@demo-uni.test', registeredAt: '2025-09-20', primaryDomainId: 4, certsTracked: 3, completedCount: 2, inProgressCount: 0, completionPercent: 67, status: 'active' },
  { id: 110, fullName: 'Nawal Al-Rashidi', email: 'nawal.r@demo-uni.test', registeredAt: '2025-09-22', primaryDomainId: 5, certsTracked: 2, completedCount: 1, inProgressCount: 1, completionPercent: 50, status: 'active' },
  { id: 111, fullName: 'Bandar Al-Mutairi', email: 'bandar.m@demo-uni.test', registeredAt: '2025-09-24', primaryDomainId: 1, certsTracked: 1, completedCount: 0, inProgressCount: 1, completionPercent: 0, status: 'active' },
  { id: 112, fullName: 'Lama Al-Anazi', email: 'lama.a@demo-uni.test', registeredAt: '2025-09-25', primaryDomainId: 2, certsTracked: 4, completedCount: 3, inProgressCount: 1, completionPercent: 75, status: 'active' },
];
