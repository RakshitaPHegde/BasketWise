import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { testimonials } from '../data/mockData.js'
import Button from '../components/ui/Button.jsx'
import { Receipt, ShieldCheck, Quote } from 'lucide-react'

export default function Login() {
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showReset, setShowReset] = useState(false)
  const [error, setError] = useState('')
  const { login, signup, loginAsDemo } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const result = mode === 'login'
      ? await login(email, password, remember)
      : await signup(name, email, password)
    if (result.success) navigate('/')
    else setError(result.error || 'Something went wrong')
  }

  function handleDemo() {
    loginAsDemo()
    navigate('/')
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-paperdim">
      {/* Left: hero / stats / testimonials */}
      <div className="hidden lg:flex flex-col justify-between bg-forest text-paper p-12 relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-marigold/10" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-14">
            <div className="w-9 h-9 rounded bg-marigold flex items-center justify-center font-display font-bold text-ink">₹</div>
            <span className="font-display font-semibold text-lg">Basket</span>
          </div>
          <p className="text-[11px] uppercase tracking-widest text-marigold font-semibold mb-3">Weekly grocery ledger</p>
          <h1 className="font-display text-4xl font-semibold leading-tight max-w-md">
            Every basket, priced across every store, before you shop.
          </h1>
          <p className="mt-4 text-paper/70 max-w-md">
            Track prices across your regular stores, get buy-now/buy-later calls,
            and catch inflation spikes before they hit your basket.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-4 max-w-md font-mono">
            <div>
              <p className="text-2xl font-semibold text-marigold">20%</p>
              <p className="text-xs text-paper/60">avg. basket savings</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-marigold">50+</p>
              <p className="text-xs text-paper/60">items tracked</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-marigold">7</p>
              <p className="text-xs text-paper/60">stores compared</p>
            </div>
          </div>
        </div>

        <div className="relative space-y-4 max-w-md">
          {testimonials.slice(0, 2).map((t) => (
            <div key={t.name} className="bg-paper/10 border border-paper/15 rounded-lg p-4">
              <Quote size={16} className="text-marigold mb-2" />
              <p className="text-sm text-paper/90">{t.quote}</p>
              <p className="mt-2 text-xs text-paper/60">{t.name} &middot; {t.role}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right: auth form */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-8 h-8 rounded bg-marigold flex items-center justify-center font-display font-bold text-ink">₹</div>
            <span className="font-display font-semibold text-lg text-ink">Basket</span>
          </div>

          <div className="flex bg-paper border border-ledger rounded-md p-1 mb-6">
            <button
              className={`flex-1 py-2 text-sm font-medium rounded ${mode === 'login' ? 'bg-forest text-paper' : 'text-ink/60'}`}
              onClick={() => setMode('login')}
            >
              Log in
            </button>
            <button
              className={`flex-1 py-2 text-sm font-medium rounded ${mode === 'signup' ? 'bg-forest text-paper' : 'text-ink/60'}`}
              onClick={() => setMode('signup')}
            >
              Sign up
            </button>
          </div>

          <h2 className="font-display text-xl font-semibold text-ink mb-1">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="text-sm text-ink/60 mb-6">
            {mode === 'login' ? 'Log in to see this week\u2019s optimized basket.' : 'Start tracking prices across your stores.'}
          </p>

          {showReset ? (
            <ResetPassword onBack={() => setShowReset(false)} />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <Field label="Full name" type="text" value={name} onChange={setName} placeholder="Ananya Rao" required />
              )}
              <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" required />
              <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="••••••••" required />

              {mode === 'login' && (
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 text-ink/70">
                    <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="rounded border-ledger" />
                    Remember me
                  </label>
                  <button type="button" onClick={() => setShowReset(true)} className="text-forest hover:underline">
                    Forgot password?
                  </button>
                </div>
              )}

              {error && <p className="text-sm text-tomato">{error}</p>}

              <Button type="submit" className="w-full">
                {mode === 'login' ? 'Log in' : 'Create account'}
              </Button>
            </form>
          )}

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 perforated" />
            <span className="text-xs text-ink/40">or</span>
            <div className="flex-1 perforated" />
          </div>

          <Button variant="secondary" className="w-full" onClick={handleDemo}>
            <Receipt size={16} /> Continue with demo account
          </Button>

          <p className="mt-6 flex items-center gap-2 text-xs text-ink/50">
            <ShieldCheck size={14} /> Secured with JWT-based authentication
          </p>
        </div>
      </div>
    </div>
  )
}

function Field({ label, type, value, onChange, placeholder, required }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink/80">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="mt-1 w-full rounded-md border border-ledger bg-paper px-3 py-2 text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
      />
    </label>
  )
}

function ResetPassword({ onBack }) {
  const [sent, setSent] = useState(false)
  return (
    <div className="space-y-4">
      {sent ? (
        <p className="text-sm text-basil">Reset link sent \u2014 check your inbox.</p>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setSent(true) }} className="space-y-4">
          <Field label="Email" type="email" value="" onChange={() => {}} placeholder="you@example.com" required />
          <Button type="submit" className="w-full">Send reset link</Button>
        </form>
      )}
      <button onClick={onBack} className="text-sm text-forest hover:underline">Back to log in</button>
    </div>
  )
}
