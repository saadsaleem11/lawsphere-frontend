import { Link } from 'react-router-dom'
import { FolderOpen } from 'lucide-react'
import { useClientData } from './useClientData'

function load() {
  try {
    const raw = localStorage.getItem('ls_documents')
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export default function ClientDocuments() {
  const { myCases } = useClientData()
  const ids = myCases.map((c) => c.id)
  const docs = load().filter((d) => ids.includes(d.caseId))
  const caseTitle = (id) => myCases.find((c) => c.id === id)?.title || ''

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold">My Documents</h1>
      <p className="mb-5 text-sm text-slate-600">Documents your lawyer has added to your cases.</p>

      {docs.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <FolderOpen size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No documents yet</p>
          <p className="text-sm text-slate-600">Files linked to your cases will be listed here.</p>
          <Link to="/client/cases" className="mt-4 inline-block min-h-[44px] rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold">View my cases</Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-start text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-3 text-start">File</th>
                <th className="p-3 text-start">Type</th>
                <th className="p-3 text-start">Case</th>
                <th className="p-3 text-start">Date</th>
              </tr>
            </thead>
            <tbody>
              {docs.map((d) => (
                <tr key={d.id} className="border-t border-slate-100">
                  <td className="p-3 font-semibold">{d.name}<div className="text-xs font-normal text-slate-600">{d.sizeKb} KB</div></td>
                  <td className="p-3">{d.docType || 'Other'}</td>
                  <td className="p-3">{caseTitle(d.caseId)}</td>
                  <td className="p-3">{d.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}