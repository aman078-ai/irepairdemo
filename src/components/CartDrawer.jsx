import React, { useEffect, useRef } from 'react'
import { X, Minus, Plus, ShoppingBag, Trash2, ArrowRight, Zap } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useNavigate } from 'react-router-dom'

export default function CartDrawer() {
  const { cartItems, isDrawerOpen, closeDrawer, totalItems, totalPrice, updateQuantity, removeFromCart } = useCart()
  const navigate = useNavigate()
  const drawerRef = useRef(null)

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') closeDrawer() }
    if (isDrawerOpen) document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isDrawerOpen, closeDrawer])

  useEffect(() => {
    document.body.style.overflow = isDrawerOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isDrawerOpen])

  if (!isDrawerOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
        onClick={closeDrawer}
      />

      {/* Drawer */}
      <aside
        ref={drawerRef}
        className="slide-in-right fixed right-0 top-0 h-full w-full sm:w-96 z-50 flex flex-col"
        style={{ background: 'linear-gradient(180deg, #0f172a 0%, #020617 100%)', borderLeft: '1px solid rgba(255,255,255,0.08)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-500/20 flex items-center justify-center">
              <ShoppingBag size={18} className="text-blue-400" />
            </div>
            <div>
              <h2 className="font-semibold text-white text-lg" style={{ fontFamily: 'Urbanist, sans-serif' }}>Your Cart</h2>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full live-dot" />
                <p className="text-xs text-slate-400">Live synced to Firebase</p>
              </div>
            </div>
          </div>
          <button
            onClick={closeDrawer}
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors"
            id="close-cart-drawer"
          >
            <X size={18} className="text-slate-400" />
          </button>
        </div>

        {/* Firebase sync badge */}
        <div className="mx-4 mt-3 px-3 py-2 rounded-xl bg-blue-500/8 border border-blue-500/15 flex items-center gap-2">
          <Zap size={12} className="text-blue-400 flex-shrink-0" />
          <p className="text-[11px] text-blue-300/80">Cart activity is being tracked in real-time</p>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 mt-2">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <div className="w-20 h-20 rounded-full bg-slate-800/60 flex items-center justify-center">
                <ShoppingBag size={32} className="text-slate-600" />
              </div>
              <div>
                <p className="text-slate-300 font-medium">Your cart is empty</p>
                <p className="text-slate-500 text-sm mt-1">Add parts or book a repair</p>
              </div>
              <button
                onClick={() => { closeDrawer(); navigate('/products') }}
                className="btn-primary relative z-10 px-6 py-2.5 rounded-xl text-white text-sm font-medium"
              >
                Browse Parts
              </button>
            </div>
          ) : (
            cartItems.map(item => (
              <div key={item.id} className="glass-light rounded-2xl p-4 fade-in-up">
                <div className="flex gap-3">
                  <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-slate-800">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-white leading-tight truncate">{item.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{item.brand}</p>
                    <p className="text-blue-400 font-bold mt-1">₹{item.price.toLocaleString()}</p>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-slate-600 hover:text-red-400 transition-colors flex-shrink-0"
                    id={`remove-cart-item-${item.id}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-2 bg-slate-800/80 rounded-xl p-1">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-7 h-7 rounded-lg bg-slate-700 hover:bg-slate-600 flex items-center justify-center transition-colors"
                      id={`decrease-qty-${item.id}`}
                    >
                      <Minus size={12} className="text-slate-300" />
                    </button>
                    <span className="text-white text-sm font-semibold w-6 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-7 h-7 rounded-lg bg-slate-700 hover:bg-slate-600 flex items-center justify-center transition-colors"
                      id={`increase-qty-${item.id}`}
                    >
                      <Plus size={12} className="text-slate-300" />
                    </button>
                  </div>
                  <span className="text-white font-bold">₹{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="p-4 border-t border-white/8 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-sm">Subtotal</span>
              <span className="text-white font-bold text-lg">₹{totalPrice.toLocaleString()}</span>
            </div>
            <button
              onClick={() => { closeDrawer(); navigate('/checkout') }}
              id="proceed-to-checkout"
              className="btn-primary relative z-10 w-full py-3.5 rounded-2xl text-white font-semibold flex items-center justify-center gap-2 text-sm"
            >
              Proceed to Checkout
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </aside>
    </>
  )
}
