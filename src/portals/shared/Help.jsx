import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

// A short guide for each portal: the main jobs, in the order people do them.
const GUIDE = {
  lawyer: [
    ['Take a case', 'Open Client Requests and accept a request, or add a case yourself from My Cases with “New case”.'],
    ['Build the case file', 'Open the case and upload its documents on the Documents tab. Tick Police or Forensic to share a document with them.'],
    ['Submit to court', 'Press “Submit to court” on the case. The court registry gives it a court number and a judge.'],
    ['Ask for a forensic examination', 'On the case’s Forensic tab, press “Ask the court” and write the evidence items and the reason. The judge approves or asks for changes.'],
    ['Follow hearings and orders', 'Hearings shows every date. Orders appear on the case’s “Hearings & orders” tab and on the bell.'],
    ['Power of Attorney', 'On the case’s Details tab, press “Send to client”. Your client confirms in their portal and the judge sees it.'],
    ['Applications', 'On the case’s Applications tab, file bail, adjournment or other applications. The judge allows or rejects them as an order.'],
    ['Talk to your client', 'Messages has one conversation per case.'],
    ['Research and reports', 'AI Legal Research has three tabs: Search, Research uploads and Reports. Make a report straight from search results, or a case summary for any case.'],
  ],
  client: [
    ['Find a lawyer', 'Open Find a Lawyer, choose one and send a request describing your case.'],
    ['Follow your case', 'Case Progress shows the step your case is at, the next hearing, the judge and the court’s orders.'],
    ['Hearings', 'Hearings shows every date fixed by the court. Case Progress also shows what happened at each hearing.'],
    ['Confirm your lawyer', 'When your lawyer sends the power of attorney, confirm it on Case Progress.'],
    ['Send papers to your lawyer', 'My Documents lets you send your ID card copy, receipts or other papers to your lawyer.'],
    ['Talk to your lawyer', 'Messages has one conversation per case.'],
  ],
  judge: [
    ['Your cases', 'My Cases lists the cases allocated to you. Open one to see its documents, police and forensic material and timeline.'],
    ['Hearings', 'Fix or change the next hearing on the case page. Hearings & Cause List shows today’s list.'],
    ['Orders and judgment', 'Record an order or deliver the judgment from the case page. Once recorded they are locked.'],
    ['Hearing record', 'After a hearing, press “Record what happened at a hearing” and write it in plain words. The lawyer and client can read it.'],
    ['Requests to decide', 'Applications from counsel and requests for more time from police or forensic appear at the top of the case page. Allow or reject them.'],
    ['Police investigation', 'In the unified case file, press “Order police investigation”, write what to investigate and a due date. Accept the report or ask for more.'],
    ['Forensic requests', 'Requests from counsel or police wait under “Forensic requests awaiting your approval” on the case page. Approve, ask for changes or reject. You never type evidence details.'],
    ['Forensic referral notices', 'When police send evidence to the lab during investigation, a notice appears on the case page and the bell for your information.'],
    ['Documents', 'Case Documents lists every document in your cases, including police and forensic reports. Tap one to open it.'],
  ],
  police: [
    ['Your cases', 'Assigned Cases lists only the cases given to you.'],
    ['Statements and reports', 'Write them under Witness Statements and Investigation Reports. Corrections become a new version. Once submitted, press “Send to forensic” to give one to the lab working on that case.'],
    ['Send evidence to forensic', 'On a case, press “Send to forensic” and enter each item with its seal number. The judge is told automatically.'],
    ['Court-ordered examinations', 'When the court orders an examination through police, the case shows it. Collect the items, send them and press “Evidence sent to the lab”.'],
    ['Investigation ordered by the court', 'The case page shows it at the top. Write the report there, or ask the judge for more time.'],
    ['Questions from the court', 'Clarifications lists what the judge has asked you.'],
  ],
  forensic: [
    ['Requests', 'Assigned Requests has two parts: From the court and From the police. Each request shows what to find out and its due date. Reports the police send you appear on the request.'],
    ['Evidence & Custody', 'Record the receipt of each item, checking the seal the police wrote, and every move after that.'],
    ['Findings and reports', 'Record findings, then write the report under Forensic Reports. It goes to the judge and to whoever asked for it.'],
    ['More time', 'If you can’t finish by the due date, open the request and press “Ask for more time”. The judge decides.'],
    ['Questions from the court', 'Clarifications lists what the judge has asked you.'],
  ],
  admin: [
    ['Filing Queue', 'Check each case submitted to court, then register it with a court number and judge, or return it to the lawyer.'],
    ['People', 'Verify new users, manage accounts and roles.'],
    ['Content', 'Keep the case-law database, AI dataset, documents and announcements up to date.'],
    ['Monitoring', 'Audit Logs record every action. Reports & Analytics show how the platform is used.'],
  ],
}

export default function Help() {
  const { user } = useAuth()
  const steps = GUIDE[user?.role] || []
  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-3xl">Help &amp; guide</h1>
      <p className="mb-5 text-sm text-slate-600">The main jobs in this portal, in the order you usually do them.</p>
      <ol className="space-y-3">
        {steps.map(([title, text], i) => (
          <li key={title} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0E1A2B] text-sm font-semibold text-[#E3C98F]">{i + 1}</span>
            <span>
              <span className="block font-semibold">{title}</span>
              <span className="block text-sm text-slate-700">{text}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
        <p className="font-semibold">Good to know</p>
        <ul className="mt-1 list-disc space-y-1 ps-5">
          <li>The bell shows what changed in your cases. Every item opens the right page.</li>
          <li>The search box at the top finds pages and your cases.</li>
          <li>Language (English or اردو) and Appearance (light or dark) are in the top bar and your profile menu.</li>
          <li>Need more help? Contact the court registry through the administrator.</li>
        </ul>
      </div>
      <Link to={`/${user?.role}/dashboard`} className="mt-5 inline-flex min-h-[44px] items-center text-sm font-semibold text-[#9C7A33] hover:underline">Back to dashboard</Link>
    </div>
  )
}
