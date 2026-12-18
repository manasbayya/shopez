import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ShoppingCart, LogOut, LayoutDashboard, Package, Truck } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export default function Navbar() {
  const { user, logout, cart } = useShop();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm sticky-top">
      <div className="container">
        <Link className="navbar-brand fw-bold d-flex align-items-center gap-2" to="/">
          <ShoppingBag size={24} className="text-warning" />
          <span>ShopEZ</span>
        </Link>

        <div className="d-flex align-items-center gap-3">
          <Link className="nav-link text-light" to="/">
            Store
          </Link>

          {user?.role === 'customer' && (
            <>
              <Link className="nav-link text-light" to="/orders">
                My Orders
              </Link>
              <Link className="btn btn-outline-warning btn-sm position-relative" to="/cart">
                <ShoppingCart size={18} />
                {cartCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {cartCount}
                  </span>
                )}
              </Link>
            </>
          )}

          {user?.role === 'seller' && (
            <Link className="btn btn-outline-info btn-sm d-flex align-items-center gap-1" to="/seller">
              <Package size={16} /> Seller Hub
            </Link>
          )}

          {user?.role === 'delivery' && (
            <Link className="btn btn-outline-success btn-sm d-flex align-items-center gap-1" to="/delivery">
              <Truck size={16} /> Deliveries
            </Link>
          )}

          {user?.role === 'admin' && (
            <Link className="btn btn-outline-warning btn-sm d-flex align-items-center gap-1" to="/admin">
              <LayoutDashboard size={16} /> Admin Panel
            </Link>
          )}

          {user ? (
            <div className="d-flex align-items-center gap-2">
              <span className="badge bg-secondary text-uppercase">{user.role}</span>
              <span className="text-light small d-none d-md-inline">{user.name}</span>
              <button onClick={handleLogout} className="btn btn-danger btn-sm">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="d-flex gap-2">
              <Link className="btn btn-outline-light btn-sm" to="/login">
                Login
              </Link>
              <Link className="btn btn-warning btn-sm fw-semibold" to="/register">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}