import { Router } from 'express';
import * as ctrl from '../controllers/record.controller';
import { authMiddleware } from '../middlewares/auth';
import { roleGuard } from '../middlewares/roleGuard';
import { validate } from '../middlewares/validate';
import { auditRecordSchema } from '../validators/order.validator';

const router = Router();

router.use(authMiddleware);

router.get('/me', ctrl.getMyRecords);
router.get('/pending', roleGuard(['operator']), ctrl.getPendingRecords);
router.post('/:id/audit', roleGuard(['operator']), validate(auditRecordSchema), ctrl.auditRecord);

export default router;
