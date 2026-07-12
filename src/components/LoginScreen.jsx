import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'
import Logo from './Logo.jsx'
import { supabase } from '../lib/supabase.js'

export default function LoginScreen({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)

  // OAuth failures come back as URL params (?error_description=... or in the
  // #hash). Surface them in the form instead of silently showing login again.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search)
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    const desc = query.get('error_description') || hash.get('error_description')
    if (desc) {
      setError(desc)
      window.history.replaceState(null, '', window.location.pathname)
    }
  }, [])

  const handleGoogleSignIn = async () => {
    setLoading(true)
    setError('')
    setNotice('')

    if (!supabase) {
      // Local demo mode — simulate the OAuth round-trip
      setTimeout(() => {
        onLogin({
          email: 'workspace.user@gmail.com',
          name: 'Google User',
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
        })
        setLoading(false)
      }, 1200)
      return
    }

    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })
    if (authError) {
      setError(authError.message)
      setLoading(false)
    }
    // On success the browser redirects to Google; keep the spinner up until then.
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.')
      return
    }
    if (isRegister && !name.trim()) {
      setError('Please enter your name.')
      return
    }
    setLoading(true)
    setError('')
    setNotice('')

    if (!supabase) {
      // Local demo mode — accept any credentials
      setTimeout(() => {
        onLogin({
          email: email.trim().toLowerCase(),
          name: isRegister ? name.trim() : email.split('@')[0],
          avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80',
        })
        setLoading(false)
      }, 1000)
      return
    }

    try {
      if (isRegister) {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: { data: { full_name: name.trim() } },
        })
        if (authError) throw authError
        if (!data.session) {
          // Email confirmation is enabled on the project
          setNotice('Account created — check your email for a confirmation link, then sign in.')
          setIsRegister(false)
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        })
        if (authError) throw authError
        // Session established — App's auth listener takes it from here.
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async (e) => {
    e.preventDefault()
    setError('')
    setNotice('')
    if (!supabase) {
      window.alert('Password reset link sent to your email (Mock).')
      return
    }
    if (!email.trim()) {
      setError('Enter your email address first, then click "Forgot password?".')
      return
    }
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      { redirectTo: window.location.origin },
    )
    if (resetError) setError(resetError.message)
    else setNotice('Password reset email sent — check your inbox.')
  }

  return (
    <div className="canvas-grid fixed inset-0 z-[900] grid place-items-center bg-canvas p-4 overflow-y-auto">
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-surface/80 p-8 shadow-widget backdrop-blur-md animate-fadein">
        {/* Loading Spinner Overlay */}
        {loading && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center rounded-2xl bg-surface/90 backdrop-blur-sm">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-accent border-t-transparent" />
            <p className="mt-4 text-xs font-bold uppercase tracking-widest text-accent">
              Connecting Securely...
            </p>
          </div>
        )}

        {/* Brand Header */}
        <div className="text-center">
          <Logo size={64} className="mx-auto mb-4 rounded-2xl shadow-glow" />
          <h1 className="text-3xl font-black tracking-tight text-ink">NodeScape</h1>
          <p className="mt-2 text-xs font-semibold text-muted">
            Design your blueprint workplans and tree diagrams
          </p>
        </div>

        {/* Form Error */}
        {error && (
          <div className="mt-5 rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-center text-xs font-bold text-rose-400">
            {error}
          </div>
        )}

        {/* Info Notice (email confirmations, password resets) */}
        {notice && (
          <div className="mt-5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-center text-xs font-bold text-emerald-400">
            {notice}
          </div>
        )}

        {/* Social Auth */}
        <div className="mt-6">
          <button
            onClick={handleGoogleSignIn}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-border bg-card px-4 py-3 text-sm font-bold text-ink shadow-sm transition hover:bg-white/5"
          >
            {/* Google Multicolor Logo */}
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Sign in with Google
          </button>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <span className="h-px w-full bg-border" />
          <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-muted shrink-0">
            or use credentials
          </span>
          <span className="h-px w-full bg-border" />
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {isRegister && (
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-muted mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full rounded-xl border border-border bg-black/30 px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
              />
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-muted mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
              className="w-full rounded-xl border border-border bg-black/30 px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-muted mb-1.5 flex justify-between">
              <span>Password</span>
              {!isRegister && (
                <a
                  href="#forgot"
                  onClick={handleForgotPassword}
                  className="text-accent text-[9px] font-bold lowercase tracking-normal hover:underline"
                >
                  Forgot password?
                </a>
              )}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-border bg-black/30 px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-accent px-4 py-3 text-sm font-bold text-white shadow-glow transition hover:brightness-110"
          >
            {isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        {/* Mode Toggle Footer */}
        <div className="mt-6 text-center text-xs">
          <span className="text-muted">
            {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          </span>
          <button
            onClick={() => {
              setIsRegister(!isRegister)
              setError('')
              setNotice('')
            }}
            className="font-bold text-accent hover:underline"
          >
            {isRegister ? 'Sign In' : 'Create an account'}
          </button>
        </div>

        {/* Local demo mode indicator */}
        {!supabase && (
          <p className="mt-4 text-center text-[10px] font-semibold text-muted/70">
            Running in local demo mode — sign-in is simulated and data stays in this browser.
            Configure Supabase (see README) for real accounts and cloud sync.
          </p>
        )}
      </div>
    </div>
  )
}
