import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield, Mail, Lock, User, Eye, EyeOff, Loader, AlertTriangle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function AuthPage() {
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    setError('')
    setLoading(true)
    try {
      if (mode === 'login') {
        await login(form.email, form.password)
      } else {
        await register(form.username, form.email, form.password)
      }
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="w-full max-w-md space-y-6">
        {/* Logo */}
        <div className="text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-cyber-cyan/10 border border-cyber-cyan/30 flex items-center justify-center relative">
            <Shield size={28} className="text-cyber-cyan" />
            <div className="absolute inset-0 rounded-2xl blur-md bg-cyber-cyan/20" />
          </div>
          <h1 className="font-display text-3xl font-bold text-white">
            {mode === 'login' ? 'Access Terminal' : 'Create Account'}
          </h1>
          <p className="font-mono text-xs text-cyber-text-muted">
            {mode === 'login' ? 'AUTHENTICATE TO SAVE SCAN HISTORY' : 'REGISTER FOR FREE SECURE ACCESS'}
          </p>
        </div>

        {/* Toggle */}
        <div className="flex rounded overflow-hidden border border-cyber-border">
          {['login', 'register'].map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setError('') }}
              className={`flex-1 py-2.5 font-mono text-xs transition-all ${
                mode === m
                  ? 'bg-cyber-cyan/10 text-cyber-cyan border-b-2 border-cyber-cyan'
                  : 'text-cyber-text-muted hover:text-cyber-text'
              }`}
            >
              {m === 'login' ? 'SIGN IN' : 'REGISTER'}
            </button>
          ))}
        </div>

        {/* Form */}
        <div className="cyber-panel p-6 space-y-4">
          {mode === 'register' && (
            <div className="relative">
              <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cyber-text-muted" />
              <input
                type="text"
                value={form.username}
                onChange={update('username')}
                placeholder="Username"
                className="cyber-input pl-9"
                autoComplete="username"
              />
            </div>
          )}

          <div className="relative">
            <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cyber-text-muted" />
            <input
              type="email"
              value={form.email}
              onChange={update('email')}
              placeholder="Email address"
              className="cyber-input pl-9"
              autoComplete="email"
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            />
          </div>

          <div className="relative">
            <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cyber-text-muted" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={update('password')}
              placeholder="Password"
              className="cyber-input pl-9 pr-10"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            />
            <button
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-cyber-text-muted hover:text-cyber-cyan transition-colors"
            >
              {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>

          {error && (
            <div className="flex items-center gap-2 px-3 py-2.5 rounded border border-cyber-red/30 bg-cyber-red/5 font-mono text-xs text-cyber-red">
              <AlertTriangle size={13} />
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="cyber-btn-primary w-full justify-center flex items-center gap-2 py-3.5 disabled:opacity-40"
          >
            {loading ? <Loader size={14} className="animate-spin" /> : <Shield size={14} />}
            {loading ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </div>

        <p className="font-mono text-xs text-cyber-text-muted text-center">
          Accounts are used solely to save scan history.
          No personal data is collected or sold.
        </p>
      </div>
    </div>
  )
}
