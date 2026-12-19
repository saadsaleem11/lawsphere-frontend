import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import ProtectedRoute from './routes/ProtectedRoute'
import PortalLayout from './portals/PortalLayout'
import PlaceholderPage from './portals/PlaceholderPage'
import LawyerDashboard from './portals/lawyer/LawyerDashboard'
import Research from './portals/shared/Research'
import CaseDetail from './portals/shared/CaseDetail'
import { portals } from './portals/portalConfig'
import PoliceDashboard from './portals/police/PoliceDashboard'
import PoliceAssignedCases from './portals/police/PoliceAssignedCases'
import PoliceCaseDetails from './portals/police/PoliceCaseDetails'
import WitnessStatements from './portals/police/WitnessStatements'
import InvestigationReports from './portals/police/InvestigationReports'
import PoliceSettings from './portals/police/PoliceSettings'
import ForensicDashboard from './portals/forensic/ForensicDashboard'
import AssignedRequests from './portals/forensic/AssignedRequests'
import ExaminationDetails from './portals/forensic/ExaminationDetails'
import EvidenceCustody from './portals/forensic/EvidenceCustody'
import Findings from './portals/forensic/Findings'
import LabReports from './portals/forensic/LabReports'
import ForensicSettings from './portals/forensic/ForensicSettings'
import SubmissionHistory from './portals/casefile/SubmissionHistory'
import Clarifications from './portals/casefile/Clarifications'
import CaseLinking from './portals/admin/CaseLinking'
import MyCases from './portals/lawyer/MyCases'
import Clients from './portals/lawyer/Clients'
import Hearings from './portals/lawyer/Hearings'
import UploadDocuments from './portals/lawyer/UploadDocuments'
import CaseLawLibrary from './portals/lawyer/CaseLawLibrary'
import SavedJudgments from './portals/lawyer/SavedJudgments'
import Notifications from './portals/lawyer/Notifications'
import ProfileSettings from './portals/lawyer/ProfileSettings'
import Messages from './portals/lawyer/Messages'
import Reports from './portals/lawyer/Reports'
import Signup from './pages/Signup'
import Requests from './portals/lawyer/Requests'
import FindLawyer from './portals/client/FindLawyer'
import ClientDashboard from './portals/client/ClientDashboard'
import ClientCases from './portals/client/ClientCases'
import ClientHearings from './portals/client/ClientHearings'
import ClientMessages from './portals/client/ClientMessages'
import ClientDocuments from './portals/client/ClientDocuments'
import ClientSettings from './portals/client/ClientSettings'
import JudgeDashboard from './portals/judge/JudgeDashboard'
import AssignedCases from './portals/judge/AssignedCases'
import JudgeCaseDetail from './portals/judge/JudgeCaseDetail'
import CourtCalendar from './portals/judge/CourtCalendar'
import CaseDocuments from './portals/judge/CaseDocuments'
import LegalResearch from './portals/judge/LegalResearch'
import AIAssistant from './portals/judge/AIAssistant'
import JudgmentsOrders from './portals/judge/JudgmentsOrders'
import CaseHistory from './portals/judge/CaseHistory'
import JudgeNotifications from './portals/judge/JudgeNotifications'
import JudgeSettings from './portals/judge/JudgeSettings'
import AdminDashboard from './portals/admin/AdminDashboard'
import UserManagement from './portals/admin/UserManagement'
import ProfessionalVerification from './portals/admin/ProfessionalVerification'
import RolesPermissions from './portals/admin/RolesPermissions'
import CaseDatabase from './portals/admin/CaseDatabase'
import AiDataset from './portals/admin/AiDataset'
import DocumentManagement from './portals/admin/DocumentManagement'
import AuditLogs from './portals/admin/AuditLogs'
import ReportsAnalytics from './portals/admin/ReportsAnalytics'
import Announcements from './portals/admin/Announcements'
import SystemSettings from './portals/admin/SystemSettings'
import AccountGate from './components/auth/AccountGate'
import LawyerApprovals from './components/auth/LawyerApprovals'

