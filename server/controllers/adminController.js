import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

// GET /api/admin/users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/admin/users/:id/approve (Toggle seller approval)
export const approveSeller = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.isApproved = !user.isApproved;
    await user.save();
    res.json({ message: 'Seller status updated', isApproved: user.isApproved });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/analytics (Dashboard stats + Recharts data)
export const getAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const orders = await Order.find();
    const products = await Product.find();

    const totalRevenue = orders.reduce((sum, ord) => sum + ord.totalAmount, 0);
    const lowStockProducts = products.filter((p) => p.stock <= p.reorderPoint);

    // Group stock & count by category for Recharts
    const categoryMap = {};
    products.forEach((p) => {
      if (!categoryMap[p.category]) {
        categoryMap[p.category] = { category: p.category, products: 0, stock: 0 };
      }
      categoryMap[p.category].products += 1;
      categoryMap[p.category].stock += p.stock;
    });

    res.json({
      totalUsers,
      totalProducts,
      totalOrders: orders.length,
      totalRevenue,
      lowStockCount: lowStockProducts.length,
      lowStockProducts,
      categoryChartData: Object.values(categoryMap),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};