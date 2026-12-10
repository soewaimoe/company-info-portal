import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Building2, Network, UsersRound, ContactRound,
  Megaphone, Menu, X, Search, Bell, Command,
} from 'lucide-react'
import BrandMark from '../components/BrandMark'
import data from '../data/company.json'

const unreadCount = data.announcements.filter((announcement) => announcement.unread).length
const currentYear = new Date().getFullYear()

const navigation = [
  { label: 'Overview', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Company', to: '/company', icon: Building2 },
  { label: 'Departments', to: '/departments', icon: Network },
  { label: 'Employees', to: '/employees', icon: UsersRound },
  { label: 'Contacts', to: '/contacts', icon: ContactRound },
  { label: 'Announcements', to: '/announcements', icon: Megaphone, badge: unreadCount ? String(unreadCount) : null },
]

const pageNames = {
  '/': 'Overview', '/company': 'Company', '/departments': 'Departments',
  '/employees': 'Employees', '/contacts': 'Contacts', '/announcements': 'Announcements',
}

export default function PortalLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 760px)').matches)
  const location = useLocation()
  const pageName = pageNames[location.pathname] || 'Page not found'
  const menuButtonRef = useRef(null)
  const firstNavLinkRef = useRef(null)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 760px)')
    const handleViewportChange = (event) => {
      setIsMobile(event.matches)
      if (!event.matches) setMenuOpen(false)
    }

    mediaQuery.addEventListener('change', handleViewportChange)
    return () => mediaQuery.removeEventListener('change', handleViewportChange)
  }, [])

  useEffect(() => {
    if (isMobile && menuOpen) firstNavLinkRef.current?.focus()
  }, [isMobile, menuOpen])

  useEffect(() => {
    if (!menuOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  const closeMenu = () => {
    setMenuOpen(false)
    if (isMobile) menuButtonRef.current?.focus()
  }

  return (
    <div className="portal-shell">
      <aside
        className={`sidebar${menuOpen ? ' sidebar-open' : ''}`}
        id="portal-sidebar"
        aria-label="Main navigation"
        aria-hidden={isMobile && !menuOpen}
        inert={isMobile && !menuOpen}
      >
        <div className="sidebar-brand">
          <BrandMark />
          <button className="mobile-close icon-button" onClick={closeMenu} aria-label="Close navigation"><X size={20} /></button>
        </div>
        <div className="workspace-switcher">
          <div className="workspace-avatar"><Building2 size={17} /></div>
          <div className="workspace-copy"><strong>Northstar Inc.</strong><span>Company portal</span></div>
        </div>
        <p className="nav-label">WORKSPACE</p>
        <nav className="primary-nav">
          {navigation.map(({ label, to, icon: Icon, end, badge }, index) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              ref={index === 0 ? firstNavLinkRef : undefined}
              onClick={closeMenu}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              {badge && <span className="nav-badge">{badge}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <div className="note-icon"><Command size={16} /></div>
            <div><strong>Good things happen</strong><span>when we work together.</span></div>
          </div>
          <div className="sidebar-profile">
            <div className="profile-avatar">JD</div>
            <div className="profile-info"><strong>Jamie Davis</strong><span>Team member</span></div>
          </div>
        </div>
      </aside>
      {menuOpen && <button className="mobile-scrim" onClick={closeMenu} aria-label="Close navigation overlay" />}
      <main className="main-panel">
        <header className="topbar">
          <button
            ref={menuButtonRef}
            className="mobile-menu icon-button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation"
            aria-expanded={menuOpen}
            aria-controls="portal-sidebar"
          >
            <Menu size={21} />
          </button>
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>{pageName}</strong></div>
          <div className="topbar-actions">
            <a className="search-shortcut" href="/employees" aria-label="Browse employee directory"><Search size={16} /><span>Employee directory</span></a>
            <span className="topbar-divider" />
            <NavLink
              className="notification-button icon-button"
              to="/announcements"
              aria-label={unreadCount ? `${unreadCount} unread announcements` : 'Announcements'}
            >
              <Bell size={19} />{unreadCount > 0 && <i aria-hidden="true" />}
            </NavLink>
            <span className="topbar-avatar" title="Jamie Davis">JD</span>
          </div>
        </header>
        <div className="page-content"><Outlet context={{ company: data.company }} /></div>
        <footer className="footer"><span>© {currentYear} Northstar Technologies, Inc.</span><span>Made for people, by people <span className="footer-heart">♥</span></span></footer>
      </main>
    </div>
  )
}
