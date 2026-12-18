import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import API from '../api/axios';
import { useShop } from '../context/ShopContext';

export default function Cart() {
  const { user, cart, updateCartQty, removeFromCart, clearCart } = useShop();
  const [address, setAddress] = useState(user?.address || '');
  const [placing, setPlacing] = useState(false);
  const navigate = useNavigate();

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!address.trim()) return toast.warning('Please enter a delivery address');

    try {
      setPlacing(true);
      await API.post('/orders', {
        items: cart.map((c) => ({
          product: c.product,
          name: c.name,
          quantity: c.quantity,
        })),
        shippingAddress: address,
      });
      clearCart();
      toast.success('Order placed successfully!');
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    } finally {
      setPlacing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="container my-5 text-center">
        <h4>Your Shopping Cart is Empty</h4>
        <button onClick={() => navigate('/')} className="btn btn-dark mt-3">
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="container my-4">
      <h3 className="fw-bold mb-4">Shopping Cart & Checkout</h3>
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card shadow-sm p-3">
            {cart.map((item) => (
              <div
                key={item.product}
                className="d-flex align-items-center justify-content-between border-bottom py-3"
              >
                <div className="d-flex align-items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: '64px', height: '64px', objectFit: 'cover' }}
                    className="rounded"
                  />
                  <div>
                    <h6 className="fw-bold mb-1">{item.name}</h6>
                    <span className="text-muted small">₹{item.price} each</span>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <button
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => updateCartQty(item.product, item.quantity - 1)}
                  >
                    -
                  </button>
                  <span className="px-2 fw-bold">{item.quantity}</span>
                  <button
                    className="btn btn-outline-secondary btn-sm"
                    disabled={item.quantity >= item.stock}
                    onClick={() => updateCartQty(item.product, item.quantity + 1)}
                  >
                    +
                  </button>
                  <button
                    className="btn btn-outline-danger btn-sm ms-2"
                    onClick={() => removeFromCart(item.product)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm p-4">
            <h5 className="fw-bold mb-3">Order Summary</h5>
            <div className="d-flex justify-content-between mb-3">
              <span>Total Amount</span>
              <span className="fw-bold fs-5">₹{totalAmount}</span>
            </div>
            <form onSubmit={handleCheckout}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Shipping Address</label>
                <textarea
                  className="form-control"
                  rows="3"
                  required
                  placeholder="Enter full delivery address..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <button disabled={placing} type="submit" className="btn btn-warning w-100 fw-bold">
                {placing ? 'Placing Order...' : 'Place Order (COD)'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}