import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Shield, Truck, Star, Wrench, Package, ChevronRight, Zap, Clock, CheckCircle, Phone } from 'lucide-react'

const stats = [
  { value: '50,000+', label: 'Repairs Done' },
  { value: '4.9★', label: 'Average Rating' },
  { value: '120+', label: 'Cities Covered' },
  { value: '98%', label: 'Customer Satisfaction' },
]

const features = [
  { icon: Shield, title: '6-Month Warranty', desc: 'Every repair backed by our quality guarantee', color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { icon: Clock, title: '90-Min Express', desc: 'Most repairs completed in under 90 minutes', color: 'text-violet-400', bg: 'bg-violet-500/10' },
  { icon: Truck, title: 'Doorstep Service', desc: 'Certified technicians come to you', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { icon: CheckCircle, title: 'OEM Quality Parts', desc: 'Genuine & premium grade components only', color: 'text-amber-400', bg: 'bg-amber-500/10' },
]

const brands = ['Apple', 'Samsung', 'OnePlus', 'Xiaomi', 'Realme', 'Vivo', 'Oppo', 'Google']

const reviews = [
  { name: 'Priya Sharma', city: 'Mumbai', rating: 5, text: 'Got my iPhone 14 screen replaced in 45 minutes. Quality is identical to original. Highly recommend!', avatar: 'PS' },
  { name: 'Rahul Verma', city: 'Delhi', rating: 5, text: 'Amazing service! The technician was on time and very professional. Battery replacement done perfectly.', avatar: 'RV' },
  { name: 'Ananya Iyer', city: 'Bangalore', rating: 5, text: 'iRepairMe saved my phone. The doorstep service is a game changer. Will use again!', avatar: 'AI' },
]

function AnimatedCounter({ target }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const numericTarget = parseInt(target.replace(/\D/g, ''))
  const suffix = target.replace(/[0-9,]/g, '')

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          let start = 0
          const step = numericTarget / 40
          const timer = setInterval(() => {
            start += step
            if (start >= numericTarget) {
              setCount(numericTarget)
              clearInterval(timer)
            } else {
              setCount(Math.floor(start))
            }
          }, 30)
          observer.disconnect()
        }
      },
      { threshold: 0.5 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [numericTarget])

  return (
    <span ref={ref}>
      {count >= 1000 ? count.toLocaleString() : count}{suffix}
    </span>
  )
}

