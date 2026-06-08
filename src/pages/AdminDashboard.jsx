import React, { useState, useEffect } from 'react'
import {
  Activity, ShoppingCart, TrendingUp, LogOut, Zap,
  Users, Eye, MessageCircle, RefreshCw, Bell, Settings,
  ArrowUpRight, BarChart2, Phone, Wifi, WifiOff,
  CircleDot
} from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useNavigate } from 'react-router-dom'
import { db } from '../firebase'
import { collection, onSnapshot, query, limit } from 'firebase/firestore'

const SIDEBAR_ITEMS = [
  { id: 'traffic', label: 'Live Traffic', icon: Activity },
  { id: 'carts', label: 'Abandoned Carts', icon: ShoppingCart },
  { id: 'revenue', label: 'Revenue Recovery', icon: TrendingUp },
]

const REVENUE_DATA = [
  { day: 'Mon', amount: 28400 },
  { day: 'Tue', amount: 35600 },
  { day: 'Wed', amount: 22100 },
  { day: 'Thu', amount: 41200 },
  { day: 'Fri', amount: 38900 },
  { day: 'Sat', amount: 52400 },
  { day: 'Sun', amount: 19800 },
]

function StatusBadge({ status }) {
  const map = {
    checkout: { cls: 'badge-online', label: 'Checkout' },
    browsing: { cls: 'badge-pending', label: 'Browsing' },
    idle: { cls: 'badge-offline', label: 'Idle' },
    abandoned: { cls: 'badge-offline', label: 'Abandoned' },
    completed: { cls: 'badge-online', label: 'Completed' },
  }
  const s = map[status] || map.idle
  return (
    <span className={`${s.cls} text-xs px-2.5 py-1 rounded-full font-medium`}>{s.label}</span>
  )
}

function MiniBarChart({ data }) {
  const max = Math.max(...data.map(d => d.amount))
  return (
    <div className="flex items-end gap-2 h-32 mt-4">
      {data.map(({ day, amount }) => (
        <div key={day} className="flex-1 flex flex-col items-center gap-1">
          <div
            className="w-full rounded-t-lg bg-gradient-to-t from-blue-600 to-blue-400 hover:from-blue-500 hover:to-blue-300 transition-all cursor-pointer"
            style={{ height: `${(amount / max) * 100}%` }}
            title={`₹${amount.toLocaleString()}`}
          />
          <span className="text-slate-500 text-[10px]">{day}</span>
        </div>
      ))}
    </div>
  )
}

