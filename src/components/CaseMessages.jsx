import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Send, MessageSquare, Search } from 'lucide-react'
import { useCaseFile } from '../context/CaseFileContext'

const MAX = 1000
const initials = (name = '') => name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

function stamp(iso) {
  const d = new Date(iso)
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  if (d.toDateString() === new Date().toDateString()) return time
  return `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${time}`
}

// One conversation per case, between the lawyer and the client.
// The lawyer sees every case that has a client; the client sees every case that has a lawyer.
export default function CaseMessages({ role }) {
  const cf = useCaseFile()
  const me = role === 'client' ? 'client' : 'lawyer'
  const cases = (me === 'client' ? cf.clientCases().filter((c) => c.lawyer) : cf.lawyerCases().filter((c) => c.client))
  const other = (c) => (me === 'client' ? c.lawyer : c.client)

  const [activeId, setActiveId] = useState(null)
  const [draft, setDraft] = useState('')
  const [q, setQ] = useState('')
  const scroller = useRef(null)

  const last = (c) => (c.messages || []).slice(-1)[0]
  const list = useMemo(() => {
    const text = q.trim().toLowerCase()
    return cases
      .filter((c) => !text || `${c.title} ${other(c)?.name || ''}`.toLowerCase().includes(text))
      .sort((a, b) => (last(b)?.at || '').localeCompare(last(a)?.at || ''))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cases, q])

  const active = cases.find((c) => c.id === activeId)
  const messages = active?.messages || []

  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight
  }, [activeId, messages.length])

  function send() {
    const text = draft.trim()
    if (!text || !active) return
    cf.sendMessage(active.id, text)
    setDraft('')
  }

  function onKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  const intro = me === 'client' ? 'Talk to your lawyer about your case.' : 'Talk to your clients. One conversation per case.'

  if (cases.length === 0) {
    return (
      <div className="max-w-xl">
        <h1 className="mb-1 font-serif text-3xl">Messages</h1>
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-8 text-center">
          <MessageSquare size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No conversations yet</p>
          <p className="mb-4 text-sm text-slate-600">
            {me === 'client' ? 'Once a lawyer accepts your request, you can message them here.' : 'Accept a client request and its conversation appears here.'}
          </p>
          <Link to={me === 'client' ? '/client/lawyers' : '/lawyer/requests'} className="inline-block rounded-lg bg-[#0E1A2B] px-5 py-2.5 text-sm font-semibold text-[#E3C98F]">
            {me === 'client' ? 'Find a lawyer' : 'Client requests'}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="font-serif text-3xl">Messages</h1>
      <p className="mb-4 text-sm text-slate-600">{intro}</p>

      <div className="grid h-[calc(100dvh-15rem)] min-h-[440px] grid-cols-1 overflow-hidden rounded-xl border border-slate-200 bg-white md:grid-cols-[320px_minmax(0,1fr)]">
        <div className={`${active ? 'hidden md:flex' : 'flex'} min-h-0 min-w-0 flex-col border-slate-200 *:min-w-0 md:border-e`}>
          <div className="border-b border-slate-200 p-3">
            <div className="relative">
              <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                aria-label="Search conversations"
                placeholder="Search conversations"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-300 bg-[#FBF9F4] ps-9 pe-3 text-sm"
              />
            </div>
          </div>
          <ul className="min-h-0 grow basis-0 overflow-y-auto">
            {list.length === 0 && <li className="p-4 text-sm text-slate-600">No conversations match.</li>}
            {list.map((c) => {
              const m = last(c)
              const who = other(c)?.name || ''
              return (
                <li key={c.id}>
                  <button
                    onClick={() => setActiveId(c.id)}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-start hover:bg-[#FBF6EA] ${activeId === c.id ? 'bg-[#F4E9CF]' : ''}`}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0E1A2B] text-xs font-semibold text-[#E3C98F]">{initials(who)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-semibold">{who}</span>
                        {m && <span className="shrink-0 text-xs text-slate-600">{stamp(m.at)}</span>}
                      </span>
                      <span className="block truncate text-xs text-[#9C7A33]">{c.title}</span>
                      <span className="block truncate text-sm text-slate-600">
                        {m ? `${m.from === me ? 'You: ' : ''}${m.text}` : 'No messages yet'}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        <div className={`${active ? 'flex' : 'hidden md:flex'} min-h-0 min-w-0 flex-col *:min-w-0`}>
          {!active ? (
            <div className="m-auto p-6 text-center text-slate-600">
              <MessageSquare size={32} className="mx-auto mb-3 text-slate-400" />
              Choose a conversation.
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
                <button aria-label="Back to conversations" onClick={() => setActiveId(null)} className="-ms-2 rounded-lg p-2 hover:bg-slate-100 md:hidden">
                  <ArrowLeft size={20} className="rtl:rotate-180" />
                </button>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0E1A2B] text-xs font-semibold text-[#E3C98F]">{initials(other(active)?.name)}</span>
                <div className="min-w-0">
                  <div className="truncate font-semibold">{other(active)?.name}</div>
                  <Link to={me === 'client' ? '/client/cases' : `/lawyer/cases/${active.id}`} className="block truncate text-xs text-[#9C7A33] hover:underline">
                    {active.id} · {active.title}
                  </Link>
                </div>
              </div>

              <div ref={scroller} className="flex min-h-0 grow basis-0 flex-col gap-2 overflow-y-auto bg-[#FBF9F4] p-4">
                {messages.length === 0 && <p className="m-auto text-sm text-slate-600">No messages yet. Say hello below.</p>}
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${
                      m.from === me ? 'self-end bg-[#13203A] text-[#F5EFE3]' : 'self-start border border-slate-200 bg-white'
                    }`}
                  >
                    <div className="whitespace-pre-wrap break-words">{m.text}</div>
                    <div className={`mt-1 text-[11px] ${m.from === me ? 'text-[#B8C2D3]' : 'text-slate-600'}`}>{stamp(m.at)}</div>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-200 p-3">
                <div className="flex items-end gap-2">
                  <textarea
                    aria-label="Type a message"
                    rows={1}
                    maxLength={MAX}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={onKey}
                    placeholder="Type a message"
                    className="max-h-32 min-h-[44px] flex-1 resize-none rounded-lg border border-slate-400 bg-white px-3 py-2.5 text-sm"
                  />
                  <button
                    onClick={send}
                    disabled={!draft.trim()}
                    aria-label="Send message"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#0E1A2B] text-[#E3C98F] disabled:opacity-50"
                  >
                    <Send size={18} className="rtl:rotate-180" />
                  </button>
                </div>
                {draft.length > 900 && <p className="mt-2 text-xs text-slate-600">{MAX - draft.length} characters left.</p>}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
