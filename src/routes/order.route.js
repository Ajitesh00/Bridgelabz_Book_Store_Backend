import express from 'express';
import { placeOrder } from '../controllers/order.controller.js';
import { getAllOrders } from '../controllers/order.controller.js';
import { userAuth } from '../middlewares/auth.middleware.js';

const router = express.Router();
router.post('/', userAuth, placeOrder);
router.get('/', userAuth, getAllOrders);

export default router;