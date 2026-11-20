import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  BadgeCheck,
  FlaskConical,
  Mail,
  MapPin,
  Phone,
  Check,
  Eye,
  FileText,
  X,
} from 'lucide-react'
import { getAdminLabByIdRequest } from '../../api/adminApi'
import RejectDialog from '../../components/admin/RejectDialog'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import Pagination from '../../components/ui/Pagination'
import { usePagination } from '../../hooks/usePagination'
import {
  approveLab,
  clearAdminActionError,
  fetchPendingLabs,
  rejectLab,
  selectAdmin,
} from '../../store/adminSlice'
import { extractApiError } from '../../utils/apiError'
import { unwrapApiResponse } from '../../utils/apiResponse'
import { formatDate, shortId } from '../../utils/format'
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

function AdminLabsPage() {
  const dispatch = useDispatch()
  const admin = useSelector(selectAdmin)

  const [viewedLab, setViewedLab] = useState(null)
  const [viewLoading, setViewLoading] = useState(false)
  const [viewError, setViewError] = useState(null)
  const [rejectTarget, setRejectTarget] = useState(null)

  useEffect(() => {
    if (admin.pendingLabsStatus === 'idle') {
      dispatch(fetchPendingLabs())
    }
  }, [dispatch, admin.pendingLabsStatus])

  useEffect(() => {
    return () => {
      dispatch(clearAdminActionError())
    }
  }, [dispatch])

  const labs = admin.pendingLabs ?? []

  const {
    page,
    setPage,
    totalPages,
    pagedItems,
    rangeStart,
    rangeEnd,
    pageSize,
  } = usePagination(labs)

  const loading =
    admin.pendingLabsStatus === 'loading' ||
    admin.pendingLabsStatus === 'idle'

  const openDetails = async (labId) => {
    setViewError(null)
    setViewLoading(true)
    setViewedLab({ labId })

    try {
      const response = await getAdminLabByIdRequest(labId)
      setViewedLab(unwrapApiResponse(response))
    } catch (error) {
      setViewedLab(null)
      setViewError(extractApiError(error).message)
    } finally {
      setViewLoading(false)
    }
  }

  const closeDetails = () => {
    setViewedLab(null)
    setViewError(null)
  }

  const handleApprove = async (labId) => {
    try {
      await dispatch(approveLab(labId)).unwrap()
      if (viewedLab?.labId === labId) {
        closeDetails()
      }
    } catch {
      // surfaced via admin.actionError
    }
  }

  const handleReject = async (labId, reason) => {
    await dispatch(rejectLab({ labId, reason })).unwrap()
    setRejectTarget(null)
    if (viewedLab?.labId === labId) {
      closeDetails()
    }
  }

  const isPendingStatus =
    (viewedLab?.verificationStatus ?? 'Pending') === 'Pending'

  const formatAddress = (lab) =>
    [lab?.addressLine, lab?.city, lab?.district, lab?.state]
      .filter(Boolean)
      .join(', ')

  return (
    <div className="space-y-5">
      <PageHeader
        title="Lab verification"
        description="Review pending lab applications — view full details, then approve or reject."
        actions={<Badge tone="amber">{labs.length} pending</Badge>}
      />

      <InlineAlert
        variant="error"
        message={admin.actionError || admin.pendingLabsError || ''}
      />

      {loading ? (
        <LoadingState label="Loading pending labs..." />
      ) : labs.length === 0 ? (
        <EmptyState
          icon={BadgeCheck}
          title="No pending lab applications"
          description="All lab applications have been reviewed. New applications will appear here."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80">
                  <th className={cn(TH_CLASS, 'w-14')}>Sl.No</th>
                  <th className={TH_CLASS}>Lab name</th>
                  <th className={TH_CLASS}>License no.</th>
                  <th className={TH_CLASS}>Address</th>
                  <th className={cn(TH_CLASS, 'text-right')}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {pagedItems.map((lab, index) => {
                  const acting = admin.pendingActionId === lab.labId

                  return (
                    <tr
                      key={lab.labId}
                      className="border-b border-slate-100 transition last:border-b-0 hover:bg-slate-50/60"
                    >
                      <td className="px-4 py-3 text-sm font-semibold text-slate-500">
                        {(page - 1) * pageSize + index + 1}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-bold text-slate-900">
                          {lab.labName}
                        </p>
                        <p className="flex items-center gap-1 text-xs text-slate-400">
                          <Mail className="h-3 w-3" />
                          {lab.email}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-slate-700">
                        {lab.licenseNumber || '—'}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {formatAddress(lab) || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openDetails(lab.labId)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Button>
                          <Button
                            variant="success"
                            size="sm"
                            loading={acting}
                            disabled={acting}
                            onClick={() => handleApprove(lab.labId)}
                          >
                            <Check className="h-3.5 w-3.5" />
                            Approve
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={acting}
                            onClick={() => setRejectTarget(lab)}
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
      {!loading && labs.length > 0 && (
        <p className="mt-3 text-center text-xs font-semibold text-slate-500">
          {rangeStart}–{rangeEnd} of {labs.length} lab
          {labs.length === 1 ? '' : 's'}
        </p>
      )}

      {viewError && (
        <InlineAlert variant="error" message={viewError} />
      )}

      {(viewedLab || viewLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-50 text-violet-600">
                  <FlaskConical className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Lab details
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
                <LoadingState label="Loading lab details..." />
              ) : viewedLab ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-sky-400 text-lg font-bold text-white">
                      {(viewedLab.labName || 'LB')
                        .slice(0, 2)
                        .toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-lg font-extrabold text-slate-900">
                        {viewedLab.labName}
                      </p>
                      <p className="text-sm text-slate-500">
                        License {viewedLab.licenseNumber || '—'}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <Badge
                          tone={
                            viewedLab.verificationStatus ===
                            'Approved'
                              ? 'emerald'
                              : viewedLab.verificationStatus ===
                                  'Rejected'
                                ? 'rose'
                                : 'amber'
                          }
                        >
                          {viewedLab.verificationStatus || 'Pending'}
                        </Badge>
                        <span className="text-xs text-slate-400">
                          {shortId(viewedLab.labId)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {viewedLab.rejectionReason && (
                    <InlineAlert
                      variant="error"
                      message={`Rejection reason: ${viewedLab.rejectionReason}`}
                    />
                  )}

                  <div className="grid gap-3 sm:grid-cols-2">
                    <DetailRow
                      icon={Mail}
                      label="Email"
                      value={viewedLab.email}
                    />
                    <DetailRow
                      icon={Phone}
                      label="Phone number"
                      value={viewedLab.phoneNumber}
                    />
                    <DetailRow
                      icon={FileText}
                      label="License number"
                      value={viewedLab.licenseNumber}
                    />
                    <DetailRow
                      icon={BadgeCheck}
                      label="Applied on"
                      value={formatDate(viewedLab.createdAt)}
                    />
                    <DetailRow
                      icon={MapPin}
                      label="Address"
                      value={formatAddress(viewedLab)}
                    />
                    <DetailRow
                      icon={MapPin}
                      label="City / District / State"
                      value={[
                        viewedLab.city,
                        viewedLab.district,
                        viewedLab.state,
                      ]
                        .filter(Boolean)
                        .join(' / ')}
                    />
                  </div>

                  {viewedLab.description && (
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                        Description
                      </p>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {viewedLab.description}
                      </p>
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            {viewedLab && !viewLoading && (
              <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 px-5 py-4">
                <Button variant="outline" onClick={closeDetails}>
                  Close
                </Button>
                {isPendingStatus && (
                  <>
                    <Button
                      variant="danger"
                      disabled={
                        admin.pendingActionId === viewedLab.labId
                      }
                      onClick={() =>
                        setRejectTarget({
                          labId: viewedLab.labId,
                          labName: viewedLab.labName,
                        })
                      }
                    >
                      <X className="h-4 w-4" />
                      Reject
                    </Button>
                    <Button
                      variant="success"
                      loading={
                        admin.pendingActionId === viewedLab.labId
                      }
                      onClick={() =>
                        handleApprove(viewedLab.labId)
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
          title="Reject lab application"
          description={`Reject ${
            rejectTarget.labName || 'this lab'
          }. The reason will be shared with the applicant.`}
          onCancel={() => setRejectTarget(null)}
          onSubmit={(reason) =>
            handleReject(rejectTarget.labId, reason)
          }
        />
      )}
    </div>
  )
}

export default AdminLabsPage
