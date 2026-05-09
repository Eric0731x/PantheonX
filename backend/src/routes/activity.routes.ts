import { Router } from 'express';
import * as ctrl from '../controllers/activity.controller';
import { authMiddleware } from '../middlewares/auth';
import { roleGuard } from '../middlewares/roleGuard';
import { validate } from '../middlewares/validate';
import {
  createActivitySchema,
  updateActivitySchema,
  auditActivitySchema,
  submitRecordSchema,
  activityListQuerySchema,
} from '../validators/activity.validator';

const router = Router();

router.use(authMiddleware);

router.get('/', validate(activityListQuerySchema, 'query'), ctrl.list);
router.get('/:id', ctrl.getOne);

// mentor+ can create
router.post('/', roleGuard(['mentor']), validate(createActivitySchema), ctrl.create);
// mentor (own) or operator+ can update
router.put('/:id', validate(updateActivitySchema), ctrl.update);
// operator+ audit
router.post('/:id/audit', roleGuard(['operator']), validate(auditActivitySchema), ctrl.audit);
// any member can participate/submit
router.post('/:id/participate', ctrl.participate);
router.post('/:id/submit', validate(submitRecordSchema), ctrl.submit);

export default router;
