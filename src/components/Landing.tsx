import { useState, type FormEvent } from 'react'

const PASSWORD = 'foulds'

interface LandingProps {
  onAuthenticated: () => void
}

export function Landing({ onAuthenticated }: LandingProps) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (password === PASSWORD) {
      sessionStorage.setItem('tcc-auth', '1')
      onAuthenticated()
    } else {
      setError('Incorrect password. Please try again.')
    }
  }

  return (
    <div className="safe-area-px flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-warm to-cream px-6 py-8">
      <div className="w-full max-w-md text-center">
        <p className="font-serif text-3xl font-medium tracking-tight text-sage-dark sm:text-4xl md:text-5xl">
          Sunday Schedule
        </p>
        <p className="mt-2 text-muted">
          Coordinating roles &amp; responsibilities for church Sundays
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-10 rounded-2xl border border-border bg-white/80 p-6 shadow-lg backdrop-blur-sm sm:p-8"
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
          />
          {error && (
            <p className="mt-3 text-sm text-terracotta" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="mt-6 w-full rounded-xl bg-sage py-3 font-medium text-white transition hover:bg-sage-dark active:scale-[0.98]"
          >
            Sign in
          </button>
        </form>
      </div>
    </div>
  )
}
