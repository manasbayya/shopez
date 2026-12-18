import { useEffect, useState } from 'react';
import { AlertTriangle, Plus, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import API from '../api/axios';
import { useShop } from '../context/ShopContext';

const CATEGORIES = ['Electronics', 'Fashion', 'Home & Kitchen', 'Books', 'Groceries'];

export default function SellerDashboard() {
  const { user } = useShop();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: 'Electronics',
    price: '',
    stock: '',
    reorderPoint: 5,
    image: '',
  });

  const loadData = async () => {
    try {
      const [prodRes, ordRes] = await Promise.all([
        API.get('/products/seller/my-products'),
        API.get('/orders'),
      ]);
      setProducts(prodRes.data);
      setOrders(ordRes.data);
    } catch (err) {
      toast.error('Failed to load seller data');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await API.post('/products', form);
      toast.success('Product added to catalog!');
      setForm({
        name: '',
        description: '',
        category: 'Electronics',
        price: '',
        stock: '',
        reorderPoint: 5,
        image: '',
      });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add product');
    }
  };

  const handleQuickStock = async (id, newStock) => {
    if (newStock < 0) return;
    try {
      await API.put(`/products/${id}`, { stock: newStock });
      toast.success('Stock updated');
      loadData();
    } catch (err) {
      toast.error('Stock update failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/products/${id}`);
      toast.info('Product deleted');
      loadData();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      await API.put(`/orders/${orderId}/status`, { status });
      toast.success(`Order marked as ${status}`);
      loadData();
    } catch (err) {
      toast.error('Failed to update order');
    }
  };

  const lowStockItems = products.filter((p) => p.stock <= p.reorderPoint);

  return (
    <div className="container my-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="fw-bold mb-0">Seller Inventory & Order Hub</h3>
        <span className={`badge ${user?.isApproved ? 'bg-success' : 'bg-warning text-dark'}`}>
          {user?.isApproved ? 'Approved Seller' : 'Pending Admin Approval'}
        </span>
      </div>

      {!user?.isApproved && (
        <div className="alert alert-warning">
          Your seller account is awaiting Admin approval before you can publish new products.
        </div>
      )}

      {/* Low Stock Alert Banner */}
      {lowStockItems.length > 0 && (
        <div className="alert alert-danger d-flex align-items-center gap-2">
          <AlertTriangle size={20} />
          <span>
            <strong>Low-Stock Alert:</strong> {lowStockItems.map((p) => `${p.name} (${p.stock} left)`).join(', ')}
          </span>
        </div>
      )}

      <div className="row g-4">
        {/* Add Product Form */}
        <div className="col-lg-4">
          <div className="card shadow-sm p-3">
            <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <Plus size={18} /> Add New Product
            </h5>
            <form onSubmit={handleAddProduct}>
              <div className="mb-2">
                <label className="form-label small">Product Name</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="mb-2">
                <label className="form-label small">Category</label>
                <select
                  className="form-select form-select-sm"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="row g-2 mb-2">
                <div className="col">
                  <label className="form-label small">Price (₹)</label>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </div>
                <div className="col">
                  <label className="form-label small">Stock Qty</label>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  />
                </div>
              </div>
              <div className="mb-2">
                <label className="form-label small">Low-Stock Reorder Point</label>
                <input
                  type="number"
                  className="form-control form-control-sm"
                  value={form.reorderPoint}
                  onChange={(e) => setForm({ ...form, reorderPoint: e.target.value })}
                />
              </div>
              <div className="mb-2">
                <label className="form-label small">Image URL (optional)</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="https://..."
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <label className="form-label small">Description</label>
                <textarea
                  className="form-control form-control-sm"
                  rows="2"
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              <button disabled={!user?.isApproved} type="submit" className="btn btn-dark btn-sm w-100">
                Publish Product
              </button>
            </form>
          </div>
        </div>

        {/* Inventory Table & Orders */}
        <div className="col-lg-8">
          <div className="card shadow-sm p-3 mb-4">
            <h5 className="fw-bold mb-3">My Inventory ({products.length})</h5>
            <div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p._id} className={p.stock <= p.reorderPoint ? 'table-warning' : ''}>
                      <td className="fw-semibold">{p.name}</td>
                      <td>{p.category}</td>
                      <td>₹{p.price}</td>
                      <td>
                        <div className="d-flex align-items-center gap-1">
                          <button
                            className="btn btn-outline-secondary btn-sm py-0 px-2"
                            onClick={() => handleQuickStock(p._id, p.stock - 1)}
                          >
                            -
                          </button>
                          <span className="px-1 fw-bold">{p.stock}</span>
                          <button
                            className="btn btn-outline-secondary btn-sm py-0 px-2"
                            onClick={() => handleQuickStock(p._id, p.stock + 1)}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td>
                        <button
                          onClick={() => handleDelete(p._id)}
                          className="btn btn-outline-danger btn-sm"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card shadow-sm p-3">
            <h5 className="fw-bold mb-3">Customer Orders ({orders.length})</h5>
            <div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Fulfillment</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord) => (
                    <tr key={ord._id}>
                      <td>{ord.customer?.name || 'Customer'}</td>
                      <td>₹{ord.totalAmount}</td>
                      <td>
                        <span className="badge bg-info text-dark">{ord.status}</span>
                      </td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={ord.status}
                          onChange={(e) => handleOrderStatus(ord._id, e.target.value)}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Returned">Approve Return</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}