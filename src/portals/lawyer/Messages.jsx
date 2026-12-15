import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Send, MessageSquare, Search } from 'lucide-react'
import { useLawyerData } from '../../context/LawyerDataContext'

const KEY = 'ls_messages'
const MAX = 1000
const HOUR = 3600000

function seed() {
  const ago = (h) => new Date(Date.now() - h * HOUR).toISOString()
  return {
    1: [
      { id: 1, from: 'client', text: 'Good morning. Is there any update on my hearing date?', at: ago(26) },
      { id: 2, from: 'lawyer', text: 'Good morning. The next hearing is scheduled soon. I will send the details today.', at: ago(25) },
    ],
    2: [{ id: 3, from: 'client', text: 'I have found the rent receipts. Where should I send them?', at: ago(3) }],
  }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : seed()
  } catch {
    return seed()
  }
}

const initials = (name) => name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

function stamp(iso) {
  const d = new Date(iso)
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  if (d.toDateString() === new Date().toDateString()) return time
  return `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${time}`
}

export default function Messages() {
  const { clients } = useLawyerData()
  const [threads, setThreads] = useState(load)
  const [activeId, setActiveId] = useState(null)
  const [draft, setDraft] = useState('')
  const [q, setQ] = useState('')
  const scroller = useRef(null)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(threads))
    } catch {
      // storage unavailable, messages live in memory only
    }
  }, [threads])

  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight
  }, [activeId, threads])

  const last = (id) => (threads[id] || []).slice(-1)[0]

  const list = useMemo(() => {
    const text = q.trim().toLowerCase()
    return clients
      .filter((c) => !text || c.name.toLowerCase().includes(text))
      .sort((a, b) => {
        const ta = last(a.id)?.at || ''
        const tb = last(b.id)?.at || ''
        return tb.localeCompare(ta)
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clients, threads, q])

  const active = clients.find((c) => c.id === activeId)
  const messages = active ? threads[active.id] || [] : []

  function send() {
    const text = draft.trim()
    if (!text || !active) return
    const msg = { id: Date.now(), from: 'lawyer', text: text.slice(0, MAX), at: new Date().toISOString() }
    setThreads((t) => ({ ...t, [active.id]: [...(t[active.id] || []), msg] }))
    setDraft('')
  }

  function onKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  if (clients.length === 0) {
    return (
      <div className="max-w-xl">
        <h1 className="mb-1 text-2xl font-bold">Messages</h1>
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-8 text-center">
          <MessageSquare size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No clients to message yet</p>
          <p className="mb-4 text-sm text-slate-600">Add a client first, then you can start a conversation.</p>
          <Link to="/lawyer/clients" className="inline-block rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white">Go to Clients</Link>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Messages</h1>
      <p className="mb-4 text-sm text-slate-600">Communicate with clients.</p>

      <div className="grid h-[calc(100dvh-15rem)] min-h-[440px] overflow-hidden rounded-xl border border-slate-200 bg-white md:grid-cols-[320px_1fr]">
        {/* Client list */}
        <div className={`${active ? 'hidden md:flex' : 'flex'} flex-col border-slate-200 md:border-e`}>
          <div className="border-b border-slate-200 p-3">
            <div className="relative">
              <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                aria-label="Search clients"
                placeholder="Search clients"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-300 bg-slate-50 ps-9 pe-3 text-sm"
              />
            </div>
          </div>
          <ul className="flex-1 overflow-y-auto">
            {list.length === 0 && <li className="p-4 text-sm text-slate-600">No clients match.</li>}
            {list.map((c) => {
              const m = last(c.id)
              return (
                <li key={c.id}>
                  <button
                    onClick={() => setActiveId(c.id)}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-start hover:bg-slate-50 ${activeId === c.id ? 'bg-teal-50' : ''}`}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0B2239] text-xs font-semibold text-white">{initials(c.name)}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-semibold">{c.name}</span>
                        {m && <span className="shrink-0 text-xs text-slate-600">{stamp(m.at)}</span>}
                      </span>
                      <span className="block truncate text-sm text-slate-600">
                        {m ? `${m.from === 'lawyer' ? 'You: ' : ''}${m.text}` : 'No messages yet'}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Conversation */}
        <div className={`${active ? 'flex' : 'hidden md:flex'} min-h-0 flex-col`}>
          {!active ? (
            <div className="m-auto p-6 text-center text-slate-600">
              <MessageSquare size={32} className="mx-auto mb-3 text-slate-400" />
              Select a client to start a conversation.
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
                <button aria-label="Back to clients" onClick={() => setActiveId(null)} className="-ms-2 rounded-lg p-2 hover:bg-slate-100 md:hidden">
                  <ArrowLeft size={20} />
                </button>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0B2239] text-xs font-semibold text-white">{initials(active.name)}</span>
                <div className="min-w-0">
                  <div className="truncate font-semibold">{active.name}</div>
                  <div className="truncate text-xs text-slate-600" dir="ltr">{active.phone || active.email || 'No contact details'}</div>
                </div>
              </div>

              <div ref={scroller} className="flex flex-1 flex-col gap-2 overflow-y-auto bg-slate-50 p-4">
                {messages.length === 0 && <p className="m-auto text-sm text-slate-600">No messages yet. Say hello below.</p>}
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${
                      m.from === 'lawyer' ? 'self-end bg-teal-700 text-white' : 'self-start border border-slate-200 bg-white'
                    }`}
                  >
                    <div className="whitespace-pre-wrap break-words">{m.text}</div>
                    <div className={`mt-1 text-[11px] ${m.from === 'lawyer' ? 'text-teal-100' : 'text-slate-600'}`}>{stamp(m.at)}</div>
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
                    className="max-h-32 min-h-[44px] flex-1 resize-none rounded-lg border border-slate-400 px-3 py-2.5 text-sm"
                  />
                  <button
                    onClick={send}
                    disabled={!draft.trim()}
                    aria-label="Send message"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-teal-700 text-white disabled:opacity-50"
                  >
                    <Send size={18} />
                  </button>
                </div>
                <p className="mt-2 text-xs text-slate-600">
                  Demo: messages are stored on this device only. Real delivery to clients needs the backend.
                  {draft.length > 900 && ` ${MAX - draft.length} characters left.`}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}