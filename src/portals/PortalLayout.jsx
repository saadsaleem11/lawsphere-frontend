import { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Scale, Search, Bell, LogOut, Menu as MenuIcon, X, ChevronsUpDown, Settings, ChevronRight,
  Briefcase, CalendarDays, Gavel, FileCheck, HelpCircle, Inbox, FileText, FlaskConical, CheckCircle2, MessageSquare, LifeBuoy,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LanguageContext'
import { useCaseFile } from '../context/CaseFileContext'
import { useHire } from '../context/HireContext'
import LanguageToggle from '../components/LanguageToggle'
import ThemeToggle from '../components/ThemeToggle'
import AnnouncementBanner from '../components/AnnouncementBanner'
import { portals } from './portalConfig'

const initials = (name = '') => name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
const ROLE_NAME = { lawyer: 'Advocate', client: 'Client', judge: 'Judge', police: 'Police officer', forensic: 'Forensic expert', admin: 'Court registry' }
const NOTE_ICON = { hearing: CalendarDays, judgment: Gavel, order: Gavel, filing: FileCheck, registered: CheckCircle2, question: HelpCircle, case: Briefcase, doc: FileText, lab: FlaskConical, request: Inbox, message: MessageSquare }

const ago = (iso) => {
  const m = Math.round((Date.now() - new Date(iso)) / 60000)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} hour${h > 1 ? 's' : ''} ago`
  const d = Math.round(h / 24)
  return `${d} day${d > 1 ? 's' : ''} ago`
}

// One layout for all six portals: a grouped sidebar on laptops, a bottom bar and a Menu page on phones.
// Every page opens from exactly one place. Notifications open from the bell, Settings and Sign out from the profile menu.
export default function PortalLayout({ role }) {
  const { user, logout } = useAuth()
  const { t } = useLang()
  const cf = useCaseFile()
  const hire = useHire()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [pop, setPop] = useState(null) // 'me' | 'bell' | null
  const [sheet, setSheet] = useState(false)
  const [q, setQ] = useState('')
  const [phoneSearch, setPhoneSearch] = useState(false)

  useEffect(() => { setPop(null); setSheet(false); setQ(''); setPhoneSearch(false) }, [pathname])

  const items = portals[role]
  const to = (p) => `/${role}/${p}`
  const visible = items.filter((i) => !i.hidden)
  const groups = useMemo(() => {
    const out = []
    visible.forEach((i) => {
      const g = i.group || ''
      let box = out.find((x) => x.g === g)
      if (!box) out.push((box = { g, items: [] }))
      box.items.push(i)
    })
    return out
  }, [visible])
  const settingsItem = items.find((i) => i.path === 'settings')

  // Live counts on the sidebar
  const pendingHire = role === 'lawyer' ? hire.requests.filter((r) => r.status === 'Pending' && r.lawyer.email.toLowerCase() === user.email.toLowerCase()) : []
  const badges = {
    'lawyer/requests': pendingHire.length,
    'admin/filing': role === 'admin' ? cf.filingQueue().length : 0,
    'police/clarifications': role === 'police' ? cf.clarifications.filter((c) => c.targetRole === 'police' && c.status === 'Open').length : 0,
    'forensic/clarifications': role === 'forensic' ? cf.clarifications.filter((c) => c.targetRole === 'forensic' && c.status === 'Open').length : 0,
  }
  const badge = (i) => badges[`${role}/${i.path}`] || 0

  // Bell: workflow notifications plus, for lawyers, waiting client requests
  const notes = [
    ...pendingHire.map((r) => ({ id: `hire-${r.id}`, text: `New client request from ${r.client.name}`, link: 'requests', icon: 'request', at: r.createdAt, read: false, hire: true })),
    ...cf.myNotifs(),
  ].sort((a, b) => (b.at > a.at ? 1 : -1))
  const unread = notes.filter((n) => !n.read).length
  function openNote(n) {
    if (!n.hire) cf.markNotifRead(n.id)
    navigate(to(n.link))
  }

  // Search: pages of this portal and the cases this user can see
  const myCases = { lawyer: cf.lawyerCases, client: cf.clientCases, judge: cf.judgeCases, police: cf.myCases, admin: () => cf.cases }[role]
  const caseLink = { lawyer: (c) => `cases/${c.id}`, client: () => 'cases', judge: (c) => `assigned/${c.id}`, police: (c) => `cases/${c.id}`, admin: () => 'case-linking' }[role]
  const results = q.trim().length < 2 ? null : [
    ...visible.filter((i) => i.label.toLowerCase().includes(q.toLowerCase())).map((i) => ({ key: i.path, label: i.label, sub: 'Page', go: i.path, Icon: i.icon })),
    ...(myCases ? myCases() : []).filter((c) => `${c.title} ${c.id} ${c.links.map((l) => l.number).join(' ')}`.toLowerCase().includes(q.toLowerCase()))
      .map((c) => ({ key: c.id, label: c.title, sub: `Case · ${c.id}`, go: caseLink(c), Icon: Briefcase })),
    // The forensic lab has no cases of its own; it finds its examination requests instead.
    ...(role === 'forensic' ? cf.myRequests() : []).filter((r) => `${r.id} ${r.exam} ${cf.caseById(r.caseId)?.title || ''}`.toLowerCase().includes(q.toLowerCase()))
      .map((r) => ({ key: r.id, label: `${r.id} · ${r.exam}`, sub: cf.caseById(r.caseId)?.title || r.caseId, go: `requests/${r.id}`, Icon: Briefcase })),
  ].slice(0, 8)

  const signOut = () => { logout(); navigate('/login') }

  const navItem = (i, onClick) => {
    const Icon = i.icon
    return (
      <NavLink
        key={i.path}
        to={to(i.path)}
        onClick={onClick}
        className={({ isActive }) =>
          `flex min-h-[40px] items-center gap-3 rounded-lg px-3 text-sm transition-colors ${
            isActive ? 'bg-[#F4E9CF] font-semibold text-[#0E1A2B] [&>svg]:text-[#B8913F]' : 'text-slate-600 hover:bg-[#FBF6EA] hover:text-[#0E1A2B]'
          }`
        }
      >
        <Icon size={18} />
        <span className="min-w-0 flex-1 truncate">{i.label}</span>
        {badge(i) > 0 && <span className="rounded-full bg-[#0E1A2B] px-2 text-[11px] font-semibold leading-5 text-[#E3C98F]">{badge(i)}</span>}
      </NavLink>
    )
  }

  const searchBox = (autoFocus) => (
    <div className="relative w-full">
      <Search size={17} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
      <input
        autoFocus={autoFocus}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && setQ('')}
        aria-label={t('searchLabel')}
        placeholder="Search cases and pages"
        className="h-10 w-full rounded-lg border border-[#DAD5C9] bg-[#FBF9F4] ps-10 pe-3 text-sm outline-none transition focus:border-[#C9A45C] focus:ring-4 focus:ring-[#C9A45C]/15"
      />
      {results && (
        <div className="absolute inset-x-0 top-12 z-40 max-h-80 overflow-y-auto rounded-xl border border-[#E6E1D6] bg-white p-1.5 shadow-lg">
          {results.length === 0 ? (
            <p className="p-3 text-sm text-slate-600">No results</p>
          ) : (
            results.map((r) => (
              <button key={r.key} onClick={() => navigate(to(r.go))} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start hover:bg-[#FBF6EA]">
                <r.Icon size={17} className="shrink-0 text-[#B8913F]" />
                <span className="min-w-0"><span className="block truncate text-sm">{r.label}</span><span className="block text-xs text-slate-500">{r.sub}</span></span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )

  const bellPanel = (
    <div className="absolute end-0 top-12 z-40 w-[min(22rem,calc(100vw-1.5rem))] rounded-xl border border-[#E6E1D6] bg-white p-1.5 shadow-lg">
      <div className="flex items-center justify-between px-3 py-2">
        <span className="font-semibold">Notifications</span>
        {unread > 0 && <button onClick={cf.markAllNotifsRead} className="text-xs font-semibold text-[#9C7A33] hover:underline">Mark all read</button>}
      </div>
      {notes.length === 0 ? (
        <p className="px-3 pb-3 text-sm text-slate-600">You are all caught up.</p>
      ) : (
        notes.slice(0, 5).map((n) => {
          const Icon = NOTE_ICON[n.icon] || Bell
          return (
            <button key={n.id} onClick={() => openNote(n)} className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-start hover:bg-[#FBF6EA]">
              <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${n.read ? 'bg-slate-100 text-slate-500' : 'bg-[#F4E9CF] text-[#9C7A33]'}`}><Icon size={16} /></span>
              <span className="min-w-0 flex-1">
                <span className={`block text-sm ${n.read ? 'text-slate-700' : 'font-semibold text-[#0E1A2B]'}`}>{n.text}</span>
                <span className="block text-xs text-slate-500">{ago(n.at)}</span>
              </span>
            </button>
          )
        })
      )}
      <div className="my-1 h-px bg-slate-200" />
      <button onClick={() => navigate(to('notifications'))} className="w-full rounded-lg px-3 py-2 text-center text-sm font-semibold text-[#9C7A33] hover:bg-[#FBF6EA]">
        View all notifications
      </button>
    </div>
  )

  const accountRows = (
    <>
      {settingsItem && (
        // On phones the profile card at the top of the menu already opens settings, so this row is laptop only.
        <NavLink to={to('settings')} className="hidden min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm hover:bg-[#FBF6EA] md:flex">
          <Settings size={17} className="text-[#B8913F]" /> {settingsItem.label}
        </NavLink>
      )}
      <NavLink to={to('help')} className="flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm hover:bg-[#FBF6EA]">
        <LifeBuoy size={17} className="text-[#B8913F]" /> Help &amp; guide
      </NavLink>
      <div className="flex min-h-[48px] items-center justify-between gap-3 rounded-lg px-3 text-sm">
        <span>Appearance</span>
        <ThemeToggle />
      </div>
      {/* On laptops the language switch sits in the top bar, so it shows here only on phones. */}
      <div className="flex min-h-[48px] items-center justify-between gap-3 rounded-lg px-3 text-sm md:hidden">
        <span>Language</span>
        <LanguageToggle />
      </div>
      <div className="my-1 h-px bg-slate-200" />
      <button onClick={signOut} className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-sm text-red-700 hover:bg-red-50">
        <LogOut size={17} /> {t('signOut')}
      </button>
    </>
  )

  const brand = (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#B8913F] text-[#B8913F]">
        <Scale size={18} />
      </div>
      <span className="font-serif text-xl text-[#0E1A2B]">LawSphere</span>
    </div>
  )

  const mobileItems = visible.filter((i) => i.mobile)
  const menuGroups = groups.map((g) => ({ ...g, items: g.items.filter((i) => !i.mobile) })).filter((g) => g.items.length)

  return (
    <div className="min-h-screen bg-[#FBF9F4] text-slate-900 md:flex">
      <a href="#main-content" className="sr-only z-[60] rounded-lg bg-[#0E1A2B] px-4 py-3 text-sm font-semibold text-[#E3C98F] focus:not-sr-only focus:fixed focus:start-3 focus:top-3">Skip to main content</a>
      {/* Sidebar, laptops */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-e border-[#E6E1D6] bg-white px-3 py-4 md:flex">
        <div className="px-2 pb-5">{brand}</div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto" aria-label="Main">
          {groups.map((g) => (
            <div key={g.g || 'top'} className={g.g ? 'pt-4' : ''}>
              {g.g && <div className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{g.g}</div>}
              {g.items.map((i) => navItem(i))}
            </div>
          ))}
        </nav>
        <div className="relative mt-3">
          <button
            onClick={() => setPop(pop === 'me' ? null : 'me')}
            aria-expanded={pop === 'me'}
            className="flex w-full items-center gap-3 rounded-xl border border-[#E6E1D6] bg-[#FBF9F4] p-2.5 text-start hover:border-[#C9A45C]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0E1A2B] text-xs font-semibold text-[#E3C98F]">{initials(user.name)}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{user.name}</span>
              <span className="block truncate text-xs text-slate-600">{ROLE_NAME[role]}</span>
            </span>
            <ChevronsUpDown size={16} className="text-slate-500" />
          </button>
          {pop === 'me' && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setPop(null)} />
              <div className="absolute bottom-16 start-0 z-40 w-72 rounded-xl border border-[#E6E1D6] bg-white p-1.5 shadow-lg">
                <div className="px-3 py-2">
                  <div className="truncate text-sm font-semibold">{user.name}</div>
                  <div className="truncate text-xs text-slate-600" dir="ltr">{user.email}</div>
                </div>
                <div className="my-1 h-px bg-slate-200" />
                {accountRows}
              </div>
            </>
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b border-[#E6E1D6] bg-white/95 backdrop-blur">
          <div className="flex h-14 items-center gap-2 px-4 md:h-16 md:px-8">
            <div className="md:hidden">{brand}</div>
            <div className="hidden max-w-md flex-1 md:block">{searchBox(false)}</div>
            <div className="ms-auto flex items-center gap-1.5 md:gap-3">
              <button onClick={() => setPhoneSearch((v) => !v)} aria-label={t('searchLabel')} className="rounded-lg p-2.5 text-slate-600 hover:bg-slate-100 md:hidden">
                <Search size={20} />
              </button>
              <div className="hidden md:block"><LanguageToggle /></div>
              <div className="relative">
                <button
                  onClick={() => setPop(pop === 'bell' ? null : 'bell')}
                  aria-label={`Notifications${unread ? ` (${unread} unread)` : ''}`}
                  aria-expanded={pop === 'bell'}
                  className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-[#DAD5C9] bg-white text-slate-700 hover:border-[#C9A45C]"
                >
                  <Bell size={19} />
                  {unread > 0 && (
                    <span className="absolute -end-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-semibold text-white">{unread}</span>
                  )}
                </button>
                {pop === 'bell' && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setPop(null)} />
                    {bellPanel}
                  </>
                )}
              </div>
            </div>
          </div>
          {phoneSearch && <div className="border-t border-[#E6E1D6] px-4 py-3 md:hidden">{searchBox(true)}</div>}
        </header>

        <main id="main-content" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-6xl flex-1 px-4 py-5 pb-28 sm:px-6 md:px-8 md:py-8 md:pb-10">
          <AnnouncementBanner role={role} />
          <Outlet />
        </main>
      </div>

      {/* Bottom bar, phones */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex min-h-[64px] border-t border-[#E6E1D6] bg-white pb-[env(safe-area-inset-bottom)] md:hidden" aria-label="Main">
        {mobileItems.map((i) => {
          const Icon = i.icon
          return (
            <NavLink
              key={i.path}
              to={to(i.path)}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center justify-center gap-1 text-[11px] ${isActive ? 'font-semibold text-[#0E1A2B] [&>svg]:text-[#B8913F]' : 'font-medium text-slate-500'}`
              }
            >
              <Icon size={21} />
              {i.short || i.label}
            </NavLink>
          )
        })}
        <button onClick={() => setSheet(true)} className="flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium text-slate-500">
          <MenuIcon size={21} />
          Menu
        </button>
      </nav>

      {/* Menu page, phones */}
      {sheet && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#FBF9F4] p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:hidden" role="dialog" aria-label="Menu">
          <div className="mb-4 flex items-center justify-between">
            {brand}
            <button onClick={() => setSheet(false)} aria-label="Close menu" className="rounded-lg p-2.5 text-slate-600 hover:bg-slate-100"><X size={22} /></button>
          </div>
          <NavLink to={to('settings')} className="mb-3 flex items-center gap-3 rounded-xl border border-[#E6E1D6] bg-white p-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0E1A2B] text-sm font-semibold text-[#E3C98F]">{initials(user.name)}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{user.name}</span>
              <span className="block truncate text-xs text-slate-600">{ROLE_NAME[role]} · View profile</span>
            </span>
            <ChevronRight size={18} className="text-slate-400 rtl:rotate-180" />
          </NavLink>
          {menuGroups.length > 0 && (
            <div className="mb-3 rounded-xl border border-[#E6E1D6] bg-white p-1.5">
              {menuGroups.map((g) => (
                <div key={g.g || 'top'}>
                  {g.g && <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{g.g}</div>}
                  {g.items.map((i) => navItem(i))}
                </div>
              ))}
            </div>
          )}
          <div className="rounded-xl border border-[#E6E1D6] bg-white p-1.5">
            <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Account</div>
            {accountRows}
          </div>
        </div>
      )}
    </div>
  )
}
