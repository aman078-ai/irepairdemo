import React, { createContext, useContext, useState, useCallback, useRef } from 'react'
import { db } from '../firebase'
import { collection, addDoc, updateDoc, serverTimestamp } from 'firebase/firestore'

const CartContext = createContext(null)

function getSessionId() {
  let id = sessionStorage.getItem('irm_session_id')
  if (!id) {
    id = 'sess_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9)
    sessionStorage.setItem('irm_session_id', id)
  }
  return id
}

// Wrap any Firebase promise with a max timeout so it NEVER blocks the UI
function withTimeout(promise, ms = 5000) {
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Firebase timeout')), ms)
  )
  return Promise.race([promise, timeout])
}

// Fire-and-forget Firebase write — never awaited by the UI
function fireAndForget(fn) {
  fn().catch(err => console.warn('[Firebase background write failed]', err.message))
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([])
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [adminUser, setAdminUser] = useState(null)
  const [fbStatus, setFbStatus] = useState('idle') // 'idle' | 'syncing' | 'synced' | 'error'
  const sessionDocRef = useRef(null)
  const sessionId = useRef(getSessionId())

  // ─── Background session sync (never blocks UI) ────────────────────────────
  const syncSessionToFirestore = useCallback((items) => {
    fireAndForget(async () => {
      if (!sessionDocRef.current) {
        const docRef = await withTimeout(
          addDoc(collection(db, 'live_sessions'), {
            sessionId: sessionId.current,
            cartItems: items.map(i => ({
              id: i.id,
              name: i.name,
              brand: i.brand || '',
              price: i.price,
              quantity: i.quantity,
              image: i.image || '',
            })),
            status: 'browsing',
            page: 'Product Page',
            device: /Mobile|Android|iPhone/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            leadCaptured: false,
            leadName: null,
            leadPhone: null,
            leadEmail: null,
          })
        )
        sessionDocRef.current = docRef
      } else {
        await withTimeout(
          updateDoc(sessionDocRef.current, {
            cartItems: items.map(i => ({
              id: i.id,
              name: i.name,
              brand: i.brand || '',
              price: i.price,
              quantity: i.quantity,
              image: i.image || '',
            })),
            updatedAt: serverTimestamp(),
          })
        )
      }
    })
  }, [])

  // ─── Lead capture — awaited (but with 5s timeout safety net) ─────────────
  const updateLeadInFirestore = useCallback(async (leadData) => {
    setFbStatus('syncing')
    try {
      const payload = {
        status: 'abandoned',
        leadCaptured: true,
        updatedAt: serverTimestamp(),
        leadName: leadData.leadName || null,
        leadPhone: leadData.leadPhone || null,
        leadEmail: leadData.leadEmail || null,
      }

      if (!sessionDocRef.current) {
        const docRef = await withTimeout(
          addDoc(collection(db, 'live_sessions'), {
            sessionId: sessionId.current,
            cartItems: cartItems.map(i => ({
              id: i.id, name: i.name, brand: i.brand || '',
              price: i.price, quantity: i.quantity, image: i.image || '',
            })),
            page: 'Checkout',
            device: /Mobile|Android|iPhone/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop',
            createdAt: serverTimestamp(),
            ...payload,
          })
        )
        sessionDocRef.current = docRef
      } else {
        await withTimeout(updateDoc(sessionDocRef.current, payload))
      }
      setFbStatus('synced')
    } catch (err) {
      console.warn('[Firebase lead write failed]', err.message)
      setFbStatus('error') // Gracefully degrade — UI still proceeds
    }
  }, [cartItems])

  // ─── Mark order complete ──────────────────────────────────────────────────
  const markOrderComplete = useCallback(async () => {
    if (!sessionDocRef.current) return
    fireAndForget(async () => {
      await withTimeout(
        updateDoc(sessionDocRef.current, {
          status: 'completed',
          updatedAt: serverTimestamp(),
        })
      )
    })
  }, [])

  // ─── Cart actions (UI state updates are synchronous — Firebase is background) ─
  const addToCart = useCallback((product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id)
      const next = existing
        ? prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...prev, { ...product, quantity: 1 }]
      syncSessionToFirestore(next) // fire and forget
      return next
    })
    setIsDrawerOpen(true)
  }, [syncSessionToFirestore])

  const removeFromCart = useCallback((productId) => {
    setCartItems(prev => {
      const next = prev.filter(item => item.id !== productId)
      syncSessionToFirestore(next)
      return next
    })
  }, [syncSessionToFirestore])

  const updateQuantity = useCallback((productId, quantity) => {
    setCartItems(prev => {
      const next = quantity <= 0
        ? prev.filter(item => item.id !== productId)
        : prev.map(item => item.id === productId ? { ...item, quantity } : item)
      syncSessionToFirestore(next)
      return next
    })
  }, [syncSessionToFirestore])

  const clearCart = useCallback(() => setCartItems([]), [])

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)

  const openDrawer = () => setIsDrawerOpen(true)
  const closeDrawer = () => setIsDrawerOpen(false)
  const login = (email) => { setIsAuthenticated(true); setAdminUser({ email }) }
  const logout = () => { setIsAuthenticated(false); setAdminUser(null) }

  return (
    <CartContext.Provider value={{
      cartItems, addToCart, removeFromCart, updateQuantity, clearCart,
      totalItems, totalPrice,
      isDrawerOpen, openDrawer, closeDrawer,
      isAuthenticated, adminUser, login, logout,
      updateLeadInFirestore, markOrderComplete,
      fbStatus,
      sessionId: sessionId.current,
    }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
