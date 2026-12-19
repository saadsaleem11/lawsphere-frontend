import { useSearchParams } from 'react-router-dom'
import { Sparkles, Library, Bookmark } from 'lucide-react'
import Research from '../shared/Research'
import CaseLawLibrary from './CaseLawLibrary'
import SavedJudgments from './SavedJudgments'

const TABS = [
  { key: 'ask', label: 'Ask AI', icon: Sparkles, Page: Research },
  { key: 'library', label: 'Case law', icon: Library, Page: CaseLawLibrary },
  { key: 'saved', label: 'Saved', icon: Bookmark, Page: SavedJudgments },
]

// AI Legal Research, the case law library and saved judgments in one place.
// This is the lawyer's own study space: nothing here is added to a case.
export default function ResearchHub() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.find((x) => x.key === params.get('tab')) || TABS[0]
  const Page = tab.Page

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Research">
        {TABS.map((x) => (
          <button
            key={x.key}
            role="tab"
            aria-selected={tab.key === x.key}
            onClick={() => setParams({ tab: x.key }, { replace: true })}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 text-sm ${tab.key === x.key ? 'border-[#0E1A2B] bg-[#0E1A2B] font-semibold text-[#E3C98F]' : 'border-slate-300 bg-white text-slate-700'}`}
          >
            <x.icon size={15} />{x.label}
          </button>
        ))}
      </div>
      <Page />
    </div>
  )
}
