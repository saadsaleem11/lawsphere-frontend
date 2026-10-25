import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import ProtectedRoute from './routes/ProtectedRoute'
import PortalLayout from './portals/PortalLayout'
import PlaceholderPage from './portals/PlaceholderPage'
import { portals } from './portals/portalConfig'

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
          {portals[role].map((item) => (
            <Route key={item.path} path={item.path} element={<PlaceholderPage title={item.label} />} />
          ))}
        </Route>
      ))}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}