import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/LoginPage'
import ProtectedRoute from './routes/ProtectedRoute'
import PortalHome from './portals/PortalHome'

const roles = ['lawyer', 'judge', 'police', 'forensic']

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      {roles.map((r) => (
        <Route
          key={r}
          path={`/${r}`}
          element={<ProtectedRoute role={r}><PortalHome role={r} /></ProtectedRoute>}
        />
      ))}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}