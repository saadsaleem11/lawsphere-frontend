import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { users } from '../data/users'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { setUser } = useAuth()
  const navigate = useNavigate()

  function handleSubmit(e) {
    e.preventDefault()
    const found = users.find((u) => u.email === email && u.password === password)
    if (!found) {
      setError('Invalid email or password')
      return
    }
    setUser(found)
    navigate(`/${found.role}`)
  }

  const input = 'h-11 rounded-md border border-slate-300 px-3'
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100">
      <form onSubmit={handleSubmit} className="flex w-96 flex-col gap-4 rounded-lg bg-white p-8 shadow">
        <h1 className="text-2xl font-bold text-teal-800">LawSphere</h1>
        <input className={input} placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className={input} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button className="h-11 rounded-md bg-teal-800 font-semibold text-white">Sign in</button>
        <p className="text-sm text-slate-600">Try lawyer@lawsphere.pk / 1234</p>
      </form>
    </div>
  )
}