import {
  ArrowRight,
  BriefcaseMedical,
  MapPin,
  ShieldCheck,
  Star,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Avatar from '../ui/Avatar'
import Badge from '../ui/Badge'
import Card from '../ui/Card'
import {
  formatCurrency,
  getFullName,
} from '../../utils/format'

function DoctorCard({ doctor }) {
  const name = getFullName(doctor?.firstName, doctor?.lastName)
  const location = [doctor?.city, doctor?.district].filter(Boolean).join(', ')

  return (
    <Card className="group flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
      <div className="flex items-start gap-4">
        <Avatar
          firstName={doctor?.firstName}
          lastName={doctor?.lastName}
          src={doctor?.profileImageUrl}
          size="lg"
          rounded="xl"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-base font-bold text-slate-900">
                Dr. {name}
              </h3>
              <p className="mt-0.5 truncate text-sm font-medium text-blue-600">
                {doctor?.specializationName || 'General medicine'}
              </p>
            </div>
            {doctor?.isVerified && (
              <span
                className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600"
                title="Verified doctor"
              >
                <ShieldCheck className="h-4 w-4" />
              </span>
            )}
          </div>

          <p className="mt-2 line-clamp-1 text-xs font-medium text-slate-500">
            {doctor?.qualification || 'Qualification not listed'}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Badge tone="blue">
          <BriefcaseMedical className="h-3 w-3" />
          {doctor?.experienceYears ?? 0} yrs exp
        </Badge>
        <Badge tone="emerald">
          <Star className="h-3 w-3" />
          {formatCurrency(doctor?.consultationFee)}
        </Badge>
      </div>

      <div className="mt-4 space-y-1.5 text-xs text-slate-500">
        <p className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">
            {doctor?.hospitalOrClinicName || location || 'Location not listed'}
          </span>
        </p>
        {doctor?.hospitalOrClinicName && location && (
          <p className="pl-5 truncate">{location}</p>
        )}
      </div>

      <div className="mt-auto pt-5">
        <Link
          to={`/doctors/${doctor?.id}`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-600"
        >
          View profile & book
          <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </Link>
      </div>
    </Card>
  )
}

export default DoctorCard
