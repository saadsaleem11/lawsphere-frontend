import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import ProtectedRoute from './routes/ProtectedRoute'
import PortalLayout from './portals/PortalLayout'
import PlaceholderPage from './portals/PlaceholderPage'
import LawyerDashboard from './portals/lawyer/LawyerDashboard'
import Research from './portals/shared/Research'
import CaseDetail from './portals/shared/CaseDetail'
import { portals } from './portals/portalConfig'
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
import PoliceDashboard from './portals/police/PoliceDashboard'
import FirManagement from './portals/police/FirManagement'
import Investigations from './portals/police/Investigations'
import PersonsInvolved from './portals/police/PersonsInvolved'
import EvidenceManagement from './portals/police/EvidenceManagement'
import ForensicRequests from './portals/police/ForensicRequests'
import CaseProgress from './portals/police/CaseProgress'
import PoliceDocuments from './portals/police/PoliceDocuments'
import CaseSharing from './portals/police/CaseSharing'
import PoliceNotifications from './portals/police/PoliceNotifications'
import PoliceSettings from './portals/police/PoliceSettings'
import ForensicDashboard from './portals/forensic/ForensicDashboard'
import ExaminationRequests from './portals/forensic/ExaminationRequests'
import EvidenceRegister from './portals/forensic/EvidenceRegister'
import Examinations from './portals/forensic/Examinations'
import ChainOfCustody from './portals/forensic/ChainOfCustody'
import ForensicReports from './portals/forensic/ForensicReports'
import ReportReview from './portals/forensic/ReportReview'
import EvidenceStorage from './portals/forensic/EvidenceStorage'
import ForensicSharing from './portals/forensic/ForensicSharing'
import ForensicNotifications from './portals/forensic/ForensicNotifications'
import ForensicSettings from './portals/forensic/ForensicSettings'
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
const realPages = {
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
  'police/dashboard': PoliceDashboard,
  'police/firs': FirManagement,
  'police/investigations': Investigations,
  'police/persons': PersonsInvolved,
  'police/evidence': EvidenceManagement,
  'police/forensic': ForensicRequests,
  'police/progress': CaseProgress,
  'police/documents': PoliceDocuments,
  'police/sharing': CaseSharing,
  'police/notifications': PoliceNotifications,
  'police/settings': PoliceSettings,
  'forensic/dashboard': ForensicDashboard,
  'forensic/requests': ExaminationRequests,
  'forensic/register': EvidenceRegister,
  'forensic/examinations': Examinations,
  'forensic/custody': ChainOfCustody,
  'forensic/reports': ForensicReports,
  'forensic/review': ReportReview,
  'forensic/storage': EvidenceStorage,
  'forensic/sharing': ForensicSharing,
  'forensic/notifications': ForensicNotifications,
  'forensic/settings': ForensicSettings,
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
        </Route>
      ))}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}