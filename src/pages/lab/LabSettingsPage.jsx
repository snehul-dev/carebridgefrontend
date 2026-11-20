import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bell,
  ClipboardList,
  FlaskConical,
  KeyRound,
  Lock,
  Mail,
  Settings,
  ShieldCheck,
  TestTube,
  Upload,
  User,
} from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import InlineAlert from '../../components/ui/InlineAlert'
import PageHeader from '../../components/ui/PageHeader'
import { logout, selectAuth } from '../../store/authSlice'
import { selectProfile } from '../../store/profileSlice'
import { ROLE_LABELS } from '../../utils/roles'
import { shortId } from '../../utils/format'

const QUICK_LINKS = [
  {
    to: '/lab/profile',
    icon: User,
    title: 'Profile',
    description: 'Personal details and laboratory profile.',
  },
  {
    to: '/lab/test-requests',
    icon: ClipboardList,
    title: 'Test requests',
    description: 'Accept or reject incoming test requests.',
  },
  {
    to: '/lab/reports',
    icon: TestTube,
    title: 'Report history',
    description: 'Search and download uploaded lab reports.',
  },
  {
    to: '/lab/reports/upload',
    icon: Upload,
    title: 'Upload report',
    description: 'Attach a PDF report to a test request.',
  },
]

const COMING_SOON = [
  {
    icon: Bell,
    title: 'Notifications',
    description: 'Choose how you are alerted for new requests and results.',
  },
  {
    icon: KeyRound,
    title: 'Password & security',
    description: 'Change your password and manage active sessions.',
  },
]

function LabSettingsPage() {
  const dispatch = useDispatch()
  const { user } = useSelector(selectAuth)
  const profile = useSelector(selectProfile)
  const data = profile.data
  const lab = data?.labProfile

  const displayName =
    [data?.firstName, data?.lastName].filter(Boolean).join(' ') ||
    user?.email ||
    'Laboratory'

  const handleLogout = () => {
    dispatch(logout())
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        description="Manage your account and workspace preferences."
      />

      <InlineAlert variant="error" message={profile.error} />

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Account</h2>
                <p className="text-xs text-slate-500">
                  Your CareBridge sign-in details.
                </p>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-600">
                <Settings className="h-5 w-5" />
              </span>
            </div>

            <dl className="mt-4 space-y-3">
              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
                <Mail className="mt-0.5 h-4 w-4 text-blue-600" />
                <div className="min-w-0">
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Email
                  </dt>
                  <dd className="mt-0.5 break-all text-sm font-semibold text-slate-700">
                    {data?.email || user?.email || '—'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 text-emerald-600" />
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Role
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-slate-700">
                    {ROLE_LABELS[user?.role] ?? user?.role ?? '—'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
                <FlaskConical className="mt-0.5 h-4 w-4 text-blue-600" />
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Laboratory
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-slate-700">
                    {lab?.labName || '—'}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
                <User className="mt-0.5 h-4 w-4 text-blue-600" />
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Account ID
                  </dt>
                  <dd className="mt-0.5 text-sm font-semibold text-slate-700">
                    {data?.id ? shortId(data.id) : '—'}
                  </dd>
                </div>
              </div>
            </dl>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <p className="text-xs leading-5 text-slate-500">
                Signed in as{' '}
                <span className="font-semibold text-slate-700">
                  {displayName}
                </span>
                . Edit personal details from your profile.
              </p>
              <Link
                to="/lab/profile"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
              >
                Open profile
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>

          <section>
            <h2 className="text-sm font-bold text-slate-900">
              Workspace shortcuts
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {QUICK_LINKS.map(({ to, icon: Icon, title, description }) => (
                <Link key={to} to={to} className="group">
                  <Card className="h-full p-4 transition group-hover:border-blue-300 group-hover:shadow-md">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-3 flex items-center gap-1.5 text-sm font-bold text-slate-900">
                      {title}
                      <ArrowRight className="h-3.5 w-3.5 -translate-x-0.5 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {description}
                    </p>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <Card className="bg-gradient-to-br from-slate-900 to-blue-800 p-5 text-white">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15">
              <Lock className="h-5 w-5" />
            </span>
            <h3 className="mt-3 text-sm font-bold">Session</h3>
            <p className="mt-1 text-xs leading-5 text-slate-300">
              Signing out ends this session on the current device. You can sign
              back in anytime with your email and password.
            </p>
            <Button
              variant="secondary"
              className="mt-4 w-full bg-white text-slate-900 hover:bg-blue-50"
              onClick={handleLogout}
            >
              Sign out
            </Button>
          </Card>

          <Card className="p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Account status
            </h3>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              {lab?.isVerified
                ? 'Your laboratory is verified and visible to the CareBridge network.'
                : 'Your laboratory registration is awaiting administrator verification.'}
            </p>
            <Link
              to="/"
              className="mt-4 inline-flex text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              Back to CareBridge home
            </Link>
          </Card>
        </div>
      </div>

      <section>
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-slate-900">More settings</h2>
          <Badge tone="neutral">Coming soon</Badge>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {COMING_SOON.map(({ icon: Icon, title, description }) => (
            <Card key={title} className="p-5">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-500">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-3 text-sm font-bold text-slate-900">{title}</h3>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                {description}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}

export default LabSettingsPage
