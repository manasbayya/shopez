import express from 'express';
import {
  getProducts,
  getProductById,
  getSellerProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleWishlist,
} from '../controllers/productController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/seller/my-products', protect, authorizeRoles('seller', 'admin'), getSellerProducts);
router.get('/:id', getProductById);
router.post('/', protect, authorizeRoles('seller', 'admin'), createProduct);
router.put('/:id', protect, authorizeRoles('seller', 'admin'), updateProduct);
router.delete('/:id', protect, authorizeRoles('seller', 'admin'), deleteProduct);
router.post('/:id/wishlist', protect, toggleWishlist);

export default router;