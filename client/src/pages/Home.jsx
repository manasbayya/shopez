import { useEffect, useState } from 'react';
import { Heart, ShoppingCart, Search } from 'lucide-react';
import { toast } from 'react-toastify';
import API from '../api/axios';
import { useShop } from '../context/ShopContext';

const CATEGORIES = ['All', 'Electronics', 'Fashion', 'Home & Kitchen', 'Books', 'Groceries'];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const { user, setUser, addToCart } = useShop();

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/products', { params: { search, category } });
      setProducts(data);
    } catch (err) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleWishlist = async (productId) => {
    if (!user) return toast.info('Please login to save to wishlist');
    try {
      const { data } = await API.post(`/products/${productId}/wishlist`);
      setUser({ ...user, wishlist: data.map((p) => p._id || p) });
      toast.success('Wishlist updated');
    } catch (err) {
      toast.error('Could not update wishlist');
    }
  };

  return (
    <div className="container my-4">
      {/* Hero Banner */}
      <div className="p-4 mb-4 bg-dark text-white rounded-3 shadow-sm d-flex flex-column flex-md-row justify-content-between align-items-center">
        <div>
          <h2 className="fw-bold mb-1">Welcome to ShopEZ</h2>
          <p className="mb-0 text-light opacity-75">
            Fast shopping, real-time stock tracking, and seamless delivery.
          </p>
        </div>
        <form onSubmit={handleSearch} className="d-flex mt-3 mt-md-0" style={{ maxWidth: '360px', width: '100%' }}>
          <input
            type="text"
            className="form-control me-2"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn btn-warning d-flex align-items-center" type="submit">
            <Search size={18} />
          </button>
        </form>
      </div>

      {/* Category Pills */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`btn btn-sm rounded-pill ${
              category === cat ? 'btn-dark fw-semibold' : 'btn-outline-secondary'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="text-center py-5">Loading products...</div>
      ) : products.length === 0 ? (
        <div className="alert alert-light border text-center py-5">
          <h5>No products found</h5>
          <p className="text-muted mb-0">
            Log in as a <strong>Seller</strong> to add products to the catalog!
          </p>
        </div>
      ) : (
        <div className="row g-4">
          {products.map((product) => {
            const inWishlist = user?.wishlist?.includes(product._id);
            return (
              <div key={product._id} className="col-sm-6 col-md-4 col-lg-3">
                <div className="card h-100 shadow-sm border-0">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="card-img-top"
                    style={{ height: '190px', objectFit: 'cover' }}
                  />
                  <div className="card-body d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start mb-1">
                      <span className="badge bg-light text-dark border">{product.category}</span>
                      <button
                        onClick={() => handleWishlist(product._id)}
                        className="btn btn-sm p-0 border-0"
                        title="Wishlist"
                      >
                        <Heart
                          size={18}
                          className={inWishlist ? 'text-danger' : 'text-muted'}
                          fill={inWishlist ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>
                    <h6 className="card-title fw-bold mt-1">{product.name}</h6>
                    <p className="card-text text-muted small flex-grow-1">{product.description}</p>
                    <div className="d-flex justify-content-between align-items-center mt-2">
                      <span className="fw-bold fs-5 text-dark">₹{product.price}</span>
                      <span
                        className={`badge ${
                          product.stock === 0
                            ? 'bg-danger'
                            : product.stock <= product.reorderPoint
                            ? 'bg-warning text-dark'
                            : 'bg-success'
                        }`}
                      >
                        {product.stock === 0 ? 'Out of Stock' : `${product.stock} in stock`}
                      </span>
                    </div>
                    <button
                      disabled={product.stock === 0 || (user && user.role !== 'customer')}
                      onClick={() => {
                        if (!user) return toast.info('Please login as a Customer to shop');
                        addToCart(product);
                      }}
                      className="btn btn-dark btn-sm w-100 mt-3 d-flex align-items-center justify-content-center gap-2"
                    >
                      <ShoppingCart size={16} /> Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}