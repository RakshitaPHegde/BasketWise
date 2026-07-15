import React, { createContext, useContext, useEffect, useState } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

// Point this at your Express API. Falls back to mock auth if the
// backend isn't running, so the UI is fully demo-able standalone.
const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('gs_token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem('gs_user')
    if (token && savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [token])

  async function login(email, password, rememberMe) {
    try {
      const { data } = await axios.post(`${API_BASE}/auth/login`, { email, password })
      persist(data.token, data.user, rememberMe)
      return { success: true }
    } catch (err) {
      return {
        success: false,
        error: err.response?.data?.message || 'Invalid email or password',
      }
    }
  }

  async function signup(name, email, password) {
    try {
      const { data } = await axios.post(`${API_BASE}/auth/signup`, { name, email, password })
      persist(data.token, data.user, true)
      return { success: true }
    } catch (err) {
      return {
        success: false,
        error: err.response?.data?.message || 'Unable to create account',
      }
    }
  }

  function loginAsDemo() {
    persist('demo.jwt.token', { id: 'demo', name: 'Demo Shopper', email: 'demo@basket.app' }, false)
  }

  function persist(tok, usr, rememberMe) {
    setToken(tok)
    setUser(usr)
    const storage = rememberMe ? localStorage : sessionStorage
    localStorage.setItem('gs_token', tok)
    localStorage.setItem('gs_user', JSON.stringify(usr))
  }

  function logout() {
    localStorage.removeItem('gs_token')
    localStorage.removeItem('gs_user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout, loginAsDemo, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
