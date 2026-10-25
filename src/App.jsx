import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import ProtectedRoute from './routes/ProtectedRoute'
import PortalLayout from './portals/PortalLayout'
import PlaceholderPage from './portals/PlaceholderPage'
import LawyerDashboard from './portals/lawyer/LawyerDashboard'
import { portals } from './portals/portalConfig'

// Add each finished page here as: 'role/path': Component
const realPages = {
  'lawyer/dashboard': LawyerDashboard,
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      {Object.keys(portals).map((role) => (
        <Route
          key={role}
          path={`/${role}`}
          element={<ProtectedRoute role={role}><PortalLayout role={role} /></ProtectedRoute>}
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
        </Route>
      ))}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}