// Lawyer sign-ups waiting for approval appear above the existing verification page.
function AdminVerification() {
  return (
    <>
      <LawyerApprovals />
      <ProfessionalVerification />
    </>
  )
}

// Add each finished page here as: 'role/path': Component
const PoliceClarifications = () => <Clarifications role="police" />
const ForensicClarifications = () => <Clarifications role="forensic" />

const realPages = {
  'police/dashboard': PoliceDashboard,
  'police/cases': PoliceAssignedCases,
  'police/statements': WitnessStatements,
  'police/reports': InvestigationReports,
  'police/history': SubmissionHistory,
  'police/clarifications': PoliceClarifications,
  'police/settings': PoliceSettings,
  'forensic/dashboard': ForensicDashboard,
  'forensic/requests': AssignedRequests,
  'forensic/custody': EvidenceCustody,
  'forensic/findings': Findings,
  'forensic/reports': LabReports,
  'forensic/history': SubmissionHistory,
  'forensic/clarifications': ForensicClarifications,
  'forensic/settings': ForensicSettings,
  'admin/case-linking': CaseLinking,
  'lawyer/dashboard': LawyerDashboard,
  'lawyer/research': Research,
  'lawyer/cases': MyCases,
  'lawyer/clients': Clients,
  'lawyer/hearings': Hearings,
  'lawyer/upload': UploadDocuments,
  'lawyer/library': CaseLawLibrary,
  'lawyer/saved': SavedJudgments,
  'lawyer/notifications': Notifications,
  'lawyer/settings': ProfileSettings,
  'lawyer/messages': Messages,
  'lawyer/reports': Reports,
  'lawyer/requests': Requests,
  'client/lawyers': FindLawyer,
  'client/dashboard': ClientDashboard,
  'client/cases': ClientCases,
  'client/hearings': ClientHearings,
  'client/messages': ClientMessages,
  'client/documents': ClientDocuments,
  'client/settings': ClientSettings,
  'judge/dashboard': JudgeDashboard,
  'judge/assigned': AssignedCases,
  'judge/calendar': CourtCalendar,
  'judge/case-documents': CaseDocuments,
  'judge/legal-research': LegalResearch,
  'judge/ai-assistant': AIAssistant,
  'judge/orders': JudgmentsOrders,
  'judge/history': CaseHistory,
  'judge/notifications': JudgeNotifications,
  'judge/settings': JudgeSettings,
  'admin/dashboard': AdminDashboard,
  'admin/users': UserManagement,
  'admin/verification': AdminVerification,
  'admin/roles': RolesPermissions,
  'admin/case-database': CaseDatabase,
  'admin/ai-dataset': AiDataset,
  'admin/documents': DocumentManagement,
  'admin/audit': AuditLogs,
  'admin/analytics': ReportsAnalytics,
  'admin/announcements': Announcements,
  'admin/settings': SystemSettings,
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      {Object.keys(portals).map((role) => (
        <Route
          key={role}
          path={`/${role}`}
          element={
            <ProtectedRoute role={role}>
              <AccountGate role={role}>
                <PortalLayout role={role} />
              </AccountGate>
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          {portals[role].map((item) => {
            const Page = realPages[`${role}/${item.path}`]
            return (
              <Route
                key={item.path}
                path={item.path}
                element={Page ? <Page /> : <PlaceholderPage title={item.label} />}
              />
            )
          })}
          <Route path="research/:id" element={<CaseDetail />} />
          {role === 'judge' && <Route path="assigned/:id" element={<JudgeCaseDetail />} />}
          {role === 'police' && <Route path="cases/:id" element={<PoliceCaseDetails />} />}
          {role === 'forensic' && <Route path="requests/:id" element={<ExaminationDetails />} />}
        </Route>
      ))}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}