import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Scale, Search, Bell, ChevronDown, LogOut, MoreHorizontal } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLang } from '../context/LanguageContext'
import LanguageToggle from '../components/LanguageToggle'
import { portals } from './portalConfig'
import { useNotifications } from '../context/NotificationsContext'
import { useJudgeData } from '../context/JudgeDataContext'
import { usePoliceData } from '../context/PoliceDataContext'
import { useForensicData } from '../context/ForensicDataContext'
import AnnouncementBanner from '../components/AnnouncementBanner'

const initials = (name) =>
  name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

const tabClass = ({ isActive }) =>
  `flex h-12 items-center gap-2 whitespace-nowrap border-b-2 px-3.5 text-sm ${
    isActive ? 'border-teal-700 font-semibold text-teal-700' : 'border-transparent text-slate-600 hover:text-slate-900'
  }`

const barClass = ({ isActive }) =>
  `flex flex-1 flex-col items-center justify-center gap-1 text-[11px] ${
    isActive ? 'font-semibold text-teal-700' : 'font-medium text-slate-600'
  }`

export default function PortalLayout({ role }) {
  const { user, logout } = useAuth()
  const { t } = useLang()
      const lawyerAlerts = useNotifications()
   const judgeData = useJudgeData()
   const policeData = usePoliceData()
  const forensicData = useForensicData()
  const unread = { judge: judgeData.unread, police: policeData.unread, forensic: forensicData.unread, lawyer: lawyerAlerts.unread }[role] || 0
  const navigate = useNavigate()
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
  const label = (i) => t(`nav.${i.path}`, i.label)
  const shortLabel = (i) => (i.short ? t(`short.${i.path}`, i.short) : label(i))

  const signOut = () => { logout(); navigate('/login') }
  const closeAll = () => { setMoreOpen(false); setUserOpen(false); setSheetOpen(false) }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header and tab row */}
      <div className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 md:h-16 md:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-white">
              <Scale size={19} />
            </div>
            <span className="text-base font-bold">LawSphere</span>
          </div>

          <div className="relative ms-6 hidden w-96 md:block">
            <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              aria-label={t('searchLabel')}
              placeholder={t('search')}
              className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 ps-10 pe-3 text-sm"
            />
          </div>

          <div className="ms-auto flex items-center gap-1.5 md:gap-3">
            <button
              aria-label={t('searchLabel')}
              onClick={() => setSearchOpen((v) => !v)}
              className="rounded-lg p-2.5 text-slate-600 hover:bg-slate-100 md:hidden"
            >
              <Search size={20} />
            </button>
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
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0B2239] text-xs font-semibold text-white">
                  {initials(user.name)}
                </span>
                <span className="hidden text-start leading-tight md:block">
                  <span className="block text-sm font-medium">{user.name}</span>
                  <span className="block text-xs text-slate-600">{t(`role.${role}`)} {t('portal')}</span>
                </span>
                <ChevronDown size={16} className="hidden text-slate-500 md:block" />
              </button>
              {userOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={closeAll} />
                  <div className="absolute end-0 z-20 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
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
              className="h-11 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm"
            />
          </div>
        )}

        {/* Tab row, laptop only */}
        <nav className="mx-auto hidden max-w-6xl items-end px-8 md:flex">
          {tabs.map((i) => {
            const Icon = i.icon
            return (
              <NavLink key={i.path} to={to(i)} className={tabClass}>
                <Icon size={16} />
                {label(i)}
              </NavLink>
            )
          })}
          {moreItems.length > 0 && (
            <div className="relative">
              <button
                onClick={() => { setMoreOpen((v) => !v); setUserOpen(false) }}
                className="flex h-12 items-center gap-1.5 border-b-2 border-transparent px-3.5 text-sm text-slate-600 hover:text-slate-900"
              >
                {t('more')} <ChevronDown size={16} />
              </button>
              {moreOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={closeAll} />
                  <div className="absolute end-0 top-12 z-20 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                    {moreItems.map((i) => {
                      const Icon = i.icon
                      return (
                        <NavLink
                          key={i.path}
                          to={to(i)}
                          onClick={closeAll}
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-50"
                        >
                          <Icon size={18} className="text-slate-600" />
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

      <main className="mx-auto w-full max-w-6xl px-4 py-5 pb-28 sm:px-6 md:px-8 md:py-8">
                <AnnouncementBanner role={role} />
        <Outlet />
      </main>

      {/* Bottom tab bar, phones only */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex min-h-[68px] border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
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
          <div className="fixed inset-0 z-40 bg-slate-900/55" onClick={closeAll} />
          <div role="dialog" aria-label={t('more')} className="fixed inset-x-0 bottom-0 z-50 rounded-t-2xl bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl">
            <div className="mx-auto mb-3 h-1 w-10 rounded bg-slate-300" />
            <div className="mb-3 font-semibold">{t('more')}</div>
            <div className="grid grid-cols-3 gap-2.5">
              {sheetItems.map((i) => {
                const Icon = i.icon
                return (
                  <NavLink
                    key={i.path}
                    to={to(i)}
                    onClick={closeAll}
                    className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-xl bg-slate-100 p-2 text-center text-xs font-medium"
                  >
                    <Icon size={22} className="text-teal-700" />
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