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
      <aside className="flex w-56 flex-col gap-1 bg-[#0F2A43] p-5 text-white">
        <div className="text-xl font-bold">LawSphere</div>
        <div className="mb-6 text-xs capitalize text-slate-300">{role} portal</div>
        {portals[role].map((item) => (
          <NavLink key={item.path} to={`/${role}/${item.path}`} className={linkClass}>
            {item.label}
          </NavLink>
        ))}
        <div className="mt-auto text-sm text-slate-300">
          <div>{user.name}</div>
          <button
            className="mt-3 rounded border border-slate-500 px-3 py-1 text-xs hover:bg-[#173a5a]"
            onClick={() => { logout(); navigate('/login') }}
          >
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 bg-slate-100 p-8">
        <Outlet />
      </main>
    </div>
  )
}