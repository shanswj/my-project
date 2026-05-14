import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../utils/api'
import { isTokenValid } from '../utils/auth'
import './Login.css'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isTokenValid()) navigate('/products', { replace: true })
  }, [navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim()) return setError('Email is required.')
    if (!password) return setError('Password is required.')
    setLoading(true)
    try {
      const { data } = await api.post('/user/login', { email, password })
      localStorage.setItem('token', data.token)
      navigate('/products', { replace: true })
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-bg-grid" />
      <div className="login-card fade-up">
        <div className="login-header">
          <div className="login-logo">⬡</div>
          <h1 className="login-title">Product Vault</h1>
          <p className="login-subtitle">Sign in to manage your inventory</p>
        </div>
        <form className="login-form" onSubmit={handleSubmit} noValidate>
          {error && <div className="alert alert-error"><span>⚠</span> {error}</div>}
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email</label>
            <input id="email" type="email" className="form-input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input id="password" type="password" className="form-input" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary login-submit" disabled={loading}>
            {loading ? <><span className="spinner" /> Signing in…</> : 'Sign In →'}
          </button>
        </form>
      </div>
    </div>
  )
}