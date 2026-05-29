import { useState, type FormEvent } from 'react'
import { isCloudConfigured, signIn } from '../lib/api'

interface LandingProps {
  onAuthenticated: () => void
}

export function Landing({ onAuthenticated }: LandingProps) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const cloud = isCloudConfigured()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      if (cloud) {
        await signIn(password)
      } else if (import.meta.env.DEV && password === 'foulds') {
        sessionStorage.setItem('tcc-dev-auth', '1')
      } else if (!cloud) {
        setError(
          'Cloud storage is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
        )
        setSubmitting(false)
        return
      } else {
        setError('Incorrect password. Please try again.')
        setSubmitting(false)
        return
      }
      onAuthenticated()
    } catch {
      setError('Incorrect password. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-warm to-cream px-6">
      <div className="w-full max-w-md text-center">
        <p className="font-serif text-4xl font-medium tracking-tight text-sage-dark md:text-5xl">
          Sunday Schedule
        </p>
        <p className="mt-2 text-muted">
          Coordinating roles &amp; responsibilities for church Sundays
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-10 rounded-2xl border border-border bg-white/80 p-8 shadow-lg backdrop-blur-sm"
        >
          <label htmlFor="password" className="sr-only">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setError('')
            }}
            placeholder="Enter password"
            className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-center text-ink outline-none transition focus:border-sage focus:ring-2 focus:ring-sage/20"
            autoComplete="current-password"
            disabled={submitting}
          />
          {error && (
            <p className="mt-3 text-sm text-terracotta" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full rounded-xl bg-sage py-3 font-medium text-white transition hover:bg-sage-dark active:scale-[0.98] disabled:opacity-60"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        {cloud && (
          <p className="mt-4 text-[11px] text-muted">
            Shared schedule — changes sync for everyone.
          </p>
        )}
      </div>
    </div>
  )
}
