import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../utils/api'
import { isTokenValid, clearToken } from '../utils/auth'
import './Products.css'

const CATEGORY_COLORS = {
  Electronics: '#6c63ff', Clothing: '#ec4899', Food: '#f59e0b',
  Books: '#22c55e', Sports: '#06b6d4', Accessories: '#a78bfa',
}
function getCategoryColor(cat) { return CATEGORY_COLORS[cat] || '#6b7494' }

export default function Products() {
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    if (!isTokenValid()) { navigate('/', { replace: true }); return }
    fetchProducts()
  }, [navigate])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const { data } = await api.get('/products')
      setProducts(data.products)
    } catch (err) {
      const status = err.response?.status
      if (status === 401 || status === 403) { clearToken(); navigate('/', { replace: true }) }
      else setError(err.response?.data?.error || 'Failed to load products.')
    } finally { setLoading(false) }
  }

  const handleLogout = () => { clearToken(); navigate('/', { replace: true }) }
  const categories = ['All', ...new Set(products.map((p) => p.category).filter(Boolean))]
  const filtered = filter === 'All' ? products : products.filter((p) => p.category === filter)

  return (
    <div className="products-page">
      <header className="products-header">
        <div className="products-header-inner">
          <div className="products-brand">
            <span className="products-brand-icon">⬡</span>
            <span className="products-brand-name">Product Vault</span>
          </div>
          <div className="products-header-actions">
            <Link to="/products/new" className="btn btn-primary btn-sm">+ Add Product</Link>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </header>
      <main className="products-main">
        <div className="products-top fade-up">
          <div>
            <h1 className="products-title">Inventory</h1>
            <p className="products-count">{loading ? 'Loading…' : `${filtered.length} product${filtered.length !== 1 ? 's' : ''}`}</p>
          </div>
        </div>
        {!loading && !error && (
          <div className="products-filters fade-up">
            {categories.map((cat) => (
              <button key={cat} className={`filter-chip ${filter === cat ? 'active' : ''}`}
                style={filter === cat && cat !== 'All' ? { '--chip-color': getCategoryColor(cat) } : {}}
                onClick={() => setFilter(cat)}>{cat}</button>
            ))}
          </div>
        )}
        {loading && <div className="products-state"><div className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} /><p>Loading products…</p></div>}
        {error && !loading && <div className="alert alert-error fade-up" style={{ maxWidth: 480, margin: '40px auto' }}><span>⚠</span> {error}</div>}
        {!loading && !error && filtered.length === 0 && (
          <div className="products-state">
            <p style={{ fontSize: '3rem' }}>📦</p><p>No products found.</p>
            <Link to="/products/new" className="btn btn-primary" style={{ marginTop: 16 }}>Add the first one</Link>
          </div>
        )}
        {!loading && !error && filtered.length > 0 && (
          <div className="products-grid">
            {filtered.map((product, i) => (
              <ProductCard key={product._id} product={product} onEdit={() => navigate(`/products/edit/${product._id}`)} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function ProductCard({ product, onEdit }) {
  const color = getCategoryColor(product.category)
  const [imgError, setImgError] = useState(false)
  return (
    <div className="product-card fade-up">
      <div className="product-card-img-wrap">
        {product.imageUrl && !imgError
          ? <img src={product.imageUrl} alt={product.name} className="product-card-img" onError={() => setImgError(true)} />
          : <div className="product-card-img-placeholder">🛍️</div>}
        <span className={`product-badge ${product.inStock ? 'badge-in' : 'badge-out'}`}>
          {product.inStock ? '● In Stock' : '○ Out of Stock'}
        </span>
      </div>
      <div className="product-card-body">
        {product.category && <span className="product-category" style={{ color, borderColor: color + '33', background: color + '11' }}>{product.category}</span>}
        <h3 className="product-name">{product.name}</h3>
        {product.description && <p className="product-desc">{product.description}</p>}
        <div className="product-card-footer">
          <span className="product-price">${product.price.toFixed(2)}</span>
          <button className="btn btn-ghost btn-sm" onClick={onEdit}>Edit ›</button>
        </div>
      </div>
    </div>
  )
}