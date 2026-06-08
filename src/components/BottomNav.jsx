import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Home, Package, Wrench, User } from 'lucide-react'

const tabs = [
  { to: '/', icon: Home, label: 'Home', id: 'tab-home' },
  { to: '/products', icon: Package, label: 'Parts', id: 'tab-parts' },
  { to: '/checkout', icon: Wrench, label: 'Book', id: 'tab-book' },
  { to: '/admin-login', icon: User, label: 'Account', id: 'tab-account' },
]

export default function BottomNav() {
  const location = useLocation()

  // Hide bottom nav on admin pages
  if (location.pathname.startsWith('/admin')) return null

  return (
    <nav className="bottom-nav md:hidden fixed bottom-0 left-0 right-0 z-30 glass flex items-center justify-around px-2 py-2 safe-area-inset-bottom">
      {tabs.map(({ to, icon: Icon, label, id }) => {
        const active = location.pathname === to
        return (
          <Link
            key={to}
            to={to}
            id={id}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-2xl transition-all duration-200 ${
              active
                ? 'text-blue-400'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <div className={`relative flex items-center justify-center w-6 h-6 ${active ? 'text-blue-400' : ''}`}>
              <Icon size={22} strokeWidth={active ? 2.5 : 1.8} />
              {active && (
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-blue-400 rounded-full" />
              )}
            </div>
            <span className={`text-[10px] font-semibold ${active ? 'text-blue-400' : 'text-slate-500'}`}>{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
