import { useState } from 'react'
import type { FormEvent } from 'react'
import type { User } from '@supabase/supabase-js'

interface AuthCardProps {
  user: User | null
  enabled: boolean
  onSignIn: (email: string, displayName: string) => Promise<void>
  onSignOut: () => Promise<void>
}

export function AuthCard({ user, enabled, onSignIn, onSignOut }: AuthCardProps) {
  const [email, setEmail] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!email) {
      return
    }

    setIsSubmitting(true)
    try {
      await onSignIn(email, displayName)
      setEmail('')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="panel auth-panel">
      <h2>Account</h2>
      {!enabled && (
        <p className="notice">Add Supabase env vars to enable sign in and persistence.</p>
      )}

      {user ? (
        <div>
          <p className="notice">
            Signed in as <strong>{user.email}</strong>
          </p>
          <button type="button" className="secondary" onClick={() => void onSignOut()}>
            Sign out
          </button>
        </div>
      ) : (
        <form className="auth-form" onSubmit={(event) => void handleSubmit(event)}>
          <label>
            Email
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              type="email"
              required
            />
          </label>
          <label>
            Display name
            <input
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="Optional"
              minLength={2}
              maxLength={32}
            />
          </label>
          <button type="submit" disabled={!enabled || isSubmitting}>
            {isSubmitting ? 'Sending...' : 'Send magic link'}
          </button>
        </form>
      )}
    </section>
  )
}
