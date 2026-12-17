import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageSquare, Send, RefreshCw } from 'lucide-react'
import { useClientData } from './useClientData'

const KEY = 'ls_messages'
const MAX = 1000

function readAll() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function stamp(iso) {
  const d = new Date(iso)
  const time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  if (d.toDateString() === new Date().toDateString()) return time
  return `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${time}`
}

export default function ClientMessages() {
  const { myClients, myCases, lawyerFor } = useClientData()
  const cid = myClients[0]?.id
  const lawyer = myCases[0] ? lawyerFor(myCases[0]) : 'Your lawyer'
  const [msgs, setMsgs] = useState(() => (cid ? readAll()[cid] || [] : []))
  const [draft, setDraft] = useState('')
  const scroller = useRef(null)

  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight
  }, [msgs])

  function refresh() {
    if (cid) setMsgs(readAll()[cid] || [])
  }

  function send() {
    const text = draft.trim()
    if (!text || !cid) return
    const all = readAll()
    const msg = { id: Date.now(), from: 'client', text: text.slice(0, MAX), at: new Date().toISOString() }
    const next = { ...all, [cid]: [...(all[cid] || []), msg] }
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // storage unavailable, the message is shown but not saved
    }
    setMsgs(next[cid])
    setDraft('')
  }

  function onKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  if (!cid) {
    return (
      <div className="max-w-xl">
        <h1 className="mb-1 text-2xl font-bold">Messages</h1>
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-8 text-center">
          <MessageSquare size={32} className="mx-auto mb-3 text-slate-400" />
          <p className="font-semibold">No conversation yet</p>
          <p className="mb-4 text-sm text-slate-600">Once a lawyer accepts your request, you can message them here.</p>
          <Link to="/client/lawyers" className="inline-block min-h-[44px] rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white">Find a lawyer</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold">Messages</h1>
      <p className="mb-4 text-sm text-slate-600">Talk to your lawyer about your case.</p>

      <div className="flex h-[calc(100dvh-16rem)] min-h-[420px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
          <div className="font-semibold">{lawyer}</div>
          <button onClick={refresh} className="flex min-h-[44px] items-center gap-2 text-sm font-semibold text-teal-700">
            <RefreshCw size={16} /> Check for new messages
          </button>
        </div>

        <div ref={scroller} className="flex flex-1 flex-col gap-2 overflow-y-auto bg-slate-50 p-4">
          {msgs.length === 0 && <p className="m-auto text-sm text-slate-600">No messages yet. Say hello below.</p>}
          {msgs.map((m) => (
            <div
              key={m.id}
              className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${
                m.from === 'client' ? 'self-end bg-teal-700 text-white' : 'self-start border border-slate-200 bg-white'
              }`}
            >
              <div className="whitespace-pre-wrap break-words">{m.text}</div>
              <div className={`mt-1 text-[11px] ${m.from === 'client' ? 'text-teal-100' : 'text-slate-600'}`}>{stamp(m.at)}</div>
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
          <p className="mt-2 text-xs text-slate-600">Demo: messages are stored on this device only.</p>
        </div>
      </div>
    </div>
  )
}