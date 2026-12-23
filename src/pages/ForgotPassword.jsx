import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, MailCheck } from 'lucide-react'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Asks for the email and always gives the same answer, so nobody can find out which emails are registered.
// Sending the email itself needs the backend.
export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  function submit(e) {
    e.preventDefault()
    if (!EMAIL.test(email.trim())) return setError('Enter a valid email address.')
    setError('')
    setSent(true)
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#FBF9F4] p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8">
        <Link to="/login" className="mb-5 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#9C7A33] hover:underline">
          <ArrowLeft size={16} className="rtl:rotate-180" /> Back to sign in
        </Link>
        {sent ? (
          <div role="status" className="text-center">
            <MailCheck size={36} className="mx-auto mb-3 text-emerald-700" />
            <h1 className="font-serif text-2xl">Check your email</h1>
            <p className="mt-2 text-sm text-slate-600">If <strong dir="ltr">{email.trim()}</strong> is registered with LawSphere, we have sent a link to reset your password. The link works for 30 minutes.</p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <h1 className="font-serif text-2xl">Reset your password</h1>
            <p className="mb-5 mt-1 text-sm text-slate-600">Enter the email you sign in with. We will send you a link to choose a new password.</p>
            <label htmlFor="fp-email" className="text-sm font-medium">Email</label>
            <input id="fp-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} aria-describedby={error ? 'fp-err' : undefined}
              className="mt-1 h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base" placeholder="name@example.com" />
            {error && <p id="fp-err" role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
            <button type="submit" className="mt-5 h-12 w-full rounded-lg bg-[#0E1A2B] text-sm font-semibold text-[#E3C98F]">Send reset link</button>
          </form>
        )}
      </div>
    </main>
  )
}
