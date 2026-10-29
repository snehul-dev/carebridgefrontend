import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  Stethoscope,
  X,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import Brand from './Brand'
import Avatar from '../ui/Avatar'
import { ROLES } from '../../constants/auth'
import { resetAppointments } from '../../store/appointmentsSlice'
import { logout, selectAuth } from '../../store/authSlice'
import { resetDoctors } from '../../store/doctorsSlice'
import { clearProfile, fetchMyProfile, selectProfile } from '../../store/profileSlice'
import { getRoleHome, ROLE_LABELS } from '../../utils/roles'
import { cn } from '../../utils/cn'

const NAV_BY_ROLE = {
  [ROLES.PATIENT]: [
    { to: '/patient/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/patient/appointments', label: 'My appointments', icon: CalendarDays },
    { to: '/doctors', label: 'Find doctors', icon: Stethoscope },
  ],
  [ROLES.DOCTOR]: [
    { to: '/doctor/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/doctor/appointments', label: 'Appointments', icon: CalendarDays },
  ],
  [ROLES.LAB]: [
    { to: '/lab/dashboard', label: 'Overview', icon: LayoutDashboard },
  ],
}

function SidebarContent({ user, onNavigate }) {
  const role = user?.role
  const navItems = NAV_BY_ROLE[role] ?? []

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-6">
        <Brand />
      </div>

      <nav className="flex-1 space-y-1 px-3" aria-label="Main navigation">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
          Menu
        </p>
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition',
                isActive
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
              )
            }
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="m-3 rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 p-4 text-white">
        <p className="text-sm font-bold">Need help?</p>
        <p className="mt-1 text-xs leading-5 text-blue-50">
          Our care team is here for you. Reach out any time.
        </p>
        <a
          href="mailto:support@carebridge.health"
          className="mt-3 inline-flex text-xs font-bold text-white underline underline-offset-2"
        >
          support@carebridge.health
        </a>
      </div>

      <div className="border-t border-slate-200 p-3">
        <Link
          to={getRoleHome(role)}
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-slate-50"
        >
          <Avatar
            firstName={user?.firstName}
            lastName={user?.lastName}
            src={user?.profileImageUrl}
            size="sm"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">
              {user?.name}
            </p>
            <p className="truncate text-xs text-slate-500">
              {ROLE_LABELS[role] ?? role}
            </p>
          </div>
        </Link>
      </div>
    </div>
  )
}

function DashboardLayout() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, accessToken } = useSelector(selectAuth)
  const profile = useSelector(selectProfile)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    if (accessToken && profile.status === 'idle') {
      dispatch(fetchMyProfile())
    }
  }, [accessToken, dispatch, profile.status])

  const profileData = profile.data
  const displayUser = {
    ...user,
    firstName: profileData?.firstName,
    lastName: profileData?.lastName,
    profileImageUrl: profileData?.profileImageUrl,
    name:
      [profileData?.firstName, profileData?.lastName]
        .filter(Boolean)
        .join(' ')
        .trim() ||
      user?.email ||
      'CareBridge user',
  }

  const navItems = NAV_BY_ROLE[user?.role] ?? []
  const currentItem = [...navItems]
    .sort((a, b) => b.to.length - a.to.length)
    .find((item) => location.pathname.startsWith(item.to))
  const pageTitle = currentItem?.label ?? 'Dashboard'

  const handleLogout = () => {
    dispatch(logout())
    dispatch(clearProfile())
    dispatch(resetAppointments())
    dispatch(resetDoctors())
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#eef7ff] text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block">
        <SidebarContent user={displayUser} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-2xl">
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-xl text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent
              user={displayUser}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/85 backdrop-blur">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600">
                {ROLE_LABELS[user?.role] ?? 'CareBridge'} portal
              </p>
              <p className="truncate text-sm font-bold text-slate-900">
                {pageTitle}
              </p>
            </div>

            <div className="hidden items-center gap-3 sm:flex">
              <div className="text-right">
                <p className="text-sm font-bold leading-4 text-slate-900">
                  {displayUser.name}
                </p>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
              <Avatar
                firstName={displayUser.firstName}
                lastName={displayUser.lastName}
                src={displayUser.profileImageUrl}
                size="sm"
              />
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="grid h-10 w-10 place-items-center rounded-xl text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
