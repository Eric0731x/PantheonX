import { Router } from 'express';
import * as ctrl from '../controllers/config.controller';
import { authMiddleware } from '../middlewares/auth';
import { roleGuard } from '../middlewares/roleGuard';

const router = Router();

router.use(authMiddleware);

router.get('/levels', ctrl.getLevels);
router.put('/levels/:code', roleGuard(['admin']), ctrl.updateLevel);
router.get('/stats', roleGuard(['operator']), ctrl.getStats);

export default router;
