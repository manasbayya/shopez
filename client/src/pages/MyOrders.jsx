import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import API from '../api/axios';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);

  const loadOrders = async () => {
    try {
      const { data } = await API.get('/orders/my-orders');
      setOrders(data);
    } catch (err) {
      toast.error('Failed to fetch orders');
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleReturn = async (orderId) => {
    try {
      await API.put(`/orders/${orderId}/status`, { status: 'Return Requested' });
      toast.info('Return requested');
      loadOrders();
    } catch (err) {
      toast.error('Could not request return');
    }
  };

  return (
    <div className="container my-4">
      <h3 className="fw-bold mb-4">My Orders & Tracking</h3>
      {orders.length === 0 ? (
        <div className="alert alert-light border">You haven't placed any orders yet.</div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {orders.map((order) => (
            <div key={order._id} className="card shadow-sm p-3">
              <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-2">
                <div>
                  <span className="text-muted small">Order ID: </span>
                  <strong className="small">{order._id}</strong>
                  <div className="small text-muted">
                    Placed on {new Date(order.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="text-end">
                  <span className="badge bg-primary fs-6">{order.status}</span>
                  <div className="fw-bold mt-1">₹{order.totalAmount}</div>
                </div>
              </div>

              <ul className="list-unstyled mb-2 small">
                {order.items.map((item, idx) => (
                  <li key={idx}>
                    {item.name} × {item.quantity} — ₹{item.price * item.quantity}
                  </li>
                ))}
              </ul>

              <div className="d-flex justify-content-between align-items-center small text-muted">
                <span>Ship to: {order.shippingAddress}</span>
                {order.status === 'Delivered' && (
                  <button
                    onClick={() => handleReturn(order._id)}
                    className="btn btn-outline-danger btn-sm"
                  >
                    Request Return
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}