function FirebaseStatusIndicator({ connected, count }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium ${
      connected ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-500'
    }`}>
      {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
      {connected ? `Firestore · ${count} docs live` : 'Connecting...'}
    </div>
  )
}

export default function AdminDashboard() {
  const { logout, adminUser } = useCart()
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('traffic')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Firebase real-time state
  const [sessions, setSessions] = useState([])
  const [firestoreConnected, setFirestoreConnected] = useState(false)
  const [sending, setSending] = useState({})
  const [sent, setSent] = useState({})
  const [liveCount, setLiveCount] = useState(0)

  // onSnapshot listener — live_sessions collection
  useEffect(() => {
    const q = query(
      collection(db, 'live_sessions'),
      limit(100)
    )

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          // Sort client-side by updatedAt descending (no index needed)
          .sort((a, b) => {
            const aTime = a.updatedAt?.toMillis ? a.updatedAt.toMillis() : 0
            const bTime = b.updatedAt?.toMillis ? b.updatedAt.toMillis() : 0
            return bTime - aTime
          })
        setSessions(docs)
        setFirestoreConnected(true)
        setLiveCount(docs.filter(d => d.status === 'browsing' || d.status === 'checkout').length)
      },
      (error) => {
        console.error('Firestore onSnapshot error:', error.code, error.message)
        setFirestoreConnected(false)
      }
    )

    return () => unsubscribe()
  }, [])

  // Derived data
  const abandonedCarts = sessions.filter(s => s.status === 'abandoned' && s.leadPhone)
  const activeSessions = sessions.filter(s => s.status === 'browsing' || s.status === 'checkout')
  const totalRevenue = sessions.filter(s => s.status === 'completed').reduce((sum, s) => {
    return sum + (s.cartItems || []).reduce((cSum, item) => cSum + (item.price * item.quantity), 0)
  }, 0)

  const handleLogout = () => { logout(); navigate('/admin-login') }

  const handleWhatsApp = async (session) => {
    setSending(p => ({ ...p, [session.id]: true }))
    await new Promise(r => setTimeout(r, 1000))
    setSending(p => ({ ...p, [session.id]: false }))
    setSent(p => ({ ...p, [session.id]: true }))
    const items = (session.cartItems || []).map(i => `${i.name} ×${i.quantity}`).join(', ')
    const cartTotal = (session.cartItems || []).reduce((s, i) => s + i.price * i.quantity, 0)
    const msg = `Hi ${session.leadName || 'there'}! 👋 You left ${items || 'some items'} worth ₹${cartTotal.toLocaleString()} in your iRepairMe cart. Complete your order now and get FREE doorstep delivery! 🚀 ${window.location.origin}/products`
    const phone = (session.leadPhone || '').replace(/\D/g, '')
    window.open(`https://wa.me/${phone.startsWith('91') ? phone : '91' + phone}?text=${encodeURIComponent(msg)}`, '_blank')
  }

  const formatTime = (ts) => {
    if (!ts) return 'just now'
    const d = ts.toDate ? ts.toDate() : new Date(ts)
    const diff = Math.floor((Date.now() - d.getTime()) / 1000)
    if (diff < 60) return `${diff}s ago`
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    return `${Math.floor(diff / 3600)}h ago`
  }

  const KPI_CARDS = [
    { label: 'Live Visitors', value: liveCount.toString(), delta: 'real-time', color: 'text-blue-400', bg: 'bg-blue-500/10', icon: Users },
    { label: 'Firestore Revenue', value: `₹${totalRevenue.toLocaleString()}`, delta: 'live', color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: TrendingUp },
    { label: 'Abandoned Carts', value: abandonedCarts.length.toString(), delta: 'needs action', color: 'text-amber-400', bg: 'bg-amber-500/10', icon: ShoppingCart },
    { label: 'Total Sessions', value: sessions.length.toString(), delta: 'all time', color: 'text-violet-400', bg: 'bg-violet-500/10', icon: BarChart2 },
  ]

  return (
    <div className="flex h-screen overflow-hidden bg-slate-950">
      {/* Sidebar */}
      <aside
        className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-50 w-64 transition-transform duration-300 flex flex-col`}
        style={{ background: '#0a0f1e', borderRight: '1px solid rgba(255,255,255,0.06)' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/6">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center blue-glow-sm">
            <Zap size={16} fill="white" className="text-white" />
          </div>
          <div>
            <span className="font-black text-white text-base" style={{ fontFamily: 'Urbanist, sans-serif' }}>
              iRepair<span className="text-blue-400">Me</span>
            </span>
            <p className="text-slate-600 text-[10px]">Admin Console</p>
          </div>
        </div>

        {/* Firebase status */}
        <div className="px-4 py-3 border-b border-white/6">
          <FirebaseStatusIndicator connected={firestoreConnected} count={sessions.length} />
          {firestoreConnected && (
            <div className="flex items-center gap-2 mt-2">
              <span className="w-2 h-2 bg-emerald-400 rounded-full live-dot flex-shrink-0" />
              <span className="text-emerald-400 text-xs font-semibold">{liveCount} live right now</span>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => { setActiveSection(id); setSidebarOpen(false) }}
              id={`sidebar-${id}`}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left ${
                activeSection === id ? 'sidebar-item-active text-blue-400' : 'text-slate-500 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon size={18} />
              {label}
              {id === 'carts' && abandonedCarts.length > 0 && (
                <span className="ml-auto bg-amber-500/20 text-amber-400 text-xs px-2 py-0.5 rounded-full font-semibold">
                  {abandonedCarts.length}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* User + logout */}
        <div className="p-4 border-t border-white/6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
              {adminUser?.email?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-semibold truncate">Admin</p>
              <p className="text-slate-600 text-[10px] truncate">{adminUser?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            id="admin-logout-btn"
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all text-sm font-medium"
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center justify-between px-5 py-4 border-b border-white/6 flex-shrink-0" style={{ background: '#0a0f1e' }}>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(v => !v)}
              className="lg:hidden w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center"
              id="mobile-sidebar-toggle"
            >
              <BarChart2 size={16} className="text-slate-400" />
            </button>
            <div>
              <h1 className="text-white font-bold text-lg" style={{ fontFamily: 'Urbanist, sans-serif' }}>
                {SIDEBAR_ITEMS.find(s => s.id === activeSection)?.label}
              </h1>
              <p className="text-slate-500 text-xs">
                {firestoreConnected
                  ? `🔴 Live · onSnapshot active · ${sessions.length} sessions`
                  : 'Connecting to Firestore...'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors relative" id="admin-notifications">
              <Bell size={16} className="text-slate-400" />
              {abandonedCarts.length > 0 && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />}
            </button>
            <button className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors" id="admin-settings">
              <Settings size={16} className="text-slate-400" />
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* KPI cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {KPI_CARDS.map(({ label, value, delta, color, bg, icon: Icon }) => (
              <div key={label} className="glass-light rounded-2xl p-4 card-hover">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center`}>
                    <Icon size={18} className={color} />
                  </div>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    delta === 'needs action' ? 'text-amber-400 bg-amber-500/10' :
                    delta === 'real-time' || delta === 'live' ? 'text-emerald-400 bg-emerald-500/10' :
                    'text-slate-400 bg-slate-800'
                  }`}>
                    {delta}
                  </span>
                </div>
                <p className={`text-xl font-black ${color}`} style={{ fontFamily: 'Urbanist, sans-serif' }}>{value}</p>
                <p className="text-slate-500 text-xs mt-0.5">{label}</p>
              </div>
            ))}
          </div>

          {/* LIVE TRAFFIC PANEL */}
          {activeSection === 'traffic' && (
            <div className="glass rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between p-5 border-b border-white/6">
                <div className="flex items-center gap-2">
                  <Eye size={18} className="text-blue-400" />
                  <h2 className="text-white font-bold">Live Sessions</h2>
                  <span className="text-xs px-2 py-0.5 rounded-full badge-online flex items-center gap-1">
                    <CircleDot size={10} className="live-dot" />
                    Firestore onSnapshot
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <RefreshCw size={12} className={firestoreConnected ? 'text-emerald-400 animate-spin' : ''} style={{ animationDuration: '3s' }} />
                  {firestoreConnected ? 'Streaming live' : 'Reconnecting...'}
                </div>
              </div>

              {sessions.length === 0 ? (
                <div className="text-center py-16">
                  {firestoreConnected ? (
                    <>
                      <ShoppingCart size={32} className="text-slate-700 mx-auto mb-3" />
                      <p className="text-slate-500 text-sm">No sessions yet.</p>
                      <p className="text-slate-600 text-xs mt-1">Add a product to cart on the storefront to see data here!</p>
                    </>
                  ) : (
                    <>
                      <div className="w-8 h-8 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin mx-auto mb-3" />
                      <p className="text-slate-500 text-sm">Connecting to Firestore...</p>
                    </>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/5">
                        <th className="text-left text-slate-500 text-xs font-medium px-5 py-3">Session</th>
                        <th className="text-left text-slate-500 text-xs font-medium px-3 py-3 hidden md:table-cell">Device</th>
                        <th className="text-left text-slate-500 text-xs font-medium px-3 py-3">Cart Items</th>
                        <th className="text-left text-slate-500 text-xs font-medium px-3 py-3 hidden sm:table-cell">Cart Value</th>
                        <th className="text-left text-slate-500 text-xs font-medium px-3 py-3 hidden sm:table-cell">Updated</th>
                        <th className="text-left text-slate-500 text-xs font-medium px-3 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sessions.map((session) => {
                        const cartValue = (session.cartItems || []).reduce((s, i) => s + i.price * i.quantity, 0)
                        const itemNames = (session.cartItems || []).map(i => `${i.name} ×${i.quantity}`).join(', ') || '—'
                        return (
                          <tr key={session.id} className="border-b border-white/4 hover:bg-white/3 transition-colors">
                            <td className="px-5 py-4">
                              <div>
                                <p className="text-white font-medium text-xs font-mono">{session.sessionId?.slice(0, 16)}...</p>
                                {session.leadName && <p className="text-blue-400 text-[10px] mt-0.5">👤 {session.leadName}</p>}
                              </div>
                            </td>
                            <td className="px-3 py-4 hidden md:table-cell">
                              <span className="text-slate-400 text-xs">{session.device || '—'}</span>
                            </td>
                            <td className="px-3 py-4">
                              <span className="text-slate-300 text-xs max-w-[160px] truncate block">{itemNames}</span>
                            </td>
                            <td className="px-3 py-4 hidden sm:table-cell">
                              <span className={`font-semibold text-xs ${cartValue > 0 ? 'text-emerald-400' : 'text-slate-600'}`}>
                                {cartValue > 0 ? `₹${cartValue.toLocaleString()}` : '₹0'}
                              </span>
                            </td>
                            <td className="px-3 py-4 hidden sm:table-cell">
                              <span className="text-slate-500 text-xs">{formatTime(session.updatedAt)}</span>
                            </td>
                            <td className="px-3 py-4">
                              <StatusBadge status={session.status} />
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ABANDONED CARTS PANEL */}
          {activeSection === 'carts' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-white font-bold flex items-center gap-2">
                  <ShoppingCart size={18} className="text-amber-400" />
                  Abandoned Carts
                  {abandonedCarts.length > 0 && (
                    <span className="text-xs px-2 py-0.5 rounded-full badge-pending">{abandonedCarts.length} pending</span>
                  )}
                </h2>
                {abandonedCarts.length > 0 && (
                  <p className="text-slate-500 text-xs">
                    Recovery potential:{' '}
                    <span className="text-emerald-400 font-semibold">
                      ₹{abandonedCarts.reduce((s, c) => s + (c.cartItems || []).reduce((cs, i) => cs + i.price * i.quantity, 0), 0).toLocaleString()}
                    </span>
                  </p>
                )}
              </div>

              {abandonedCarts.length === 0 ? (
                <div className="glass rounded-2xl text-center py-16">
                  {firestoreConnected ? (
                    <>
                      <ShoppingCart size={32} className="text-slate-700 mx-auto mb-3" />
                      <p className="text-slate-500 text-sm">No abandoned carts yet.</p>
                      <p className="text-slate-600 text-xs mt-1">Carts appear here when users fill the checkout form but don't complete their order.</p>
                    </>
                  ) : (
                    <>
                      <div className="w-8 h-8 border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin mx-auto mb-3" />
                      <p className="text-slate-500 text-sm">Connecting to Firestore...</p>
                    </>
                  )}
                </div>
              ) : (
                abandonedCarts.map(session => {
                  const cartValue = (session.cartItems || []).reduce((s, i) => s + i.price * i.quantity, 0)
                  const itemNames = (session.cartItems || []).map(i => `${i.name} ×${i.quantity}`).join(', ') || 'No items'
                  return (
                    <div key={session.id} className="glass-light rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-white font-semibold text-sm">{session.leadName || 'Unknown'}</h3>
                          <span className="text-slate-600 text-xs">·</span>
                          <span className="text-slate-400 text-xs">{formatTime(session.updatedAt)}</span>
                        </div>
                        <p className="text-slate-400 text-xs mb-1 truncate">{itemNames}</p>
                        <div className="flex items-center gap-3 flex-wrap">
                          {session.leadPhone && (
                            <div className="flex items-center gap-1.5">
                              <Phone size={11} className="text-slate-500" />
                              <span className="text-slate-300 text-xs font-mono">{session.leadPhone}</span>
                            </div>
                          )}
                          {session.leadEmail && (
                            <span className="text-slate-500 text-xs">{session.leadEmail}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-amber-400 font-bold text-sm">₹{cartValue.toLocaleString()}</p>
                          <p className="text-slate-500 text-xs">cart value</p>
                        </div>
                        <button
                          onClick={() => handleWhatsApp(session)}
                          disabled={sending[session.id] || sent[session.id]}
                          id={`whatsapp-btn-${session.id}`}
                          className="btn-whatsapp flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs font-semibold disabled:opacity-60"
                        >
                          {sending[session.id] ? (
                            <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          ) : (
                            <MessageCircle size={14} />
                          )}
                          {sent[session.id] ? 'Sent ✓' : sending[session.id] ? 'Sending...' : 'WhatsApp'}
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          )}

          {/* REVENUE RECOVERY */}
          {activeSection === 'revenue' && (
            <div className="space-y-4">
              <div className="glass rounded-2xl p-6">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-white font-bold flex items-center gap-2">
                    <BarChart2 size={18} className="text-violet-400" />
                    Weekly Revenue (Mock)
                  </h2>
                  <div className="flex items-center gap-1.5 text-emerald-400 text-sm font-semibold">
                    <ArrowUpRight size={14} />
                    +18.4% vs last week
                  </div>
                </div>
                <p className="text-slate-400 text-sm mb-1">Total Firestore Revenue (Completed Orders)</p>
                <p className="text-4xl font-black text-white" style={{ fontFamily: 'Urbanist, sans-serif' }}>
                  ₹{totalRevenue.toLocaleString() || REVENUE_DATA.reduce((s, d) => s + d.amount, 0).toLocaleString()}
                </p>
                <MiniBarChart data={REVENUE_DATA} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { label: 'WhatsApp Sent', value: Object.keys(sent).length.toString(), color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                  { label: 'Carts Recovered', value: '0', color: 'text-blue-400', bg: 'bg-blue-500/10' },
                  { label: 'Total Firestore Docs', value: sessions.length.toString(), color: 'text-violet-400', bg: 'bg-violet-500/10' },
                ].map(({ label, value, color, bg }) => (
                  <div key={label} className={`glass-light rounded-2xl p-5 ${bg} border border-white/5`}>
                    <p className={`text-3xl font-black ${color} mb-1`} style={{ fontFamily: 'Urbanist, sans-serif' }}>{value}</p>
                    <p className="text-slate-400 text-sm">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
