import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import ProtectedRoute from './routes/ProtectedRoute'
import PortalLayout from './portals/PortalLayout'
import PlaceholderPage from './portals/PlaceholderPage'
import LawyerDashboard from './portals/lawyer/LawyerDashboard'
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
import Clarifications from './portals/casefile/Clarifications'
import CaseLinking from './portals/admin/CaseLinking'
import MyCases from './portals/lawyer/MyCases'
import LawyerCaseFile from './portals/lawyer/LawyerCaseFile'
import Research from './portals/shared/Research'
import CaseLawLibrary from './portals/lawyer/CaseLawLibrary'
import SavedJudgments from './portals/lawyer/SavedJudgments'
import UploadDocuments from './portals/lawyer/UploadDocuments'
import Reports from './portals/lawyer/Reports'
import Messages from './portals/lawyer/Messages'
import ClientMessages from './portals/client/ClientMessages'
import ClientHearings from './portals/client/ClientHearings'
import ClientDocuments from './portals/client/ClientDocuments'
import CaseDocuments from './portals/judge/CaseDocuments'
import CaseHistory from './portals/judge/CaseHistory'
import LegalResearch from './portals/judge/LegalResearch'
import AIAssistant from './portals/judge/AIAssistant'
import Notifications from './portals/shared/Notifications'
import FilingQueue from './portals/admin/FilingQueue'
import Clients from './portals/lawyer/Clients'
import Hearings from './portals/lawyer/Hearings'
import ProfileSettings from './portals/lawyer/ProfileSettings'
import NotFound from './pages/NotFound'
import Help from './portals/shared/Help'
import ForgotPassword from './pages/ForgotPassword'
import Signup from './pages/Signup'
import Requests from './portals/lawyer/Requests'
import FindLawyer from './portals/client/FindLawyer'
import ClientDashboard from './portals/client/ClientDashboard'
import ClientCases from './portals/client/ClientCases'
import ClientSettings from './portals/client/ClientSettings'
import JudgeDashboard from './portals/judge/JudgeDashboard'
import AssignedCases from './portals/judge/AssignedCases'
import JudgeCaseDetail from './portals/judge/JudgeCaseDetail'
import CourtCalendar from './portals/judge/CourtCalendar'
import JudgmentsOrders from './portals/judge/JudgmentsOrders'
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
  'police/clarifications': PoliceClarifications,
  'police/settings': PoliceSettings,
  'police/notifications': Notifications,
  'forensic/dashboard': ForensicDashboard,
  'forensic/requests': AssignedRequests,
  'forensic/custody': EvidenceCustody,
  'forensic/findings': Findings,
  'forensic/reports': LabReports,
  'forensic/clarifications': ForensicClarifications,
  'forensic/settings': ForensicSettings,
  'forensic/notifications': Notifications,
  'admin/case-linking': CaseLinking,
  'admin/filing': FilingQueue,
  'admin/notifications': Notifications,
  'lawyer/dashboard': LawyerDashboard,
  'lawyer/help': Help,
  'client/help': Help,
  'judge/help': Help,
  'police/help': Help,
  'forensic/help': Help,
  'admin/help': Help,
  'lawyer/research': Research,
  'lawyer/library': CaseLawLibrary,
  'lawyer/saved': SavedJudgments,
  'lawyer/upload': UploadDocuments,
  'lawyer/reports': Reports,
  'lawyer/messages': Messages,
  'lawyer/cases': MyCases,
  'lawyer/clients': Clients,
  'lawyer/hearings': Hearings,
  'lawyer/notifications': Notifications,
  'lawyer/settings': ProfileSettings,
  'lawyer/requests': Requests,
  'client/lawyers': FindLawyer,
  'client/dashboard': ClientDashboard,
  'client/cases': ClientCases,
  'client/hearings': ClientHearings,
  'client/documents': ClientDocuments,
  'client/messages': ClientMessages,
  'client/notifications': Notifications,
  'client/settings': ClientSettings,
  'judge/dashboard': JudgeDashboard,
  'judge/assigned': AssignedCases,
  'judge/calendar': CourtCalendar,
  'judge/orders': JudgmentsOrders,
  'judge/case-documents': CaseDocuments,
  'judge/history': CaseHistory,
  'judge/legal-research': LegalResearch,
  'judge/ai-assistant': AIAssistant,
  'judge/notifications': Notifications,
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
      <Route path="/forgot-password" element={<ForgotPassword />} />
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
          {(role === 'lawyer' || role === 'judge') && <Route path="research/:id" element={<CaseDetail />} />}
          {role === 'lawyer' && <Route path="cases/:id" element={<LawyerCaseFile />} />}
          {role === 'judge' && <Route path="assigned/:id" element={<JudgeCaseDetail />} />}
          {role === 'police' && <Route path="cases/:id" element={<PoliceCaseDetails />} />}
          {role === 'forensic' && <Route path="requests/:id" element={<ExaminationDetails />} />}
          <Route path="*" element={<NotFound inPortal />} />
        </Route>
      ))}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}