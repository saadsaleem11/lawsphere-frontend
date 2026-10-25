import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { portals } from './portalConfig'

export default function PortalLayout({ role }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const linkClass = ({ isActive }) =>
    `block rounded-md px-3 py-2 text-sm ${
      isActive ? 'bg-[#1D4468] font-semibold text-white' : 'text-slate-300 hover:bg-[#173a5a]'
    }`

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col bg-[#0F2A43] p-5 text-white">
        <div className="text-xl font-bold">LawSphere</div>
        <div className="mb-5 text-xs capitalize text-slate-300">{role} portal</div>
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
          {portals[role].map((item) => (
            <NavLink key={item.path} to={`/${role}/${item.path}`} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-4 border-t border-slate-600 pt-4 text-sm text-slate-300">
          <div>{user.name}</div>
          <button
            className="mt-3 rounded border border-slate-500 px-3 py-1 text-xs hover:bg-[#173a5a]"
            onClick={() => { logout(); navigate('/login') }}
          >
            Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 bg-slate-100 p-8">
        <Outlet />
      </main>
    </div>
  )
}