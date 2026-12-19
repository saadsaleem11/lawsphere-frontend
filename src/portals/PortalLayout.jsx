import { useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Scale, Search, Bell, ChevronDown, LogOut, MoreHorizontal } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LanguageContext'
import LanguageToggle from '../components/LanguageToggle'
import ThemeToggle from '../components/ThemeToggle'
import { portals } from './portalConfig'
import { useNotifications } from '../context/NotificationsContext'
import { useJudgeData } from '../context/JudgeDataContext'
import { usePoliceData } from '../context/PoliceDataContext'
import { useForensicData } from '../context/ForensicDataContext'
import AnnouncementBanner from '../components/AnnouncementBanner'

const initials = (name) =>
  name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

const tabClass = ({ isActive }) =>
  `flex h-12 items-center gap-2 whitespace-nowrap border-b-2 px-3.5 text-sm transition-colors ${
    isActive ? 'border-[#C9A45C] font-medium text-[#0E1A2B]' : 'border-transparent text-slate-600 hover:border-[#E3C98F] hover:text-[#0E1A2B]'
  }`

const barClass = ({ isActive }) =>
  `flex flex-1 flex-col items-center justify-center gap-1 text-[11px] ${
    isActive ? 'font-semibold text-[#0E1A2B] [&>svg]:text-[#B8913F]' : 'font-medium text-slate-500'
  }`

