import { useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Hourglass,
  RefreshCw,
  TestTube,
  User,
  XCircle,
} from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import StatCard from '../../components/ui/StatCard'
import { selectAuth } from '../../store/authSlice'
import { selectProfile } from '../../store/profileSlice'
import {
  acceptLabOrder,
  clearLabActionError,
  fetchLabLabOrders,
  fetchLabResultsHistory,
  rejectLabOrder,
  selectLab,
} from '../../store/labSlice'
import {
  getLabStatusMeta,
  getOrderDate,
  getOrderStatus,
  getPatientName,
  getTestNames,
  isCompletedLabStatus,
  isInProgressLabStatus,
  isPendingLabStatus,
  sortOrdersByDate,
} from '../../utils/lab'
import { formatDate, shortId } from '../../utils/format'

const RECENT_LIMIT = 5

function LabDashboard() {
  const dispatch = useDispatch()
  const { user } = useSelector(selectAuth)
  const profile = useSelector(selectProfile)
  const {
    labOrders,
    labOrdersStatus,
    labOrdersError,
    labResultsHistory,
    labResultsHistoryStatus,
    pendingActionId,
    actionError,
  } = useSelector(selectLab)

  const data = profile.data
  const lab = data?.labProfile

  useEffect(() => {
    if (labOrdersStatus === 'idle') {
      dispatch(fetchLabLabOrders())
    }
    if (labResultsHistoryStatus === 'idle') {
      dispatch(fetchLabResultsHistory())
    }
    return () => {
      dispatch(clearLabActionError())
    }
  }, [dispatch, labOrdersStatus, labResultsHistoryStatus])

  const stats = useMemo(() => {
    const total = labOrders.length
    const pending = labOrders.filter((order) =>
      isPendingLabStatus(getOrderStatus(order)),
    ).length
    const inProgress = labOrders.filter((order) =>
      isInProgressLabStatus(getOrderStatus(order)),
    ).length
    const completed = labOrders.filter((order) =>
      isCompletedLabStatus(getOrderStatus(order)),
    ).length

    return { total, pending, inProgress, completed }
  }, [labOrders])

  const recentOrders = useMemo(
    () => sortOrdersByDate(labOrders).slice(0, RECENT_LIMIT),
    [labOrders],
  )

  const handleAccept = async (order) => {
    try {
      await dispatch(acceptLabOrder(order.id)).unwrap()
    } catch {
      return null
    }
  }

  const handleReject = async (order) => {
    if (!window.confirm('Reject this test request?')) return

    try {
      await dispatch(rejectLabOrder(order.id)).unwrap()
    } catch {
      return null
    }
  }

  const loading = labOrdersStatus === 'loading' && labOrders.length === 0
  const reportsCount = labResultsHistory.length

  return (
    <div className="space-y-5">
      <PageHeader
        title={lab?.labName || user?.email || 'Laboratory dashboard'}
        description="Your laboratory profile, requests, and report activity."
        actions={
          <Button
            variant="outline"
            onClick={() => {
              dispatch(fetchLabLabOrders())
              dispatch(fetchLabResultsHistory())
            }}
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
        }
      />

      <InlineAlert variant="error" message={profile.error} />
      <InlineAlert variant="error" message={labOrdersError} />
      <InlineAlert variant="error" message={actionError} className="mt-3" />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={ClipboardList}
          label="Total requests"
          value={stats.total}
          hint={`${stats.pending} awaiting review`}
          tone="blue"
        />
        <StatCard
          icon={Hourglass}
          label="In progress"
          value={stats.inProgress}
          hint="Accepted or processing"
          tone="violet"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={stats.completed}
          hint="Tests finished"
          tone="emerald"
        />
        <StatCard
          icon={TestTube}
          label="Reports"
          value={reportsCount}
          hint="PDFs uploaded"
          tone="amber"
        />
      </section>

      <Card className="p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <CalendarClock className="h-4 w-4 text-blue-600" />
            Recent test requests
          </h2>
          <Link
            to="/lab/test-requests"
            className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <LoadingState label="Loading test requests..." className="mt-4" />
        ) : recentOrders.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No test requests yet"
            description="Incoming test requests will appear here."
            className="mt-4"
          />
        ) : (
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
            <div className="hidden grid-cols-[1.2fr_1.4fr_0.9fr_0.9fr_auto] gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wide text-slate-500 md:grid">
              <span>Patient</span>
              <span>Test</span>
              <span>Date</span>
              <span>Stage</span>
              <span className="text-right">Actions</span>
            </div>

            <div className="divide-y divide-slate-100">
              {recentOrders.map((order) => {
                const status = getLabStatusMeta(getOrderStatus(order))
                const testNames = getTestNames(order)
                const pending = isPendingLabStatus(getOrderStatus(order))
                const busy = pendingActionId === order.id

                return (
                  <div
                    key={order.id}
                    className="grid gap-2 px-4 py-3 md:grid-cols-[1.2fr_1.4fr_0.9fr_0.9fr_auto] md:items-center md:gap-3"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-50 text-blue-600">
                        <User className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-slate-800">
                          {getPatientName(order)}
                        </span>
                        <span className="block text-[11px] text-slate-400">
                          {shortId(order.id)}
                        </span>
                      </span>
                    </div>

                    <span className="block truncate text-sm font-semibold text-slate-700">
                      {testNames.length > 0
                        ? testNames.join(', ')
                        : 'Lab test request'}
                    </span>

                    <span className="block text-xs text-slate-500">
                      {formatDate(getOrderDate(order), { weekday: 'short' })}
                    </span>

                    <span>
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </span>

                    <span className="flex justify-start gap-2 md:justify-end">
                      {pending ? (
                        <>
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={busy}
                            onClick={() => handleReject(order)}
                            aria-label="Reject request"
                          >
                            <XCircle className="h-4 w-4" /> Reject
                          </Button>
                          <Button
                            variant="success"
                            size="sm"
                            disabled={busy}
                            onClick={() => handleAccept(order)}
                            aria-label="Accept request"
                          >
                            <CheckCircle2 className="h-4 w-4" /> Accept
                          </Button>
                        </>
                      ) : (
                        <Link
                          to="/lab/test-requests"
                          className="inline-flex h-9 items-center rounded-xl px-3 text-xs font-bold text-blue-600 ring-1 ring-slate-200 transition hover:bg-blue-50"
                        >
                          Details
                        </Link>
                      )}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {!loading && labOrders.length > RECENT_LIMIT && (
          <div className="mt-4 flex justify-end">
            <Link
              to="/lab/test-requests"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              View all {labOrders.length} requests
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </Card>
    </div>
  )
}

export default LabDashboard
