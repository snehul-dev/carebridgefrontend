import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  BadgeCheck,
  Building2,
  Check,
  Eye,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Stethoscope,
  User,
  X,
} from 'lucide-react'
import { getAdminDoctorByIdRequest } from '../../api/adminApi'
import RejectDialog from '../../components/admin/RejectDialog'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import Pagination from '../../components/ui/Pagination'
import { usePagination } from '../../hooks/usePagination'
import {
  approveDoctor,
  clearAdminActionError,
  fetchPendingDoctors,
  rejectDoctor,
  selectAdmin,
} from '../../store/adminSlice'
import { extractApiError } from '../../utils/apiError'
import { unwrapApiResponse } from '../../utils/apiResponse'
import { formatCurrency, formatDate, shortId } from '../../utils/format'
import { cn } from '../../utils/cn'

const TH_CLASS =
  'px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500'

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-3">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
      <div className="min-w-0">
        <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </dt>
        <dd className="mt-0.5 break-words text-sm font-semibold text-slate-700">
          {value || '—'}
        </dd>
      </div>
    </div>
  )
}

function AdminDoctorsPage() {
  const dispatch = useDispatch()
  const admin = useSelector(selectAdmin)

  const [viewedDoctor, setViewedDoctor] = useState(null)
  const [viewLoading, setViewLoading] = useState(false)
  const [viewError, setViewError] = useState(null)
  const [rejectTarget, setRejectTarget] = useState(null)

  useEffect(() => {
    if (admin.pendingDoctorsStatus === 'idle') {
      dispatch(fetchPendingDoctors())
    }
  }, [dispatch, admin.pendingDoctorsStatus])

  useEffect(() => {
    return () => {
      dispatch(clearAdminActionError())
    }
  }, [dispatch])

  const doctors = admin.pendingDoctors ?? []

  const {
    page,
    setPage,
    totalPages,
    pagedItems,
    rangeStart,
    rangeEnd,
    pageSize,
  } = usePagination(doctors)

  const loading =
    admin.pendingDoctorsStatus === 'loading' ||
    admin.pendingDoctorsStatus === 'idle'

  const openDetails = async (doctorId) => {
    setViewError(null)
    setViewLoading(true)
    setViewedDoctor({ doctorId })

    try {
      const response = await getAdminDoctorByIdRequest(doctorId)
      setViewedDoctor(unwrapApiResponse(response))
    } catch (error) {
      setViewedDoctor(null)
      setViewError(extractApiError(error).message)
    } finally {
      setViewLoading(false)
    }
  }

  const closeDetails = () => {
    setViewedDoctor(null)
    setViewError(null)
  }

  const handleApprove = async (doctorId) => {
    try {
      await dispatch(approveDoctor(doctorId)).unwrap()
      if (viewedDoctor?.doctorId === doctorId) {
        closeDetails()
      }
    } catch {
      // surfaced via admin.actionError
    }
  }

  const handleReject = async (doctorId, reason) => {
    await dispatch(rejectDoctor({ doctorId, reason })).unwrap()
    setRejectTarget(null)
    if (viewedDoctor?.doctorId === doctorId) {
      closeDetails()
    }
  }

  const isPendingStatus =
    (viewedDoctor?.verificationStatus ?? 'Pending') === 'Pending'

  return (
    <div className="space-y-5">
      <PageHeader
        title="Doctor verification"
        description="Review pending doctor applications — view full details, then approve or reject."
        actions={
          <Badge tone="amber">
            {doctors.length} pending
          </Badge>
        }
      />

      <InlineAlert
        variant="error"
        message={admin.actionError || admin.pendingDoctorsError || ''}
      />

      {loading ? (
        <LoadingState label="Loading pending doctors..." />
      ) : doctors.length === 0 ? (
        <EmptyState
          icon={BadgeCheck}
          title="No pending doctor applications"
          description="All doctor applications have been reviewed. New applications will appear here."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80">
                  <th className={cn(TH_CLASS, 'w-14')}>Sl.No</th>
                  <th className={TH_CLASS}>Doctor name</th>
                  <th className={TH_CLASS}>Specialisation</th>
                  <th className={TH_CLASS}>Experience</th>
                  <th className={TH_CLASS}>Hospital / Clinic</th>
                  <th
                    className={cn(TH_CLASS, 'text-right')}
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {pagedItems.map((doctor, index) => {
                  const acting =
                    admin.pendingActionId === doctor.doctorId

                  return (
                    <tr
                      key={doctor.doctorId}
                      className="border-b border-slate-100 transition last:border-b-0 hover:bg-slate-50/60"
                    >
                      <td className="px-4 py-3 text-sm font-semibold text-slate-500">
                        {(page - 1) * pageSize + index + 1}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-bold text-slate-900">
                          {doctor.fullName}
                        </p>
                        <p className="flex items-center gap-1 text-xs text-slate-400">
                          <Mail className="h-3 w-3" />
                          {doctor.email}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone="violet">
                          {doctor.specialization || '—'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-slate-700">
                        {doctor.experienceYears ?? 0} yrs
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {doctor.hospitalOrClinicName || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              openDetails(doctor.doctorId)
                            }
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Button>
                          <Button
                            variant="success"
                            size="sm"
                            loading={acting}
                            disabled={acting}
                            onClick={() =>
                              handleApprove(doctor.doctorId)
                            }
                          >
                            <Check className="h-3.5 w-3.5" />
                            Approve
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={acting}
                            onClick={() =>
                              setRejectTarget(doctor)
                            }
                          >
                            <X className="h-3.5 w-3.5" />
                            Reject
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      {!loading && doctors.length > 0 && (
        <p className="mt-3 text-center text-xs font-semibold text-slate-500">
          {rangeStart}–{rangeEnd} of {doctors.length} doctor
          {doctors.length === 1 ? '' : 's'}
        </p>
      )}

      {viewError && (
        <InlineAlert variant="error" message={viewError} />
      )}

      {(viewedDoctor || viewLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
                  <Stethoscope className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Doctor details
                  </h2>
                  <p className="text-xs text-slate-500">
                    Full application as submitted
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDetails}
                className="grid h-9 w-9 place-items-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="px-5 py-4">
              {viewLoading ? (
                <LoadingState label="Loading doctor details..." />
              ) : viewedDoctor ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <Avatar
                      firstName={viewedDoctor.firstName}
                      lastName={viewedDoctor.lastName}
                      size="lg"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-lg font-extrabold text-slate-900">
                        {viewedDoctor.firstName}{' '}
                        {viewedDoctor.lastName}
                      </p>
                      <p className="text-sm text-slate-500">
                        {viewedDoctor.specialization} ·{' '}
                        {viewedDoctor.qualification}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <Badge
                          tone={
                            viewedDoctor.verificationStatus ===
                            'Approved'
                              ? 'emerald'
                              : viewedDoctor.verificationStatus ===
                                  'Rejected'
                                ? 'rose'
                                : 'amber'
                          }
                        >
                          {viewedDoctor.verificationStatus ||
                            'Pending'}
                        </Badge>
                        <span className="text-xs text-slate-400">
                          {shortId(viewedDoctor.doctorId)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {viewedDoctor.rejectionReason && (
                    <InlineAlert
                      variant="error"
                      message={`Rejection reason: ${viewedDoctor.rejectionReason}`}
                    />
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    <DetailRow
                      icon={Mail}
                      label="Email"
                      value={viewedDoctor.email}
                    />
                    <DetailRow
                      icon={Phone}
                      label="Phone number"
                      value={viewedDoctor.phoneNumber}
                    />
                    <DetailRow
                      icon={User}
                      label="License number"
                      value={viewedDoctor.licenseNumber}
                    />
                    <DetailRow
                      icon={GraduationCap}
                      label="Qualification"
                      value={viewedDoctor.qualification}
                    />
                    <DetailRow
                      icon={Stethoscope}
                      label="Specialization"
                      value={viewedDoctor.specialization}
                    />
                    <DetailRow
                      icon={BadgeCheck}
                      label="Experience"
                      value={`${viewedDoctor.experienceYears ?? 0} years`}
                    />
                    <DetailRow
                      icon={Building2}
                      label="Hospital / Clinic"
                      value={viewedDoctor.hospitalOrClinicName}
                    />
                    <DetailRow
                      icon={BadgeCheck}
                      label="Consultation fee"
                      value={formatCurrency(
                        viewedDoctor.consultationFee,
                      )}
                    />
                    <DetailRow
                      icon={MapPin}
                      label="Address"
                      value={[
                        viewedDoctor.address,
                        viewedDoctor.city,
                        viewedDoctor.district,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    />
                    <DetailRow
                      icon={User}
                      label="Applied on"
                      value={formatDate(viewedDoctor.createdAt)}
                    />
                  </div>

                  {viewedDoctor.bio && (
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        Bio
                      </p>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {viewedDoctor.bio}
                      </p>
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            {viewedDoctor && !viewLoading && (
              <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 px-5 py-4">
                <Button variant="outline" onClick={closeDetails}>
                  Close
                </Button>
                {isPendingStatus && (
                  <>
                    <Button
                      variant="danger"
                      disabled={
                        admin.pendingActionId ===
                        viewedDoctor.doctorId
                      }
                      onClick={() =>
                        setRejectTarget({
                          doctorId: viewedDoctor.doctorId,
                          fullName:
                            `${viewedDoctor.firstName} ${viewedDoctor.lastName}`.trim(),
                        })
                      }
                    >
                      <X className="h-4 w-4" />
                      Reject
                    </Button>
                    <Button
                      variant="success"
                      loading={
                        admin.pendingActionId ===
                        viewedDoctor.doctorId
                      }
                      onClick={() =>
                        handleApprove(viewedDoctor.doctorId)
                      }
                    >
                      <Check className="h-4 w-4" />
                      Approve
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {rejectTarget && (
        <RejectDialog
          title="Reject doctor application"
          description={`Reject ${
            rejectTarget.fullName || 'this doctor'
          }. The reason will be shared with the applicant.`}
          onCancel={() => setRejectTarget(null)}
          onSubmit={(reason) =>
            handleReject(rejectTarget.doctorId, reason)
          }
        />
      )}
    </div>
  )
}

export default AdminDoctorsPage
