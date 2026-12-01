import { Router } from 'express';

import {
  exportReport,
  getDashboard,
  getSettings,
  getStudentDetail,
  getStudents,
  regenerateJoinCode,
} from '../controllers/client.controller';
import { getStudentProgress } from '../controllers/progress.controller';
import { approveReview, listPendingReviews, rejectReview } from '../controllers/review.controller';
import { authenticate, requireRole } from '../middleware/auth';

export const clientRouter = Router();

clientRouter.use(authenticate, requireRole('client'));

clientRouter.get('/dashboard', getDashboard);
clientRouter.get('/students', getStudents);
clientRouter.get('/students/:id', getStudentDetail);
clientRouter.get('/students/:id/progress', getStudentProgress);
clientRouter.get('/reports/:type', exportReport);
clientRouter.get('/settings', getSettings);
clientRouter.post('/settings/regenerate-code', regenerateJoinCode);

// An institution approves or rejects its own students' certificates
// (an admin can still review everyone at /admin/reviews).
clientRouter.get('/reviews', listPendingReviews);
clientRouter.post('/reviews/:id/approve', approveReview);
clientRouter.post('/reviews/:id/reject', rejectReview);
