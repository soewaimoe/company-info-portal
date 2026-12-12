import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from '../auth/AuthProvider'
import ProtectedRoute from '../auth/ProtectedRoute'
import RoleRoute from '../auth/RoleRoute'
import { PortalDataProvider } from '../data/PortalDataProvider'
import PortalLayout from '../layouts/PortalLayout'
import Dashboard from '../pages/Dashboard'
import Company from '../pages/Company'
import Departments from '../pages/Departments'
import Employees from '../pages/Employees'
import Contacts from '../pages/Contacts'
import Announcements from '../pages/Announcements'
import Login from '../pages/Login'
import NotFound from '../pages/NotFound'
import AccessDenied from '../pages/AccessDenied'
import MyProfile from '../pages/MyProfile'
import Users from '../pages/Users'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="login" element={<Login />} />
          <Route element={<ProtectedRoute><PortalDataProvider><PortalLayout /></PortalDataProvider></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="company" element={<Company />} />
            <Route path="departments" element={<Departments />} />
            <Route path="employees" element={<Employees />} />
            <Route path="contacts" element={<Contacts />} />
            <Route path="announcements" element={<Announcements />} />
            <Route path="profile" element={<MyProfile />} />
            <Route path="access-denied" element={<AccessDenied />} />
            <Route path="users" element={<RoleRoute allowedRoles={['ADMIN']}><Users /></RoleRoute>} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
