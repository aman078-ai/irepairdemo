import React, { useState } from 'react'
import { ShoppingCart, Star, Shield, Truck, Zap, ChevronRight, Check, Package, ArrowLeft } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { Link } from 'react-router-dom'

const PRODUCT = {
  id: 'iphone-13pm-screen',
  name: 'iPhone 13 Pro Max Screen Replacement',
  brand: 'Apple',
  price: 4500,
  originalPrice: 5999,
  rating: 4.9,
  reviews: 847,
  image: 'https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=600&q=80',
  badge: 'Best Seller',
  sku: 'IRM-APL-13PM-SCR',
  highlights: [
    'OLED True Tone Display – Original Grade A quality',
    '120Hz ProMotion technology supported',
    'Touch ID & Face ID fully functional after install',
    'Includes all installation tools',
    'Professional installation guide included',
  ],
  specs: [
    { label: 'Compatibility', value: 'iPhone 13 Pro Max (A2484, A2641, A2643, A2645)' },
    { label: 'Panel Type', value: 'OLED Super Retina XDR' },
    { label: 'Resolution', value: '2778 × 1284 px @ 458 ppi' },
    { label: 'Brightness', value: '1200 nits peak (HDR)' },
    { label: 'Warranty', value: '6 months replacement guarantee' },
    { label: 'In-Stock', value: 'Ships within 24 hours' },
  ],
}

