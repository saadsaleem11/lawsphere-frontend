import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, FileUp, FileText } from 'lucide-react'
import Research from '../shared/Research'
import UploadDocuments from './UploadDocuments'
import Reports from './Reports'

const TABS = [['search', 'Search', Search], ['uploads', 'Research uploads', FileUp], ['reports', 'Reports', FileText]]

// AI Legal Research in one place: search judgments, upload research files, and generate reports.
// A report can be made straight from search results.
export default function ResearchWorkspace() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.some(([k]) => k === params.get('tab')) ? params.get('tab') : 'search'
  const [seed, setSeed] = useState(null)
  const go = (k) => setParams(k === 'search' ? {} : { tab: k }, { replace: true })

  return (
    <div>
      <h1 className="text-2xl font-bold">AI Legal Research</h1>
      <div className="mb-5 mt-3 flex flex-wrap gap-2" role="tablist">
        {TABS.map(([k, label, Icon]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => go(k)}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 text-sm ${tab === k ? 'border-[#0E1A2B] bg-[#0E1A2B] font-semibold text-[#E3C98F]' : 'border-slate-300 bg-white text-slate-700'}`}>
            <Icon size={15} />{label}
          </button>
        ))}
      </div>
      {tab === 'search' && <Research embedded onReport={(list, query) => { setSeed({ list, query, at: Date.now() }); go('reports') }} />}
      {tab === 'uploads' && <UploadDocuments embedded />}
      {tab === 'reports' && <Reports embedded seed={seed} />}
    </div>
  )
}
