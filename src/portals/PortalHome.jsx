import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function PortalHome({ role }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold capitalize text-teal-800">{role} portal</h1>
      <p className="mt-2 text-slate-700">Welcome, {user.name}</p>
      <button
        className="mt-6 rounded-md bg-slate-800 px-4 py-2 text-white"
        onClick={() => { logout(); navigate('/login') }}
      >
        Sign out
      </button>
    </div>
  )
}