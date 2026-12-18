import express from 'express';
import {
  createOrder,
  getMyOrders,
  getAssignedDeliveries,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/delivery/assigned', protect, authorizeRoles('delivery', 'admin'), getAssignedDeliveries);
router.get('/', protect, authorizeRoles('admin', 'seller'), getAllOrders);
router.put('/:id/status', protect, updateOrderStatus);

export default router;