export default function PortalLayout({ role }) {
  const { user, logout } = useAuth()
  const { t, lang } = useLang()
  const lawyerAlerts = useNotifications()
  const judgeData = useJudgeData()
  const policeData = usePoliceData()
  const forensicData = useForensicData()
  const unread = { judge: judgeData.unread, police: policeData.unread, forensic: forensicData.unread, lawyer: lawyerAlerts.unread }[role] || 0
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [moreOpen, setMoreOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const items = portals[role]
  const tabs = items.filter((i) => !i.more)
  const moreItems = items.filter((i) => i.more)
  const mobileTabs = items.filter((i) => i.mobile)
  const sheetItems = items.filter((i) => !i.mobile)
  const bell = items.find((i) => i.path === 'notifications')
  const to = (i) => `/${role}/${i.path}`
  // Police and forensic use 'history' for their submission history, not a case history.
  const label = (i) => (i.label === 'Submission History' ? i.label : t(`nav.${i.path}`, i.label))
  const shortLabel = (i) => (i.short ? t(`short.${i.path}`, i.short) : label(i))

  // The tab row shows as many tabs as fit; the rest move into More.
  const navRef = useRef(null)
  const measureRef = useRef(null)
  const [fitCount, setFitCount] = useState(tabs.length)

  useLayoutEffect(() => {
    const nav = navRef.current
    const measure = measureRef.current
    if (!nav || !measure) return
    const calc = () => {
      const cs = getComputedStyle(nav)
      const avail = nav.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      const widths = [...measure.children].map((c) => c.getBoundingClientRect().width)
      const moreW = widths.pop()
      const total = widths.reduce((a, b) => a + b, 0)
      if (total + (moreItems.length ? moreW : 0) <= avail) {
        setFitCount(widths.length)
        return
      }
      let used = 0
      let n = 0
      for (const w of widths) {
        if (used + w > avail - moreW) break
        used += w
        n += 1
      }
      setFitCount(n)
    }
    calc()
    const ro = new ResizeObserver(calc)
    ro.observe(nav)
    ro.observe(measure)
    return () => ro.disconnect()
  }, [role, lang, tabs.length, moreItems.length])

  const shownTabs = tabs.slice(0, fitCount)
  const overflowItems = [...tabs.slice(fitCount), ...moreItems]
  const moreActive = overflowItems.some((i) => pathname.startsWith(to(i)))

  const signOut = () => { logout(); navigate('/login') }
  const closeAll = () => { setMoreOpen(false); setUserOpen(false); setSheetOpen(false) }

  return (
    <div className="min-h-screen bg-[#FBF9F4] text-slate-900">
      {/* Header and tab row */}
      <div className="sticky top-0 z-20 border-b border-[#E6E1D6] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 md:h-16 md:px-8">
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] border-[#B8913F] text-[#B8913F]">
              <Scale size={18} />
            </div>
            <span className="font-serif text-xl text-[#0E1A2B] max-[400px]:hidden">LawSphere</span>
          </div>

          <div className="relative hidden min-w-0 flex-1 md:ms-3 md:block md:max-w-xs lg:ms-6 lg:max-w-sm">
            <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              aria-label={t('searchLabel')}
              placeholder={t('search')}
              className="h-10 w-full rounded-lg border border-[#DAD5C9] bg-[#FBF9F4] ps-10 pe-3 text-sm outline-none transition focus:border-[#C9A45C] focus:ring-4 focus:ring-[#C9A45C]/15"
            />
          </div>

          <div className="ms-auto flex shrink-0 items-center gap-1.5 md:gap-3">
            <button
              aria-label={t('searchLabel')}
              onClick={() => setSearchOpen((v) => !v)}
              className="rounded-lg p-2.5 text-slate-600 hover:bg-slate-100 md:hidden"
            >
              <Search size={20} />
            </button>
            <ThemeToggle />
            <LanguageToggle />
            {bell && (
              <Link
                to={to(bell)}
                aria-label={`${t('notifications')}${unread ? ` (${unread} unread)` : ''}`}
                className="relative hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:block"
              >
                <Bell size={20} />
                {unread > 0 && (
                  <span className="absolute -end-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-semibold text-white">
                    {unread}
                  </span>
                )}
              </Link>
            )}
            <div className="relative">
              <button
                onClick={() => { setUserOpen((v) => !v); setMoreOpen(false) }}
                className="flex items-center gap-2 rounded-lg p-1 hover:bg-slate-100"
                aria-label={t('account')}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0E1A2B] text-xs font-semibold text-[#E3C98F] ring-2 ring-[#E3C98F]/40">
                  {initials(user.name)}
                </span>
                <span className="hidden max-w-[11rem] text-start leading-tight lg:block">
                  <span className="block truncate text-sm font-medium">{user.name}</span>
                  <span className="block text-xs text-slate-600">{t(`role.${role}`)} {t('portal')}</span>
                </span>
                <ChevronDown size={16} className="hidden text-slate-500 lg:block" />
              </button>
              {userOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={closeAll} />
                  <div className="absolute end-0 z-20 mt-2 w-48 rounded-xl border border-[#E6E1D6] bg-white p-1.5 shadow-lg">
                    <button onClick={signOut} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-50">
                      <LogOut size={16} /> {t('signOut')}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-slate-100 px-4 py-3 md:hidden">
            <input
              autoFocus
              aria-label={t('searchLabel')}
              placeholder={t('search')}
              className="h-11 w-full rounded-lg border border-[#DAD5C9] bg-[#FBF9F4] px-3 text-sm outline-none focus:border-[#C9A45C]"
            />
          </div>
        )}

        {/* Tab row, laptop only */}
        <nav ref={navRef} className="relative mx-auto hidden max-w-6xl items-end px-4 md:flex lg:px-8">
          {/* Hidden copy used only to measure tab widths */}
          <div ref={measureRef} aria-hidden="true" className="pointer-events-none invisible absolute start-0 top-0 flex">
            {tabs.map((i) => {
              const Icon = i.icon
              return (
                <span key={i.path} className="flex h-12 items-center gap-2 whitespace-nowrap border-b-2 border-transparent px-3.5 text-sm font-medium">
                  <Icon size={16} />
                  {label(i)}
                </span>
              )
            })}
            <span className="flex h-12 items-center gap-1.5 whitespace-nowrap px-3.5 text-sm">
              {t('more')} <ChevronDown size={16} />
            </span>
          </div>
          {shownTabs.map((i) => {
            const Icon = i.icon
            return (
              <NavLink key={i.path} to={to(i)} className={tabClass}>
                <Icon size={16} />
                {label(i)}
              </NavLink>
            )
          })}
          {overflowItems.length > 0 && (
            <div className="relative">
              <button
                onClick={() => { setMoreOpen((v) => !v); setUserOpen(false) }}
                aria-expanded={moreOpen}
                className={`flex h-12 items-center gap-1.5 whitespace-nowrap border-b-2 px-3.5 text-sm ${
                  moreActive ? 'border-[#C9A45C] font-medium text-[#0E1A2B]' : 'border-transparent text-slate-600 hover:border-[#E3C98F] hover:text-[#0E1A2B]'
                }`}
              >
                {t('more')} <ChevronDown size={16} />
              </button>
              {moreOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={closeAll} />
                  <div className="absolute end-0 top-12 z-20 max-h-[70vh] w-60 overflow-y-auto rounded-xl border border-[#E6E1D6] bg-white p-1.5 shadow-lg">
                    {overflowItems.map((i) => {
                      const Icon = i.icon
                      return (
                        <NavLink
                          key={i.path}
                          to={to(i)}
                          onClick={closeAll}
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-[#FBF6EA]"
                        >
                          <Icon size={18} className="text-[#B8913F]" />
                          {label(i)}
                        </NavLink>
                      )
                    })}
                  </div>
                </>
              )}
            </div>
          )}
        </nav>
      </div>

      <main className="mx-auto w-full min-w-0 max-w-6xl px-4 py-5 pb-28 sm:px-6 md:px-8 md:py-8">
        <AnnouncementBanner role={role} />
        <Outlet />
      </main>

      {/* Bottom tab bar, phones only */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex min-h-[68px] border-t border-[#E6E1D6] bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        {mobileTabs.map((i) => {
          const Icon = i.icon
          return (
            <NavLink key={i.path} to={to(i)} className={barClass}>
              <Icon size={22} />
              {shortLabel(i)}
            </NavLink>
          )
        })}
        {sheetItems.length > 0 && (
          <button onClick={() => setSheetOpen(true)} className="flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium text-slate-600">
            <MoreHorizontal size={22} />
            {t('more')}
          </button>
        )}
      </nav>

      {/* More sheet, phones only */}
      {sheetOpen && (
        <div className="md:hidden">
          <div className="fixed inset-0 z-40 bg-[#0E1A2B]/60" onClick={closeAll} />
          <div role="dialog" aria-label={t('more')} className="fixed inset-x-0 bottom-0 z-50 rounded-t-2xl bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded bg-slate-300" />
            <div className="mb-3 font-semibold">{t('more')}</div>
            <div className="grid max-h-[60vh] grid-cols-3 gap-2.5 overflow-y-auto">
              {sheetItems.map((i) => {
                const Icon = i.icon
                return (
                  <NavLink
                    key={i.path}
                    to={to(i)}
                    onClick={closeAll}
                    className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-xl border border-[#E6E1D6] bg-[#FBF9F4] p-2 text-center text-xs font-medium"
                  >
                    <Icon size={22} className="text-[#B8913F]" />
                    {label(i)}
                  </NavLink>
                )
              })}
            </div>
            <button onClick={signOut} className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 text-sm text-slate-600">
              <LogOut size={16} /> {t('signOut')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}