const MORE_PRODUCTS = [
  { id: 'iphone-13-screen', name: 'iPhone 13 Screen', price: 3200, image: 'https://images.unsplash.com/photo-1591337676887-a217a6970a8a?w=300&q=80', brand: 'Apple' },
  { id: 'iphone-14-battery', name: 'iPhone 14 Battery', price: 1800, image: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=300&q=80', brand: 'Apple' },
  { id: 'samsung-s23-screen', name: 'Samsung S23 Screen', price: 5200, image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300&q=80', brand: 'Samsung' },
  { id: 'oneplus-12-battery', name: 'OnePlus 12 Battery', price: 1400, image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=300&q=80', brand: 'OnePlus' },
]

function AddToCartButton({ product }) {
  const { addToCart } = useCart()
  const [state, setState] = useState('idle') // idle | success

  const handleClick = () => {
    if (state !== 'idle') return
    addToCart(product)
    setState('success')
    setTimeout(() => setState('idle'), 2500)
  }

  return (
    <button
      onClick={handleClick}
      id={`add-to-cart-${product.id}`}
      disabled={state === 'success'}
      className={`relative z-10 flex-1 flex items-center justify-center gap-2.5 py-4 rounded-2xl font-bold text-base transition-all duration-300 ${
        state === 'success'
          ? 'bg-emerald-500 text-white scale-[0.98]'
          : 'btn-primary text-white'
      }`}
    >
      {state === 'success' ? (
        <>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="flex-shrink-0">
            <circle cx="10" cy="10" r="10" fill="rgba(255,255,255,0.2)" />
            <polyline
              points="5,10 8.5,13.5 15,7"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="check-animate"
              style={{ strokeDasharray: 20, strokeDashoffset: 20, animation: 'check-draw 0.4s ease-out 0.1s forwards' }}
            />
          </svg>
          Added to Cart!
        </>
      ) : (
        <>
          <ShoppingCart size={20} />
          Add to Cart — ₹{product.price.toLocaleString()}
        </>
      )}
    </button>
  )
}

function SmallAddToCart({ product }) {
  const { addToCart } = useCart()
  const [added, setAdded] = useState(false)

  const handleClick = () => {
    addToCart(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <button
      onClick={handleClick}
      id={`small-add-to-cart-${product.id}`}
      className={`w-full mt-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
        added ? 'bg-emerald-500 text-white' : 'btn-primary relative z-10 text-white'
      }`}
    >
      {added ? '✓ Added!' : 'Add to Cart'}
    </button>
  )
}

export default function ProductPage() {
  const [activeTab, setActiveTab] = useState('highlights')
  const [selectedImg] = useState(PRODUCT.image)

  return (
    <main className="min-h-screen pt-20 pb-28 md:pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link to="/" className="hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft size={14} />
          Home
        </Link>
        <ChevronRight size={14} />
        <span>iPhone Parts</span>
        <ChevronRight size={14} />
        <span className="text-slate-300">Screen Replacement</span>
      </div>

      <div className="lg:grid lg:grid-cols-2 lg:gap-12">
        {/* Left: Product Images */}
        <div className="mb-8 lg:mb-0">
          <div className="relative overflow-hidden rounded-3xl glass mb-4 aspect-square flex items-center justify-center">
            <img
              src={selectedImg}
              alt={PRODUCT.name}
              className="w-full h-full object-cover"
            />
            {/* Best seller badge */}
            <div className="absolute top-4 left-4 bg-gradient-to-r from-amber-500 to-amber-400 text-black text-xs font-bold px-3 py-1.5 rounded-full">
              {PRODUCT.badge}
            </div>
            {/* Discount badge */}
            <div className="absolute top-4 right-4 glass text-emerald-400 text-xs font-bold px-3 py-1.5 rounded-full border border-emerald-500/30">
              25% OFF
            </div>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: Shield, label: '6-Month Warranty', color: 'text-blue-400' },
              { icon: Truck, label: '24hr Dispatch', color: 'text-emerald-400' },
              { icon: Zap, label: 'Pro Installation', color: 'text-amber-400' },
            ].map(({ icon: Icon, label, color }, i) => (
              <div key={i} className="glass-light rounded-2xl p-3 text-center">
                <Icon size={20} className={`${color} mx-auto mb-1`} />
                <p className="text-slate-400 text-xs font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Product Details */}
        <div>
          {/* Brand & SKU */}
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs font-semibold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full">{PRODUCT.brand}</span>
            <span className="text-xs text-slate-600 font-mono">SKU: {PRODUCT.sku}</span>
          </div>

          {/* Title */}
          <h1 className="text-2xl sm:text-3xl font-black text-white mb-4 leading-tight" style={{ fontFamily: 'Urbanist, sans-serif' }}>
            {PRODUCT.name}
          </h1>

          {/* Rating */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={16} className={i < Math.floor(PRODUCT.rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-600'} />
              ))}
            </div>
            <span className="text-amber-400 font-bold text-sm">{PRODUCT.rating}</span>
            <span className="text-slate-500 text-sm">({PRODUCT.reviews.toLocaleString()} verified reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-4xl font-black text-white" style={{ fontFamily: 'Urbanist, sans-serif' }}>
              ₹{PRODUCT.price.toLocaleString()}
            </span>
            <span className="text-slate-500 text-xl line-through">₹{PRODUCT.originalPrice.toLocaleString()}</span>
            <span className="text-emerald-400 text-sm font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-lg">
              Save ₹{(PRODUCT.originalPrice - PRODUCT.price).toLocaleString()}
            </span>
          </div>

          {/* CTA row */}
          <div className="flex gap-3 mb-8">
            <AddToCartButton product={PRODUCT} />
            <Link
              to="/checkout"
              id="buy-now-btn"
              className="px-6 py-4 rounded-2xl glass-light text-white font-semibold text-sm flex items-center gap-2 hover:bg-slate-700/60 transition-all"
            >
              Book Install
            </Link>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-5 glass-light rounded-2xl p-1.5">
            {['highlights', 'specs'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                id={`tab-${tab}`}
                className={`flex-1 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${
                  activeTab === tab
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab === 'highlights' ? 'Highlights' : 'Specifications'}
              </button>
            ))}
          </div>

          {/* Tab content */}
          {activeTab === 'highlights' ? (
            <ul className="space-y-3">
              {PRODUCT.highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check size={11} className="text-blue-400" />
                  </div>
                  <span className="text-slate-300 text-sm leading-relaxed">{h}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="space-y-2">
              {PRODUCT.specs.map(({ label, value }, i) => (
                <div key={i} className="flex justify-between items-start py-2.5 border-b border-white/5 last:border-0">
                  <span className="text-slate-500 text-sm">{label}</span>
                  <span className="text-slate-200 text-sm font-medium text-right max-w-xs">{value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* More Products */}
      <section className="mt-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-black text-white" style={{ fontFamily: 'Urbanist, sans-serif' }}>
            You May Also Need
          </h2>
          <button className="text-blue-400 text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
            View All <ChevronRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {MORE_PRODUCTS.map(product => (
            <div key={product.id} className="glass-light rounded-3xl overflow-hidden card-hover">
              <div className="aspect-square overflow-hidden">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-4">
                <span className="text-xs text-blue-400 font-medium">{product.brand}</span>
                <h3 className="text-sm font-semibold text-white mt-1 mb-1 leading-tight">{product.name}</h3>
                <p className="text-white font-bold">₹{product.price.toLocaleString()}</p>
                <SmallAddToCart product={product} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
