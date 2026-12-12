import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Building2, Network, UsersRound, ContactRound,
  Megaphone, Menu, X, Search, Bell, Command, LogOut, ShieldCheck, UserRound,
} from 'lucide-react'
import BrandMark from '../components/BrandMark'
import StatePanel from '../components/StatePanel'
import { useAuth } from '../auth/useAuth'
import { usePortalData } from '../data/usePortalData'

const currentYear = new Date().getFullYear()

const navigation = [
  { label: 'Overview', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Company', to: '/company', icon: Building2 },
  { label: 'Departments', to: '/departments', icon: Network },
  { label: 'Employees', to: '/employees', icon: UsersRound },
  { label: 'Contacts', to: '/contacts', icon: ContactRound },
  { label: 'Announcements', to: '/announcements', icon: Megaphone },
]

const roleNavigation = [
  { label: 'My profile', to: '/profile', icon: UserRound },
  { label: 'User management', to: '/users', icon: ShieldCheck, roles: ['ADMIN'] },
]

const pageNames = {
  '/': 'Overview', '/company': 'Company', '/departments': 'Departments',
  '/employees': 'Employees', '/contacts': 'Contacts', '/announcements': 'Announcements',
  '/profile': 'My profile', '/users': 'User management', '/access-denied': 'Access denied',
}

export default function PortalLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 760px)').matches)
  const location = useLocation()
  const { data, loading, error, realtimeError, refresh } = usePortalData()
  const { user, profile, signOut } = useAuth()
  const company = data.company
  const pageName = pageNames[location.pathname] || 'Page not found'
  const menuButtonRef = useRef(null)
  const firstNavLinkRef = useRef(null)
  const profileName = profile.full_name || user.email
  const profileInitials = profileName.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()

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

  async function handleSignOut() {
    setSignOutError('')
    try {
      await signOut()
    } catch (signOutFailure) {
      setSignOutError(signOutFailure.message || 'Unable to sign out. Please try again.')
    }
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
          <div className="workspace-copy"><strong>{company?.name || 'Company portal'}</strong><span>Company portal</span></div>
        </div>
        <p className="nav-label">WORKSPACE</p>
        <nav className="primary-nav">
          {navigation.map(({ label, to, icon: Icon, end }, index) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              ref={index === 0 ? firstNavLinkRef : undefined}
              onClick={closeMenu}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <nav className="primary-nav role-navigation" aria-label="Account navigation">
          {roleNavigation
            .filter((item) => !item.roles || item.roles.includes(profile.role))
            .map(({ label, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={closeMenu}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              </NavLink>
            ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <div className="note-icon"><Command size={16} /></div>
            <div><strong>Good things happen</strong><span>when we work together.</span></div>
          </div>
          <div className="sidebar-profile">
            <div className="profile-avatar">{profileInitials}</div>
            <div className="profile-info"><strong>{profileName}</strong><span>{profile.role}</span></div>
            <button className="signout-button" type="button" onClick={handleSignOut} aria-label="Sign out" title="Sign out"><LogOut size={16} /></button>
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
            <Link className="search-shortcut" to="/employees" aria-label="Browse employee directory"><Search size={16} /><span>Employee directory</span></Link>
            <span className="topbar-divider" />
            <NavLink
              className="notification-button icon-button"
              to="/announcements"
              aria-label="Announcements"
            >
              <Bell size={19} />
            </NavLink>
            <span className="topbar-avatar" title={profileName}>{profileInitials}</span>
          </div>
        </header>
        <div className="page-content">
          {(error || realtimeError || signOutError) && (
            <div className="portal-alert" role="alert">
              <span>{error || realtimeError || signOutError}</span>
              {error && <button type="button" onClick={refresh}>Retry</button>}
            </div>
          )}
          {loading ? <StatePanel loading title="Loading company information" /> : <Outlet context={data} />}
        </div>
        <footer className="footer"><span>© {currentYear} {company?.fullName || company?.name || 'Company Portal'}</span><span>Made for people, by people <span className="footer-heart">♥</span></span></footer>
      </main>
    </div>
  )
}
