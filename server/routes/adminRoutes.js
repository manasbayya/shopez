import express from 'express';
import { getAllUsers, approveSeller, getAnalytics } from '../controllers/adminController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/users', protect, authorizeRoles('admin'), getAllUsers);
router.put('/users/:id/approve', protect, authorizeRoles('admin'), approveSeller);
router.get('/analytics', protect, authorizeRoles('admin'), getAnalytics);

export default router;