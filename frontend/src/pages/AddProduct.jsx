import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../utils/api'
import { isTokenValid, clearToken } from '../utils/auth'
import './ProductForm.css'

const CATEGORIES = ['Electronics', 'Clothing', 'Food', 'Books', 'Sports', 'Accessories', 'Other']

export default function AddProduct() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', description: '', price: '', category: '', inStock: true, imageUrl: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => { if (!isTokenValid()) navigate('/', { replace: true }) }, [navigate])

  const set = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((er) => ({ ...er, [field]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError(''); setSuccess('')
    const errs = {}
    if (!form.name.trim()) errs.name = 'Product name is required.'
    if (form.price === '') errs.price = 'Price is required.'
    else if (isNaN(Number(form.price)) || Number(form.price) < 0) errs.price = 'Price must be a positive number.'
    if (Object.keys(errs).length) { setErrors(errs); return }

    setLoading(true)
    try {
      await api.post('/products', {
        name: form.name.trim(), description: form.description || undefined,
        price: Number(form.price), category: form.category || undefined,
        inStock: form.inStock, imageUrl: form.imageUrl || undefined,
      })
      setSuccess('Product created! Redirecting…')
      setTimeout(() => navigate('/products'), 1200)
    } catch (err) {
      const status = err.response?.status
      if (status === 401 || status === 403) { clearToken(); navigate('/', { replace: true }) }
      else setServerError(err.response?.data?.error || 'Failed to create product.')
    } finally { setLoading(false) }
  }

  return (
    <div className="form-page">
      <div className="form-page-inner">
        <Link to="/products" className="form-back">← Back to Products</Link>
        <div className="form-card">
          <div className="form-card-header">
            <h1 className="form-card-title">Add New Product</h1>
            <p className="form-card-subtitle">Fill in the details to add a product to your inventory.</p>
          </div>
          {serverError && <div className="alert alert-error" style={{margin:'0 32px 4px'}}><span>⚠</span> {serverError}</div>}
          {success && <div className="alert alert-success" style={{margin:'0 32px 4px'}}><span>✓</span> {success}</div>}
          <form className="product-form" onSubmit={handleSubmit} noValidate>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input className={`form-input ${errors.name ? 'error' : ''}`} placeholder="e.g. Wireless Headphones" value={form.name} onChange={set('name')} autoFocus />
                {errors.name && <span style={{fontSize:'0.78rem',color:'var(--error)'}}>{errors.name}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Price *</label>
                <input type="number" min="0" step="0.01" className={`form-input ${errors.price ? 'error' : ''}`} placeholder="0.00" value={form.price} onChange={set('price')} />
                {errors.price && <span style={{fontSize:'0.78rem',color:'var(--error)'}}>{errors.price}</span>}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" placeholder="Describe your product…" value={form.description} onChange={set('description')} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-input" value={form.category} onChange={set('category')}>
                  <option value="">Select category…</option>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group" style={{justifyContent:'flex-end',paddingBottom:2}}>
                <label className="form-label">Availability</label>
                <label className="checkbox-wrapper">
                  <input type="checkbox" checked={form.inStock} onChange={set('inStock')} />
                  <span style={{fontSize:'0.92rem',color:'var(--text-dim)'}}>In Stock</span>
                </label>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Image URL</label>
              <input className="form-input" placeholder="https://…" value={form.imageUrl} onChange={set('imageUrl')} />
            </div>
            {form.imageUrl && <div style={{borderRadius:'var(--radius)',overflow:'hidden',border:'1px solid var(--border)',maxHeight:200}}><img src={form.imageUrl} alt="preview" style={{width:'100%',height:200,objectFit:'cover',display:'block'}} onError={(e) => e.target.style.display='none'} /></div>}
            <div className="form-actions">
              <Link to="/products" className="btn btn-ghost">Cancel</Link>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <><span className="spinner" /> Creating…</> : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}