export default function HomePage() {
  return (
    <main className="min-h-screen hero-bg">
      {/* Hero Section */}
      <section className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="lg:grid lg:grid-cols-2 lg:gap-16 lg:items-center">
          {/* Left content */}
          <div className="fade-in-up">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 glass-light rounded-full px-4 py-1.5 mb-6">
              <span className="w-2 h-2 bg-emerald-400 rounded-full live-dot" />
              <span className="text-xs font-medium text-slate-300">Trusted by 50,000+ customers across India</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-tight text-white mb-6" style={{ fontFamily: 'Urbanist, sans-serif' }}>
              India's Most Trusted
              <br />
              <span className="gradient-text">Mobile Repair.</span>
              <br />
              <span className="text-slate-300 text-3xl sm:text-4xl lg:text-5xl font-bold">Now at Your Doorstep.</span>
            </h1>

            <p className="text-slate-400 text-lg mb-8 leading-relaxed max-w-lg">
              Premium quality repairs, OEM spare parts, and certified technicians — all at your convenience. No hassle, no waiting.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mb-10">
              <Link
                to="/checkout"
                id="hero-book-repair"
                className="btn-primary relative z-10 inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl text-white font-semibold text-base shadow-2xl"
              >
                <Wrench size={18} />
                Book a Repair
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/products"
                id="hero-shop-parts"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl text-slate-300 font-semibold text-base glass-light hover:bg-slate-700/60 transition-all"
              >
                <Package size={18} />
                Shop Parts
              </Link>
            </div>

            {/* Quick actions for mobile */}
            <div className="md:hidden grid grid-cols-2 gap-3 mb-8">
              <Link to="/checkout" className="glass-light rounded-2xl p-4 flex flex-col gap-2 hover:bg-slate-800/60 transition-all">
                <Wrench size={22} className="text-blue-400" />
                <span className="text-sm font-semibold text-white">Book Repair</span>
                <span className="text-xs text-slate-400">Same day service</span>
              </Link>
              <Link to="/products" className="glass-light rounded-2xl p-4 flex flex-col gap-2 hover:bg-slate-800/60 transition-all">
                <Package size={22} className="text-violet-400" />
                <span className="text-sm font-semibold text-white">Shop Parts</span>
                <span className="text-xs text-slate-400">OEM quality parts</span>
              </Link>
            </div>

            {/* Social proof */}
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {['A', 'R', 'P', 'M'].map((l, i) => (
                  <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 border-2 border-slate-900 flex items-center justify-center text-xs font-bold text-white">
                    {l}
                  </div>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} size={14} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">4.9/5 from 12,000+ reviews</p>
              </div>
            </div>
          </div>

          {/* Right: Hero Visual */}
          <div className="hidden lg:block relative mt-12 lg:mt-0">
            <div className="relative w-full aspect-square max-w-lg mx-auto">
              {/* Background glow */}
              <div className="absolute inset-0 rounded-3xl blue-glow opacity-40" style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)' }} />
              
              {/* Main card */}
              <div className="glass rounded-3xl overflow-hidden h-full flex flex-col">
                <div className="bg-gradient-to-br from-blue-600/20 to-violet-600/10 p-8 flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center blue-glow">
                      <Zap size={40} fill="white" className="text-white" />
                    </div>
                    <h3 className="text-2xl font-black text-white mb-2" style={{ fontFamily: 'Urbanist, sans-serif' }}>Express Repair</h3>
                    <p className="text-slate-400 text-sm">Ready in 90 minutes</p>
                  </div>
                </div>

                {/* Info tiles */}
                <div className="grid grid-cols-2 gap-px bg-white/5 border-t border-white/8">
                  <div className="p-4 bg-slate-900/80">
                    <p className="text-blue-400 font-bold text-xl">₹299</p>
                    <p className="text-slate-400 text-xs">Starting price</p>
                  </div>
                  <div className="p-4 bg-slate-900/80">
                    <p className="text-emerald-400 font-bold text-xl">Live</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full live-dot" />
                      <p className="text-slate-400 text-xs">Tracking enabled</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating badges */}
              <div className="absolute -top-4 -right-4 glass-light rounded-2xl px-3 py-2 flex items-center gap-2">
                <Shield size={14} className="text-emerald-400" />
                <span className="text-xs font-semibold text-white">6-Month Warranty</span>
              </div>
              <div className="absolute -bottom-4 -left-4 glass-light rounded-2xl px-3 py-2 flex items-center gap-2">
                <Star size={14} className="text-amber-400 fill-amber-400" />
                <span className="text-xs font-semibold text-white">4.9 Rating</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="glass rounded-3xl p-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl lg:text-4xl font-black gradient-text mb-1" style={{ fontFamily: 'Urbanist, sans-serif' }}>
                  <AnimatedCounter target={stat.value} />
                </div>
                <p className="text-slate-400 text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-black text-white mb-3" style={{ fontFamily: 'Urbanist, sans-serif' }}>
            Why Choose <span className="gradient-text">iRepairMe</span>?
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">We've redefined mobile repair — faster, more reliable, and completely transparent.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map(({ icon: Icon, title, desc, color, bg }, i) => (
            <div key={i} className="glass-light rounded-3xl p-6 card-hover">
              <div className={`w-12 h-12 ${bg} rounded-2xl flex items-center justify-center mb-4`}>
                <Icon size={24} className={color} />
              </div>
              <h3 className="text-white font-bold mb-2">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Brand logos */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <p className="text-center text-slate-500 text-sm font-medium mb-8 uppercase tracking-widest">We repair all major brands</p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          {brands.map((brand, i) => (
            <div key={i} className="glass-light rounded-2xl px-5 py-2.5 text-slate-400 text-sm font-semibold hover:text-white hover:border-blue-500/30 transition-all cursor-default">
              {brand}
            </div>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-black text-white mb-3" style={{ fontFamily: 'Urbanist, sans-serif' }}>
            Loved by <span className="gradient-text">Customers</span>
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {reviews.map(({ name, city, rating, text, avatar }, i) => (
            <div key={i} className="glass-light rounded-3xl p-6 card-hover">
              <div className="flex items-center gap-1 mb-4">
                {Array.from({ length: rating }).map((_, s) => (
                  <Star key={s} size={14} className="text-amber-400 fill-amber-400" />
                ))}
              </div>
              <p className="text-slate-300 text-sm leading-relaxed mb-5">"{text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-xs font-bold text-white">
                  {avatar}
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">{name}</p>
                  <p className="text-slate-500 text-xs">{city}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto mb-20 md:mb-4">
        <div className="relative overflow-hidden rounded-3xl" style={{ background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 50%, #3b82f6 100%)' }}>
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 70% 50%, white 0%, transparent 60%)' }} />
          <div className="relative p-10 lg:p-16 text-center">
            <h2 className="text-3xl lg:text-5xl font-black text-white mb-4" style={{ fontFamily: 'Urbanist, sans-serif' }}>
              Ready to Fix Your Phone?
            </h2>
            <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
              Book a repair now and get your device back in perfect condition — same day guarantee.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/checkout"
                id="cta-book-repair"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-white text-blue-700 font-bold text-base hover:bg-blue-50 transition-all"
              >
                <Phone size={18} />
                Book a Repair Now
              </Link>
              <Link
                to="/products"
                id="cta-shop-parts"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-white/15 text-white font-semibold text-base hover:bg-white/25 transition-all"
              >
                Browse Spare Parts
                <ChevronRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
