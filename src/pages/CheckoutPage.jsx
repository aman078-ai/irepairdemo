import React, { useState } from 'react'
import { User, Phone, Mail, ArrowRight, CheckCircle, ShoppingBag, Lock, Sparkles, Zap, WifiOff } from 'lucide-react'
import { useCart } from '../context/CartContext'

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 ml-2">
      {[0, 1, 2].map(i => (
        <span key={i} className="typing-dot w-1.5 h-1.5 bg-white/60 rounded-full inline-block" />
      ))}
    </span>
  )
}

const STEPS = ['Contact', 'Cart Review', 'Confirm']

export default function CheckoutPage() {
  const { cartItems, totalPrice, clearCart, updateLeadInFirestore, markOrderComplete, fbStatus } = useCart()
  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [done, setDone] = useState(false)
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({ name: '', phone: '', email: '' })

  const validate = () => {
    const e = {}
    if (!form.name.trim() || form.name.trim().length < 2) e.name = 'Please enter your full name'
    if (!form.phone.match(/^[6-9]\d{9}$/)) e.phone = 'Enter a valid 10-digit Indian mobile number'
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Enter a valid email address'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate() || submitting) return
    setSubmitting(true)

    // Fire Firebase write — it has its own 5s timeout internally
    // We wait max 3 seconds then move on regardless
    const timer = setTimeout(() => {
      setSubmitting(false)
      setStep(1)
    }, 3000)

    await updateLeadInFirestore({
      leadName: form.name,
      leadPhone: form.phone,
      leadEmail: form.email,
    })

    clearTimeout(timer)
    setSubmitting(false)
    setStep(1)
  }

  const handleConfirm = async () => {
    if (confirming) return
    setConfirming(true)
    markOrderComplete() // fire and forget
    await new Promise(r => setTimeout(r, 1500)) // brief UX delay
    setConfirming(false)
    setDone(true)
    clearCart()
  }

  if (done) {
    return (
      <main className="min-h-screen pt-20 pb-28 md:pb-10 flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
            <CheckCircle size={48} className="text-emerald-400" strokeWidth={1.5} />
          </div>
          <h1 className="text-3xl font-black text-white mb-3" style={{ fontFamily: 'Urbanist, sans-serif' }}>
            Order Confirmed! 🎉
          </h1>
          <p className="text-slate-400 mb-2">
            Thank you, <span className="text-white font-semibold">{form.name}</span>!
          </p>
          <p className="text-slate-500 text-sm mb-8">
            We'll contact you on <span className="text-white font-semibold">+91 {form.phone}</span> within 30 minutes.
          </p>
          <div className="glass-light rounded-2xl p-4 text-left mb-6">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-400">Order ID</span>
              <span className="text-white font-mono font-semibold">IRM-{Date.now().toString().slice(-8)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Estimated Arrival</span>
              <span className="text-emerald-400 font-semibold">Today, within 90 mins</span>
            </div>
          </div>
          <a href="/" className="btn-primary relative z-10 inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl text-white font-semibold">
            Back to Home
          </a>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen pt-20 pb-28 md:pb-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-black text-white mb-2" style={{ fontFamily: 'Urbanist, sans-serif' }}>Complete Your Order</h1>
        <p className="text-slate-400 text-sm">Secure checkout · Real-time Firebase sync</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-center gap-2 mb-10">
        {STEPS.map((s, i) => (
          <React.Fragment key={s}>
            <div className={`flex items-center gap-2 ${i <= step ? 'opacity-100' : 'opacity-40'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                i < step ? 'bg-emerald-500 text-white' : i === step ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-400'
              }`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className={`text-sm font-medium hidden sm:block ${i === step ? 'text-white' : 'text-slate-500'}`}>{s}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`h-px w-12 sm:w-20 ${i < step ? 'bg-emerald-500' : 'bg-slate-700'} transition-all`} />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="lg:grid lg:grid-cols-5 lg:gap-8">
        {/* Form area */}
        <div className="lg:col-span-3">
          {step === 0 && (
            <div className="glass rounded-3xl p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-2xl bg-blue-500/20 flex items-center justify-center">
                  <User size={18} className="text-blue-400" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Quick Contact</h2>
                  <p className="text-xs text-slate-400">Your details are saved securely</p>
                </div>
              </div>

              {/* Smart save note */}
              <div className="glass-light rounded-2xl p-4 flex items-start gap-3 mb-6 border border-blue-500/10">
                <Sparkles size={16} className="text-blue-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-slate-300 leading-relaxed">
                  <span className="text-white font-semibold">Smart Save: </span>
                  Entering your details enables abandoned cart recovery and saves your order progress.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5" id="checkout-form">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2" htmlFor="checkout-name">Full Name *</label>
                  <div className="relative">
                    <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      id="checkout-name"
                      type="text"
                      placeholder="Aman Ziyan"
                      value={form.name}
                      onChange={e => { setForm(f => ({ ...f, name: e.target.value })); setErrors(er => ({ ...er, name: '' })) }}
                      className={`input-field w-full pl-11 pr-4 py-3.5 rounded-2xl text-white text-sm placeholder:text-slate-600 ${errors.name ? 'border-red-500/60' : ''}`}
                    />
                  </div>
                  {errors.name && <p className="text-red-400 text-xs mt-1.5">{errors.name}</p>}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2" htmlFor="checkout-phone">Mobile Number *</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-medium">+91</span>
                    <Phone size={16} className="absolute left-14 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      id="checkout-phone"
                      type="tel"
                      placeholder="9876543210"
                      value={form.phone}
                      onChange={e => { setForm(f => ({ ...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })); setErrors(er => ({ ...er, phone: '' })) }}
                      className={`input-field w-full pl-20 pr-4 py-3.5 rounded-2xl text-white text-sm placeholder:text-slate-600 ${errors.phone ? 'border-red-500/60' : ''}`}
                    />
                  </div>
                  {errors.phone && <p className="text-red-400 text-xs mt-1.5">{errors.phone}</p>}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2" htmlFor="checkout-email">Email Address *</label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      id="checkout-email"
                      type="email"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={e => { setForm(f => ({ ...f, email: e.target.value })); setErrors(er => ({ ...er, email: '' })) }}
                      className={`input-field w-full pl-11 pr-4 py-3.5 rounded-2xl text-white text-sm placeholder:text-slate-600 ${errors.email ? 'border-red-500/60' : ''}`}
                    />
                  </div>
                  {errors.email && <p className="text-red-400 text-xs mt-1.5">{errors.email}</p>}
                </div>

                {/* Firebase status inline indicator */}
                {submitting && (
                  <div className="flex items-center gap-2 text-blue-400 text-xs p-3 rounded-xl bg-blue-500/8 border border-blue-500/15">
                    <div className="w-3 h-3 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin flex-shrink-0" />
                    Saving your details...
                  </div>
                )}
                {!submitting && fbStatus === 'synced' && step === 0 && (
                  <div className="flex items-center gap-2 text-emerald-400 text-xs p-3 rounded-xl bg-emerald-500/8">
                    <CheckCircle size={13} />
                    Saved successfully
                  </div>
                )}
                {!submitting && fbStatus === 'error' && (
                  <div className="flex items-center gap-2 text-amber-400 text-xs p-3 rounded-xl bg-amber-500/8">
                    <WifiOff size={13} />
                    Offline mode — your order will still go through
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  id="checkout-submit-btn"
                  className="btn-primary relative z-10 w-full py-4 rounded-2xl text-white font-bold flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-wait"
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Saving...
                      <TypingDots />
                    </>
                  ) : (
                    <><span>Continue</span><ArrowRight size={16} /></>
                  )}
                </button>
              </form>

              <div className="flex items-center justify-center gap-2 mt-5">
                <Lock size={12} className="text-slate-600" />
                <p className="text-xs text-slate-600">256-bit SSL · GDPR compliant · Firebase secured</p>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="glass rounded-3xl p-6 sm:p-8">
              <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <ShoppingBag size={18} className="text-blue-400" />
                Review Your Cart
              </h2>
              <p className="text-xs text-slate-500 mb-5">Confirm your items before placing the order</p>

              {cartItems.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingBag size={32} className="text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-400">Your cart is empty.</p>
                </div>
              ) : (
                <div className="space-y-3 mb-6">
                  {cartItems.map(item => (
                    <div key={item.id} className="glass-light rounded-2xl p-4 flex gap-3">
                      <img src={item.image} alt={item.name} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-white leading-tight truncate">{item.name}</h3>
                        <p className="text-xs text-slate-400 mt-0.5">Qty: {item.quantity}</p>
                      </div>
                      <span className="text-white font-bold text-sm flex-shrink-0">₹{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={handleConfirm}
                disabled={confirming || cartItems.length === 0}
                id="confirm-order-btn"
                className="btn-primary relative z-10 w-full py-4 rounded-2xl text-white font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {confirming ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Placing Order...</>
                ) : (
                  <>Confirm Order — ₹{Math.round(totalPrice * 1.18).toLocaleString()} (incl. GST) <ArrowRight size={16} /></>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Order summary sidebar */}
        <div className="lg:col-span-2 mt-6 lg:mt-0">
          <div className="glass rounded-3xl p-6 sticky top-20">
            <h3 className="font-bold text-white mb-4">Order Summary</h3>
            {cartItems.length === 0 ? (
              <div className="text-center py-6">
                <ShoppingBag size={24} className="text-slate-600 mx-auto mb-2" />
                <p className="text-slate-500 text-sm">No items in cart</p>
              </div>
            ) : (
              <>
                <div className="space-y-2 mb-4">
                  {cartItems.map(item => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-slate-400 truncate mr-2">{item.name} ×{item.quantity}</span>
                      <span className="text-white font-medium flex-shrink-0">₹{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-white/8 pt-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Subtotal</span>
                    <span className="text-white">₹{totalPrice.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Delivery</span>
                    <span className="text-emerald-400 font-medium">Free</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">GST (18%)</span>
                    <span className="text-white">₹{Math.round(totalPrice * 0.18).toLocaleString()}</span>
                  </div>
                  <div className="border-t border-white/8 pt-2 flex justify-between font-bold">
                    <span className="text-white">Total</span>
                    <span className="text-white text-lg">₹{Math.round(totalPrice * 1.18).toLocaleString()}</span>
                  </div>
                </div>
              </>
            )}
            <div className="mt-4 p-3 rounded-2xl bg-blue-500/8 border border-blue-500/15 flex items-center gap-2">
              <Zap size={12} className="text-blue-400" />
              <p className="text-blue-300/70 text-xs">
                {fbStatus === 'synced' ? '✓ Synced to Firebase' :
                 fbStatus === 'error' ? 'Offline mode — data saved locally' :
                 'Firebase Firestore powered'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
