import { Router } from 'express';
import * as ctrl from '../controllers/member.controller';
import { authMiddleware } from '../middlewares/auth';
import { roleGuard } from '../middlewares/roleGuard';
import { validate } from '../middlewares/validate';
import {
  updateMeSchema,
  adjustScoreSchema,
  memberListQuerySchema,
  scoreDetailQuerySchema,
  updateStatusSchema,
} from '../validators/member.validator';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

router.get('/me', ctrl.getMe);
router.put('/me', validate(updateMeSchema), ctrl.updateMe);
router.get('/me/score-details', validate(scoreDetailQuerySchema, 'query'), ctrl.getScoreDetails);

// operator+
router.get('/', roleGuard(['operator']), validate(memberListQuerySchema, 'query'), ctrl.listMembers);
router.get('/:id', roleGuard(['operator']), ctrl.getMemberById);

// admin only
router.put('/:id/status', roleGuard(['admin']), validate(updateStatusSchema), ctrl.updateMemberStatus);
router.post('/:id/adjust', roleGuard(['admin']), validate(adjustScoreSchema), ctrl.adjustScore);

export default router;
