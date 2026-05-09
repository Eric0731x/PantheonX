import { Router } from 'express';
import * as ctrl from '../controllers/benefit.controller';
import { authMiddleware } from '../middlewares/auth';
import { roleGuard } from '../middlewares/roleGuard';
import { validate } from '../middlewares/validate';
import {
  createBenefitSchema,
  updateBenefitSchema,
  updateBenefitStatusSchema,
} from '../validators/benefit.validator';

const router = Router();

router.use(authMiddleware);

// Public reads (authenticated)
router.get('/exchange', ctrl.listExchange);
router.get('/level/:code', ctrl.listByLevel);
router.get('/:id', ctrl.getOne);

// operator+ writes
router.post('/', roleGuard(['operator']), validate(createBenefitSchema), ctrl.create);
router.put('/:id', roleGuard(['operator']), validate(updateBenefitSchema), ctrl.update);
router.put('/:id/status', roleGuard(['operator']), validate(updateBenefitStatusSchema), ctrl.updateStatus);

export default router;
