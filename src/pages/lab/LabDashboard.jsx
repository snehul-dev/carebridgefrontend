import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  BadgeCheck,
  Building2,
  CalendarCheck,
  FileText,
  FlaskConical,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Card from '../../components/ui/Card'
import InlineAlert from '../../components/ui/InlineAlert'
import PageHeader from '../../components/ui/PageHeader'
import { selectAuth } from '../../store/authSlice'
import { selectProfile } from '../../store/profileSlice'

const COMING_SOON = [
  {
    icon: CalendarCheck,
    title: 'Test bookings',
    description: 'Receive and manage lab test appointments.',
  },
  {
    icon: FileText,
    title: 'Lab reports',
    description: 'Publish reports for patients and doctors.',
  },
  {
    icon: FlaskConical,
    title: 'Test catalog',
    description: 'Manage available tests, pricing, and preparation notes.',
  },
]

function LabDashboard() {
  const { user } = useSelector(selectAuth)
  const profile = useSelector(selectProfile)
  const data = profile.data
  const lab = data?.labProfile
  const location = [lab?.addressLine, lab?.city, lab?.district, lab?.state]
    .filter(Boolean)
    .join(', ')

  return (
    <div className="space-y-5">
      <PageHeader
        title={lab?.labName || user?.email || 'Laboratory dashboard'}
        description="Your laboratory profile and workspace."
      />

      <InlineAlert variant="error" message={profile.error} />

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-400 text-white">
              <FlaskConical className="h-8 w-8" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-extrabold text-slate-900">
                  {lab?.labName || 'Laboratory'}
                </h2>
                {lab?.isVerified ? (
                  <Badge tone="emerald">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Verified
                  </Badge>
                ) : (
                  <Badge tone="amber">Pending verification</Badge>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-500">
                {lab?.description || 'Laboratory services on CareBridge.'}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
              <Mail className="mt-0.5 h-4 w-4 text-blue-600" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Email
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-700">
                  {data?.email || user?.email || '—'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
              <Phone className="mt-0.5 h-4 w-4 text-blue-600" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Phone
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-700">
                  {data?.phoneNumber || '—'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
              <Building2 className="mt-0.5 h-4 w-4 text-blue-600" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  License
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-700">
                  {lab?.licenseNumber || '—'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
              <MapPin className="mt-0.5 h-4 w-4 text-blue-600" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Location
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-700">
                  {location || '—'}
                </p>
              </div>
            </div>
          </div>

          {lab?.bio && (
            <div className="mt-5 rounded-xl border border-slate-200 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                About
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">{lab.bio}</p>
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card className="bg-gradient-to-br from-blue-600 to-sky-500 p-5 text-white">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15">
              <Sparkles className="h-5 w-5" />
            </span>
            <h3 className="mt-3 text-sm font-bold">Lab workspace coming soon</h3>
            <p className="mt-1 text-xs leading-5 text-blue-50">
              Test bookings, report publishing, and catalog management are
              being prepared for your account.
            </p>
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

      <section className="grid gap-3 sm:grid-cols-3">
        {COMING_SOON.map(({ icon: Icon, title, description }) => (
          <Card key={title} className="p-5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-500">
              <Icon className="h-5 w-5" />
            </span>
            <h3 className="mt-3 text-sm font-bold text-slate-900">{title}</h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {description}
            </p>
            <Badge tone="neutral" className="mt-3">
              Coming soon
            </Badge>
          </Card>
        ))}
      </section>
    </div>
  )
}

export default LabDashboard
