import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getCase } from '../../services/api'
import Disclaimer from '../../components/Disclaimer'
import { useSaved } from '../../context/SavedContext'

export default function CaseDetail() {
  const { id } = useParams()
  const { user } = useAuth()
    const navigate = useNavigate()
  const { isSaved, toggle } = useSaved()
  const [c, setC] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setC(null)
    setError('')
    getCase(id).then(setC).catch((e) => setError(e.message))
  }, [id])

   const back = <button onClick={() => navigate(-1)} className="text-sm font-semibold text-teal-800 hover:underline">← Back</button>
  if (error) return <div>{back}<div role="alert" className="mt-3 rounded bg-red-50 p-3 text-red-800">{error}</div></div>
  if (!c) return <div className="h-40 animate-pulse rounded-lg bg-slate-200" />

  const ur = c.language === 'UR' ? 'urdu' : ''
  return (
    <div className="max-w-4xl">
      {back}
      <h1 className={`mt-2 text-2xl font-bold ${ur}`}>{c.title}</h1>
      <p className="mb-5 text-sm text-slate-600">{c.court} · {c.citation} · {c.year}</p>
      <div className="flex flex-col gap-5 md:flex-row">
        <div className="flex-1 rounded-lg border border-slate-200 bg-white p-5">
          <div className="mb-2 text-sm font-semibold text-teal-800">Matching passage</div>
          <p className={ur || 'leading-7'}>{c.passage}</p>
        </div>
        <aside className="w-full self-start rounded-lg border border-slate-200 bg-white p-5 md:w-72">
          <div className="mb-2 text-sm font-semibold text-teal-800">Source reference</div>
          <p className="text-sm leading-7">
            Citation: {c.citation}<br />Court: {c.court}<br />Year: {c.year}<br />
            Language: {c.language === 'UR' ? 'Urdu' : 'English'}<br />Match: {Math.round(c.score * 100)}%
          </p>
          <button
  onClick={() => toggle(c.id)}
  className={`mt-3 w-full rounded-md py-2 text-sm font-semibold ${isSaved(c.id) ? 'border border-teal-800 text-teal-800' : 'bg-teal-800 text-white'}`}
>
  {isSaved(c.id) ? 'Saved ✓ (tap to remove)' : 'Save judgment'}
</button>
          <p className="mt-2 text-xs text-slate-600">The link to the original judgment will be added once a verified dataset is connected.</p>
        </aside>
      </div>
      <Disclaimer />
    </div>
  )
}