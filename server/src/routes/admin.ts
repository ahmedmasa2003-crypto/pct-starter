import { Router } from 'express';

import {
  activateUser,
  addRoadmapStep,
  createBlueprint,
  createCertification,
  createUser,
  deleteBlueprint,
  deleteCertification,
  deleteUser,
  getStats,
  listBlueprints,
  listUsers,
  removeRoadmapStep,
  reorderRoadmapStep,
  resetUserPassword,
  suspendUser,
  togglePublishBlueprint,
  updateBlueprint,
  updateCertification,
  updateUser,
} from '../controllers/admin.controller';
import { getStudentProgress } from '../controllers/progress.controller';
import { approveReview, listPendingReviews, rejectReview } from '../controllers/review.controller';
import { getRoadmaps } from '../controllers/roadmap.controller';
import { authenticate, requireRole } from '../middleware/auth';

export const adminRouter = Router();

adminRouter.use(authenticate, requireRole('admin'));

adminRouter.get('/stats', getStats);

adminRouter.post('/certifications', createCertification);
adminRouter.patch('/certifications/:id', updateCertification);
adminRouter.delete('/certifications/:id', deleteCertification);

adminRouter.get('/roadmaps', getRoadmaps);
adminRouter.post('/roadmaps/:id/steps', addRoadmapStep);
adminRouter.patch('/roadmaps/steps/:stepId', reorderRoadmapStep);
adminRouter.delete('/roadmaps/steps/:stepId', removeRoadmapStep);

adminRouter.get('/users', listUsers);
adminRouter.get('/users/:id/progress', getStudentProgress);
adminRouter.post('/users', createUser);
adminRouter.patch('/users/:id', updateUser);
adminRouter.post('/users/:id/suspend', suspendUser);
adminRouter.post('/users/:id/activate', activateUser);
adminRouter.post('/users/:id/reset-password', resetUserPassword);
adminRouter.delete('/users/:id', deleteUser);

adminRouter.get('/blueprints', listBlueprints);
adminRouter.post('/blueprints', createBlueprint);
adminRouter.patch('/blueprints/:id', updateBlueprint);
adminRouter.post('/blueprints/:id/publish', togglePublishBlueprint);
adminRouter.delete('/blueprints/:id', deleteBlueprint);

adminRouter.get('/reviews', listPendingReviews);
adminRouter.post('/reviews/:id/approve', approveReview);
adminRouter.post('/reviews/:id/reject', rejectReview);
