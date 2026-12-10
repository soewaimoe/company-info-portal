import { BrowserRouter, Route, Routes } from 'react-router-dom'
import PortalLayout from '../layouts/PortalLayout'
import Dashboard from '../pages/Dashboard'
import Company from '../pages/Company'
import Departments from '../pages/Departments'
import Employees from '../pages/Employees'
import Contacts from '../pages/Contacts'
import Announcements from '../pages/Announcements'
import NotFound from '../pages/NotFound'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PortalLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="company" element={<Company />} />
          <Route path="departments" element={<Departments />} />
          <Route path="employees" element={<Employees />} />
          <Route path="contacts" element={<Contacts />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
