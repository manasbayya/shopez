import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { toast } from 'react-toastify';
import API from '../api/axios';

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);

  const loadAll = async () => {
    try {
      const [anaRes, userRes, ordRes] = await Promise.all([
        API.get('/admin/analytics'),
        API.get('/admin/users'),
        API.get('/orders'),
      ]);
      setAnalytics(anaRes.data);
      setUsers(userRes.data);
      setOrders(ordRes.data);
    } catch (err) {
      toast.error('Failed to load admin data');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleApprove = async (userId) => {
    try {
      await API.put(`/admin/users/${userId}/approve`);
      toast.success('Seller approval status updated');
      loadAll();
    } catch (err) {
      toast.error('Failed to update user');
    }
  };

  const assignDelivery = async (orderId, deliveryPartnerId) => {
    if (!deliveryPartnerId) return;
    try {
      await API.put(`/orders/${orderId}/status`, {
        deliveryPartner: deliveryPartnerId,
        status: 'Shipped',
      });
      toast.success('Delivery partner assigned');
      loadAll();
    } catch (err) {
      toast.error('Failed to assign delivery');
    }
  };

  const deliveryPartners = users.filter((u) => u.role === 'delivery');

  return (
    <div className="container my-4">
      <h3 className="fw-bold mb-4">Admin Platform & Analytics Dashboard</h3>

      {/* KPI Cards */}
      {analytics && (
        <div className="row g-3 mb-4">
          <div className="col-6 col-md-3">
            <div className="card shadow-sm p-3 border-start border-4 border-primary">
              <div className="text-muted small">Total Revenue</div>
              <h4 className="fw-bold mb-0">₹{analytics.totalRevenue}</h4>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="card shadow-sm p-3 border-start border-4 border-success">
              <div className="text-muted small">Total Orders</div>
              <h4 className="fw-bold mb-0">{analytics.totalOrders}</h4>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="card shadow-sm p-3 border-start border-4 border-warning">
              <div className="text-muted small">Total Products</div>
              <h4 className="fw-bold mb-0">{analytics.totalProducts}</h4>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="card shadow-sm p-3 border-start border-4 border-danger">
              <div className="text-muted small">Low-Stock Alerts</div>
              <h4 className="fw-bold mb-0">{analytics.lowStockCount}</h4>
            </div>
          </div>
        </div>
      )}

      {/* Recharts Category Stock Chart */}
      {analytics?.categoryChartData?.length > 0 && (
        <div className="card shadow-sm p-3 mb-4">
          <h5 className="fw-bold mb-3">Inventory Stock by Category</h5>
          <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer>
              <BarChart data={analytics.categoryChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="stock" fill="#212529" name="Total Stock Units" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="row g-4">
        {/* Users & Seller Approval */}
        <div className="col-lg-6">
          <div className="card shadow-sm p-3">
            <h5 className="fw-bold mb-3">Users & Seller Approvals ({users.length})</h5>
            <div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>
                        <div className="fw-semibold">{u.name}</div>
                        <div className="small text-muted">{u.email}</div>
                      </td>
                      <td>
                        <span className="badge bg-secondary text-uppercase">{u.role}</span>
                      </td>
                      <td>
                        <span className={`badge ${u.isApproved ? 'bg-success' : 'bg-warning text-dark'}`}>
                          {u.isApproved ? 'Active' : 'Pending'}
                        </span>
                      </td>
                      <td>
                        {u.role === 'seller' && (
                          <button
                            onClick={() => toggleApprove(u._id)}
                            className={`btn btn-sm ${
                              u.isApproved ? 'btn-outline-danger' : 'btn-success'
                            }`}
                          >
                            {u.isApproved ? 'Revoke' : 'Approve'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Orders & Delivery Assignment */}
        <div className="col-lg-6">
          <div className="card shadow-sm p-3">
            <h5 className="fw-bold mb-3">Orders & Delivery Assignment ({orders.length})</h5>
            <div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Delivery Partner</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord) => (
                    <tr key={ord._id}>
                      <td>#{ord._id.slice(-6)}</td>
                      <td>₹{ord.totalAmount}</td>
                      <td>
                        <span className="badge bg-primary">{ord.status}</span>
                      </td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={ord.deliveryPartner?._id || ''}
                          onChange={(e) => assignDelivery(ord._id, e.target.value)}
                        >
                          <option value="">-- Assign Partner --</option>
                          {deliveryPartners.map((dp) => (
                            <option key={dp._id} value={dp._id}>
                              {dp.name}
                            </option>
                          ))}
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