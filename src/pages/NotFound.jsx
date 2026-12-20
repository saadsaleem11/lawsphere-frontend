import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

// Shown for an address that does not exist. Inside a portal it keeps the menu, so nobody thinks they were signed out.
export default function NotFound({ inPortal = false }) {
  const { user } = useAuth()
  const home = user ? `/${user.role}/dashboard` : '/login'
  const body = (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center">
      <Compass size={36} className="mx-auto mb-3 text-[#9C7A33]" />
      <h1 className="font-serif text-2xl">Page not found</h1>
      <p className="mt-2 text-sm text-slate-600">This address does not exist. It may have been typed wrongly, or the page has moved.</p>
      <Link to={home} className="mt-5 inline-flex min-h-[44px] items-center rounded-lg bg-[#0E1A2B] px-5 text-sm font-semibold text-[#E3C98F]">
        {user ? 'Back to dashboard' : 'Go to sign in'}
      </Link>
    </div>
  )
  if (inPortal) return <div className="py-10">{body}</div>
  return <main className="flex min-h-dvh items-center justify-center bg-[#FBF9F4] p-4">{body}</main>
}
