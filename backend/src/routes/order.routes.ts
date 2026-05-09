import { Router } from 'express';
import * as ctrl from '../controllers/order.controller';
import { authMiddleware } from '../middlewares/auth';
import { roleGuard } from '../middlewares/roleGuard';
import { validate } from '../middlewares/validate';
import { exchangeSchema, shipOrderSchema, orderListQuerySchema } from '../validators/order.validator';

const router = Router();

router.use(authMiddleware);

router.post('/exchange', validate(exchangeSchema), ctrl.exchange);
router.get('/me', validate(orderListQuerySchema, 'query'), ctrl.getMyOrders);

// operator+
router.get('/', roleGuard(['operator']), validate(orderListQuerySchema, 'query'), ctrl.listAllOrders);
router.put('/:id/ship', roleGuard(['operator']), validate(shipOrderSchema), ctrl.ship);
router.put('/:id/deliver', roleGuard(['operator']), ctrl.deliver);

export default router;
