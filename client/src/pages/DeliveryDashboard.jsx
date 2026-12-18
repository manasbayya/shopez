import { useEffect, useState } from 'react';
import { Truck, CheckCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import API from '../api/axios';

export default function DeliveryDashboard() {
  const [deliveries, setDeliveries] = useState([]);

  const loadDeliveries = async () => {
    try {
      const { data } = await API.get('/orders/delivery/assigned');
      setDeliveries(data);
    } catch (err) {
      toast.error('Failed to load assigned deliveries');
    }
  };

  useEffect(() => {
    loadDeliveries();
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      await API.put(`/orders/${orderId}/status`, { status });
      toast.success(`Delivery updated to ${status}`);
      loadDeliveries();
    } catch (err) {
      toast.error('Failed to update delivery status');
    }
  };

  return (
    <div className="container my-4">
      <h3 className="fw-bold mb-4 d-flex align-items-center gap-2">
        <Truck size={26} className="text-success" /> Assigned Deliveries
      </h3>

      {deliveries.length === 0 ? (
        <div className="alert alert-light border">
          No deliveries assigned to you yet. Ask Admin to assign an order from the Admin Panel.
        </div>
      ) : (
        <div className="row g-3">
          {deliveries.map((order) => (
            <div key={order._id} className="col-md-6">
              <div className="card shadow-sm p-3 h-100">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="fw-bold">Order #{order._id.slice(-6)}</span>
                  <span className="badge bg-primary">{order.status}</span>
                </div>
                <p className="mb-1 small">
                  <strong>Customer:</strong> {order.customer?.name} ({order.customer?.phone || 'No phone'})
                </p>
                <p className="mb-2 small">
                  <strong>Address:</strong> {order.shippingAddress}
                </p>
                <p className="fw-bold mb-3">Collect / Value: ₹{order.totalAmount}</p>

                <div className="d-flex gap-2 mt-auto">
                  <button
                    onClick={() => updateStatus(order._id, 'Out for Delivery')}
                    className="btn btn-outline-primary btn-sm flex-grow-1"
                  >
                    Out for Delivery
                  </button>
                  <button
                    onClick={() => updateStatus(order._id, 'Delivered')}
                    className="btn btn-success btn-sm flex-grow-1 d-flex align-items-center justify-content-center gap-1"
                  >
                    <CheckCircle size={15} /> Verify Delivered
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}