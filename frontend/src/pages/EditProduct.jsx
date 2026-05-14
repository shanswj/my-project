import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import api from '../utils/api'
import { isTokenValid, clearToken } from '../utils/auth'
import ConfirmDialog from '../components/ConfirmDialog'
import './ProductForm.css'

const CATEGORIES = ['Electronics', 'Clothing', 'Food', 'Books', 'Sports', 'Accessories', 'Other']

export default function EditProduct() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [form, setForm] = useState({ name: '', description: '', price: '', category: '', inStock: true, imageUrl: '' })
  const [original, setOriginal] = useState(null)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [showConfirm, setShowConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!isTokenValid()) { navigate('/', { replace: true }); return }
    api.get(`/products/${id}`).then(({ data }) => {
      const p = data.product
      const loaded = { name: p.name||'', description: p.description||'', price: p.price?.toString()||'', category: p.category||'', inStock: p.inStock!==undefined?p.inStock:true, imageUrl: p.imageUrl||'' }
      setForm(loaded); setOriginal(loaded)
    }).catch((err) => {
      const status = err.response?.status
      if (status === 401 || status === 403) { clearToken(); navigate('/', { replace: true }) }
      else setServerError(status === 404 ? 'Product not found.' : 'Failed to load product.')
    }).finally(() => setFetching(false))
  }, [id, navigate])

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

    const patch = {}
    if (form.name !== original.name) patch.name = form.name.trim()
    if (form.description !== original.description) patch.description = form.description
    if (form.price !== original.price) patch.price = Number(form.price)
    if (form.category !== original.category) patch.category = form.category
    if (form.inStock !== original.inStock) patch.inStock = form.inStock
    if (form.imageUrl !== original.imageUrl) patch.imageUrl = form.imageUrl
    if (Object.keys(patch).length === 0) { setSuccess('No changes detected.'); return }

    setLoading(true)
    try {
      await api.patch(`/products/${id}`, patch)
      setSuccess('Product updated! Redirecting…')
      setTimeout(() => navigate('/products'), 1200)
    } catch (err) {
      const status = err.response?.status
      if (status === 401 || status === 403) { clearToken(); navigate('/', { replace: true }) }
      else setServerError(err.response?.data?.error || 'Failed to update product.')
    } finally { setLoading(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await api.delete(`/products/${id}`)
      navigate('/products', { replace: true })
    } catch (err) {
      const status = err.response?.status
      if (status === 401 || status === 403) { clearToken(); navigate('/', { replace: true }) }
      else setServerError(err.response?.data?.error || 'Failed to delete product.')
      setShowConfirm(false)
    } finally { setDeleting(false) }
  }

  if (fetching) return (
    <div className="form-page"><div className="form-page-inner">
      <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:16,minHeight:300,color:'var(--text-muted)'}}>
        <div className="spinner" style={{width:32,height:32,borderWidth:3}} /><p>Loading product…</p>
      </div>
    </div></div>
  )

  return (
    <div className="form-page">
      {showConfirm && <ConfirmDialog title="Delete Product" message={`Are you sure you want to delete "${form.name}"? This cannot be undone.`} onConfirm={handleDelete} onCancel={() => setShowConfirm(false)} loading={deleting} />}
      <div className="form-page-inner">
        <Link to="/products" className="form-back">← Back to Products</Link>
        <div className="form-card">
          <div className="form-card-header">
            <h1 className="form-card-title">Edit Product</h1>
            <p className="form-card-subtitle">Only changed fields will be saved.</p>
          </div>
          {serverError && <div className="alert alert-error" style={{margin:'0 32px 4px'}}><span>⚠</span> {serverError}</div>}
          {success && <div className="alert alert-success" style={{margin:'0 32px 4px'}}><span>✓</span> {success}</div>}
          <form className="product-form" onSubmit={handleSubmit} noValidate>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input className={`form-input ${errors.name?'error':''}`} value={form.name} onChange={set('name')} />
                {errors.name && <span style={{fontSize:'0.78rem',color:'var(--error)'}}>{errors.name}</span>}
              </div>
              <div className="form-group">
                <label className="form-label">Price *</label>
                <input type="number" min="0" step="0.01" className={`form-input ${errors.price?'error':''}`} value={form.price} onChange={set('price')} />
                {errors.price && <span style={{fontSize:'0.78rem',color:'var(--error)'}}>{errors.price}</span>}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" value={form.description} onChange={set('description')} />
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
            {form.imageUrl && <div style={{borderRadius:'var(--radius)',overflow:'hidden',border:'1px solid var(--border)',maxHeight:200}}><img src={form.imageUrl} alt="preview" style={{width:'100%',height:200,objectFit:'cover',display:'block'}} onError={(e)=>e.target.style.display='none'} /></div>}
            <div className="form-actions" style={{justifyContent:'space-between'}}>
              <button type="button" className="btn btn-danger" onClick={() => setShowConfirm(true)}>🗑 Delete</button>
              <div style={{display:'flex',gap:12}}>
                <Link to="/products" className="btn btn-ghost">Cancel</Link>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <><span className="spinner" /> Saving…</> : 'Update Product'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}