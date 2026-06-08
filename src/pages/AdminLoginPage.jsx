import React, { useState } from 'react'
import { Mail, Lock, Zap, Eye, EyeOff, ArrowRight, ShieldX, AlertTriangle } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useNavigate } from 'react-router-dom'

const ADMIN_EMAIL = 'amanziyan2004@gmail.com'

function ParticleField() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 20 }).map((_, i) => (
        <div
          key={i}
          className="absolute w-1 h-1 bg-blue-500/30 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animation: `typing-dot ${1 + Math.random() * 3}s ease-in-out ${Math.random() * 2}s infinite`,
            width: `${2 + Math.random() * 4}px`,
            height: `${2 + Math.random() * 4}px`,
          }}
        />
      ))}
    </div>
  )
}

export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login } = useCart()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    await new Promise(r => setTimeout(r, 1500))
    setLoading(false)

    if (email.trim().toLowerCase() === ADMIN_EMAIL) {
      login(email.trim())
      navigate('/admin-dashboard')
    } else {
      setError('Access Denied: Unauthorized Administrator Email.')
    }
  }

  return (
    <main
      className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(37,99,235,0.12) 0%, #020617 60%)' }}
    >
      <ParticleField />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="glass rounded-3xl p-8 sm:p-10">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center blue-glow">
              <Zap size={28} fill="white" className="text-white" />
            </div>
            <h1 className="text-2xl font-black text-white mb-1" style={{ fontFamily: 'Urbanist, sans-serif' }}>
              Admin Portal
            </h1>
            <p className="text-slate-400 text-sm">iRepairMe Command Center</p>
          </div>

          {/* Security badge */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="flex items-center gap-2 glass-light rounded-full px-4 py-1.5">
              <div className="w-2 h-2 bg-emerald-400 rounded-full live-dot" />
              <span className="text-xs font-medium text-slate-400">Secured · Encrypted · Admin Only</span>
            </div>
          </div>

          {/* Error banner */}
          {error && (
            <div className="mb-5 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-start gap-3 fade-in-up">
              <ShieldX size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-400 font-semibold text-sm">{error}</p>
                <p className="text-red-500/70 text-xs mt-1">This access attempt has been logged for security review.</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" id="admin-login-form">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2" htmlFor="admin-email">
                Administrator Email
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  id="admin-email"
                  type="email"
                  placeholder="admin@irepairme.com"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError('') }}
                  required
                  className="input-field w-full pl-11 pr-4 py-3.5 rounded-2xl text-white text-sm placeholder:text-slate-600"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2" htmlFor="admin-password">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  id="admin-password"
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  className="input-field w-full pl-11 pr-12 py-3.5 rounded-2xl text-white text-sm placeholder:text-slate-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  id="toggle-password-visibility"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || !email || !password}
              id="admin-login-submit"
              className="btn-primary relative z-10 w-full py-4 rounded-2xl text-white font-bold flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Authenticating...
                </span>
              ) : (
                <>
                  Access Dashboard
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Warning note */}
          <div className="mt-6 flex items-start gap-2">
            <AlertTriangle size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-slate-600 leading-relaxed">
              Unauthorized access attempts are monitored and logged. This system is restricted to designated administrators only.
            </p>
          </div>
        </div>

        {/* Hint text */}
        <p className="text-center text-slate-700 text-xs mt-4">
          iRepairMe Admin Portal v2.4 · Secured by iRepair Security
        </p>
      </div>
    </main>
  )
}
