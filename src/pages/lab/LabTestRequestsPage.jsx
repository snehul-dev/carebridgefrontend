import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  FlaskConical,
  Play,
  Send,
  TestTube,
  User,
  XCircle,
} from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import Pagination from '../../components/ui/Pagination'
import { usePagination } from '../../hooks/usePagination'
import {
  acceptLabOrder,
  clearLabActionError,
  fetchLabLabOrders,
  markLabOrderInProgress,
  markSampleCollected,
  rejectLabOrder,
  selectLab,
  submitLabResults,
} from '../../store/labSlice'
import {
  getDoctorName,
  getLabStatusMeta,
  getOrderDate,
  getOrderNotes,
  getOrderStatus,
  getPatientAge,
  getPatientName,
  getTestNames,
  isPendingLabStatus,
  normalizeLabStatus,
  sortOrdersByDate,
} from '../../utils/lab'
import { formatDate } from '../../utils/format'
import { cn } from '../../utils/cn'

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'accepted', label: 'Accepted' },
  { id: 'samplecollected', label: 'Sample' },
  { id: 'inprogress', label: 'Testing' },
  { id: 'completed', label: 'Completed' },
  { id: 'rejected', label: 'Rejected' },
]

const emptyResultRow = () => ({
  labOrderItemId: '',
  resultValue: '',
  unit: '',
  referenceRange: '',
  interpretation: '',
  notes: '',
})

function LabTestRequestsPage() {
  const dispatch = useDispatch()
  const { labOrders, labOrdersStatus, labOrdersError, pendingActionId, actionError } =
    useSelector(selectLab)
  const [tab, setTab] = useState('all')
  const [expandedId, setExpandedId] = useState(null)
  const [resultsOrderId, setResultsOrderId] = useState(null)
  const [resultRows, setResultRows] = useState([])
  const [resultsError, setResultsError] = useState(null)

  useEffect(() => {
    if (labOrdersStatus === 'idle') {
      dispatch(fetchLabLabOrders())
    }
  }, [dispatch, labOrdersStatus])

  useEffect(() => {
    return () => {
      dispatch(clearLabActionError())
    }
  }, [dispatch])

  const filtered = useMemo(() => {
    const items = sortOrdersByDate(labOrders)

    if (tab === 'all') return items

    return items.filter(
      (item) =>
        normalizeLabStatus(getOrderStatus(item)) === normalizeLabStatus(tab),
    )
  }, [labOrders, tab])

  const {
    page,
    setPage,
    totalPages,
    pagedItems,
    rangeStart,
    rangeEnd,
  } = usePagination(filtered, { resetKey: tab })

  const pendingCount = useMemo(
    () =>
      labOrders.filter((item) => isPendingLabStatus(getOrderStatus(item)))
        .length,
    [labOrders],
  )

  const toggleExpanded = (orderId) => {
    setExpandedId((current) => (current === orderId ? null : orderId))
  }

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

  const handleSampleCollected = async (order) => {
    try {
      await dispatch(markSampleCollected(order.id)).unwrap()
    } catch {
      return null
    }
  }

  const handleStartTesting = async (order) => {
    try {
      await dispatch(markLabOrderInProgress(order.id)).unwrap()
    } catch {
      return null
    }
  }

  const openResultsForm = (order) => {
    const items = Array.isArray(order.items) ? order.items : []

    if (items.length === 0) {
      setResultsError('This order has no test items to record results for.')
      return
    }

    setResultsError(null)
    setResultsOrderId(order.id)
    setExpandedId(order.id)
    setResultRows(
      items.map((item) => ({
        ...emptyResultRow(),
        labOrderItemId: item.id,
        testName: item.testName || 'Test',
      })),
    )
  }

  const closeResultsForm = () => {
    setResultsOrderId(null)
    setResultRows([])
    setResultsError(null)
  }

  const updateResultRow = (index, field, value) => {
    setResultRows((rows) =>
      rows.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    )
  }

  const handleSubmitResults = async () => {
    const results = resultRows
      .filter((row) => row.resultValue.trim())
      .map((row) => ({
        labOrderItemId: row.labOrderItemId,
        resultValue: row.resultValue.trim(),
        unit: row.unit.trim() || null,
        referenceRange: row.referenceRange.trim() || null,
        interpretation: row.interpretation.trim() || null,
        notes: row.notes.trim() || null,
      }))

    if (results.length === 0) {
      setResultsError('Enter a result value for at least one test.')
      return
    }

    if (results.length < resultRows.length) {
      const confirmed = window.confirm(
        'Some tests have no result value and will be skipped. Submit anyway?',
      )
      if (!confirmed) return
    }

    setResultsError(null)

    try {
      await dispatch(
        submitLabResults({ orderId: resultsOrderId, results }),
      ).unwrap()
      closeResultsForm()
    } catch {
      return null
    }
  }

  const loading = labOrdersStatus === 'loading' && labOrders.length === 0

  return (
    <div>
      <PageHeader
        title="Test requests"
        description="Accept, collect samples, run tests, and submit results for incoming lab orders."
        actions={
          <Button variant="outline" onClick={() => dispatch(fetchLabLabOrders())}>
            Refresh
          </Button>
        }
      />

      <InlineAlert variant="error" message={labOrdersError} className="mt-4" />
      <InlineAlert variant="error" message={actionError} className="mt-3" />
      <InlineAlert variant="error" message={resultsError} className="mt-3" />

      <div className="mt-5 flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              'rounded-xl px-3.5 py-2 text-xs font-bold transition',
              tab === item.id
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50',
            )}
          >
            {item.label}
            {item.id === 'pending' && pendingCount > 0 && (
              <span
                className={cn(
                  'ml-1.5 rounded-full px-1.5 py-0.5 text-[10px]',
                  tab === item.id ? 'bg-white/20' : 'bg-amber-100 text-amber-700',
                )}
              >
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState label="Loading test requests..." className="mt-4" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={tab === 'all' ? 'No test requests' : `No ${tab} requests`}
          description="Test requests sent to your lab will appear here."
          className="mt-4"
        />
      ) : (
        <div className="mt-4 space-y-4">
          {pagedItems.map((order) => {
            const rawStatus = getOrderStatus(order)
            const status = getLabStatusMeta(rawStatus)
            const normalized = normalizeLabStatus(rawStatus)
            const testNames = getTestNames(order)
            const isPending = isPendingLabStatus(rawStatus)
            const busy = pendingActionId === order.id
            const notes = getOrderNotes(order)
            const doctorName = getDoctorName(order)
            const patientName = getPatientName(order)
            const patientAge = getPatientAge(order)
            const resultsOpen = resultsOrderId === order.id
            const expanded = expandedId === order.id || resultsOpen

            return (
              <div
                key={order.id}
                className={cn(
                  'overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-[0_8px_25px_rgba(15,23,42,0.09)]',
                  expanded
                    ? 'border-blue-200 shadow-md ring-2 ring-blue-100 hover:translate-y-0'
                    : 'border-slate-200/80 hover:border-blue-200',
                )}
              >
                {/* Collapsed header: test name + accept/reject (pending) or status */}
                <button
                  type="button"
                  onClick={() => toggleExpanded(order.id)}
                  className="flex w-full items-center gap-4 p-5 text-left transition hover:bg-slate-50/60"
                  aria-expanded={expanded}
                >
                  <div
                    className={cn(
                      'grid h-12 w-12 shrink-0 place-items-center rounded-xl transition',
                      expanded
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-blue-50 text-blue-700',
                    )}
                  >
                    <FlaskConical className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className={cn(
                          'font-bold text-slate-900 transition-all',
                          expanded ? 'text-lg' : 'text-sm',
                        )}
                      >
                        {testNames.length > 0
                          ? testNames.join(', ')
                          : 'Lab test request'}
                      </p>
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </div>

                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-slate-400" />
                        {patientName}
                        {patientAge !== null && ` · ${patientAge} yrs`}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span>
                        {formatDate(getOrderDate(order), { weekday: 'short' })}
                      </span>
                      {doctorName && (
                        <>
                          <span className="text-slate-300">·</span>
                          <span>Dr. {doctorName}</span>
                        </>
                      )}
                    </p>
                  </div>

                  {!isPending && !resultsOpen && (
                    <span className="text-xs font-semibold text-slate-400">
                      View details
                    </span>
                  )}

                  <ChevronDown
                    className={cn(
                      'h-5 w-5 shrink-0 text-slate-400 transition-transform',
                      expanded && 'rotate-180 text-blue-500',
                    )}
                  />
                </button>

                {/* Pending quick actions visible without expanding */}
                {isPending && !expanded && (
                  <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={busy}
                      onClick={() => handleReject(order)}
                    >
                      <XCircle className="h-4 w-4" /> Reject
                    </Button>
                    <Button
                      variant="success"
                      size="sm"
                      disabled={busy}
                      onClick={() => handleAccept(order)}
                    >
                      <CheckCircle2 className="h-4 w-4" /> Accept
                    </Button>
                  </div>
                )}

                {/* Expanded details */}
                {expanded && (
                  <div className="border-t border-slate-100 bg-gradient-to-b from-slate-50/70 to-white p-5 pt-4">
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_4px_rgba(15,23,42,0.04)]">
                      <table className="w-full text-sm">
                        <tbody className="divide-y divide-slate-100">
                          <tr>
                            <td className="w-40 whitespace-nowrap bg-slate-50 px-4 py-3 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                              Patient
                            </td>
                            <td className="px-4 py-3 font-semibold text-slate-700">
                              {patientName}
                              {patientAge !== null && (
                                <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-inset ring-slate-200">
                                  {patientAge} yrs
                                </span>
                              )}
                            </td>
                          </tr>
                          <tr>
                            <td className="whitespace-nowrap bg-slate-50 px-4 py-3 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                              Ordered by
                            </td>
                            <td className="px-4 py-3 font-semibold text-slate-700">
                              {doctorName || '—'}
                            </td>
                          </tr>
                          <tr>
                            <td className="whitespace-nowrap bg-slate-50 px-4 py-3 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                              Ordered date
                            </td>
                            <td className="px-4 py-3 text-slate-700">
                              {formatDate(getOrderDate(order), {
                                weekday: 'short',
                              })}
                            </td>
                          </tr>
                          <tr>
                            <td className="whitespace-nowrap bg-slate-50 px-4 py-3 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                              Tests
                            </td>
                            <td className="px-4 py-3 font-semibold text-slate-700">
                              {testNames.length > 0
                                ? testNames.join(', ')
                                : '—'}
                            </td>
                          </tr>
                          <tr>
                            <td className="whitespace-nowrap bg-slate-50 px-4 py-3 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                              Status
                            </td>
                            <td className="px-4 py-3">
                              <Badge tone={status.tone}>{status.label}</Badge>
                            </td>
                          </tr>
                          <tr>
                            <td className="whitespace-nowrap bg-slate-50 px-4 py-3 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                              Clinical notes
                            </td>
                            <td className="whitespace-pre-wrap px-4 py-3 leading-6 text-slate-600">
                              {notes || '—'}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3">
                      {isPending && (
                        <>
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={busy}
                            onClick={() => handleReject(order)}
                          >
                            <XCircle className="h-4 w-4" /> Reject
                          </Button>
                          <Button
                            variant="success"
                            size="sm"
                            disabled={busy}
                            onClick={() => handleAccept(order)}
                          >
                            <CheckCircle2 className="h-4 w-4" /> Accept
                          </Button>
                        </>
                      )}

                      {normalized === 'accepted' && (
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={busy}
                          onClick={() => handleSampleCollected(order)}
                        >
                          <TestTube className="h-4 w-4" /> Mark sample collected
                        </Button>
                      )}

                      {normalized === 'samplecollected' && (
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={busy}
                          onClick={() => handleStartTesting(order)}
                        >
                          <Play className="h-4 w-4" /> Start testing
                        </Button>
                      )}

                      {normalized === 'inprogress' && !resultsOpen && (
                        <Button
                          variant="success"
                          size="sm"
                          disabled={busy}
                          onClick={() => openResultsForm(order)}
                        >
                          <Send className="h-4 w-4" /> Submit results
                        </Button>
                      )}

                      {(normalized === 'completed' || normalized === 'rejected') && (
                        <Badge tone={status.tone}>{status.label}</Badge>
                      )}

                      {!isPending &&
                        normalized !== 'accepted' &&
                        normalized !== 'samplecollected' &&
                        normalized !== 'inprogress' &&
                        normalized !== 'completed' &&
                        normalized !== 'rejected' && (
                          <Badge tone={status.tone}>{status.label}</Badge>
                        )}
                    </div>

                    {resultsOpen && (
                      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold text-slate-700">
                            Record test results
                          </p>
                          <button
                            type="button"
                            onClick={closeResultsForm}
                            className="rounded-lg p-1 text-slate-400 transition hover:bg-white hover:text-slate-600"
                            aria-label="Close results form"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 space-y-3">
                          {resultRows.map((row, index) => (
                            <div
                              key={row.labOrderItemId || index}
                              className="rounded-xl border border-slate-200 bg-white p-3"
                            >
                              <p className="text-xs font-bold text-slate-800">
                                {row.testName}
                              </p>

                              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                <label className="block">
                                  <span className="text-[11px] font-semibold text-slate-500">
                                    Result value *
                                  </span>
                                  <input
                                    type="text"
                                    value={row.resultValue}
                                    onChange={(e) =>
                                      updateResultRow(index, 'resultValue', e.target.value)
                                    }
                                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-400"
                                    placeholder="e.g. 12.5"
                                  />
                                </label>
                                <label className="block">
                                  <span className="text-[11px] font-semibold text-slate-500">
                                    Unit
                                  </span>
                                  <input
                                    type="text"
                                    value={row.unit}
                                    onChange={(e) =>
                                      updateResultRow(index, 'unit', e.target.value)
                                    }
                                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-400"
                                    placeholder="e.g. mg/dL"
                                  />
                                </label>
                                <label className="block">
                                  <span className="text-[11px] font-semibold text-slate-500">
                                    Reference range
                                  </span>
                                  <input
                                    type="text"
                                    value={row.referenceRange}
                                    onChange={(e) =>
                                      updateResultRow(
                                        index,
                                        'referenceRange',
                                        e.target.value,
                                      )
                                    }
                                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-400"
                                    placeholder="e.g. 4.0–5.5"
                                  />
                                </label>
                                <label className="block">
                                  <span className="text-[11px] font-semibold text-slate-500">
                                    Interpretation
                                  </span>
                                  <input
                                    type="text"
                                    value={row.interpretation}
                                    onChange={(e) =>
                                      updateResultRow(
                                        index,
                                        'interpretation',
                                        e.target.value,
                                      )
                                    }
                                    className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-400"
                                    placeholder="e.g. Normal"
                                  />
                                </label>
                              </div>

                              <label className="mt-2 block">
                                <span className="text-[11px] font-semibold text-slate-500">
                                  Notes
                                </span>
                                <input
                                  type="text"
                                  value={row.notes}
                                  onChange={(e) =>
                                    updateResultRow(index, 'notes', e.target.value)
                                  }
                                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-400"
                                  placeholder="Optional notes"
                                />
                              </label>
                            </div>
                          ))}
                        </div>

                        <div className="mt-3 flex justify-end gap-2">
                          <Button variant="outline" size="sm" onClick={closeResultsForm}>
                            Cancel
                          </Button>
                          <Button
                            variant="success"
                            size="sm"
                            loading={busy}
                            disabled={busy}
                            onClick={handleSubmitResults}
                          >
                            <Send className="h-4 w-4" /> Submit results
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {!loading && labOrders.length > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <ClipboardList className="h-4 w-4 text-blue-600" />
            {rangeStart}–{rangeEnd} of {filtered.length} request
            {filtered.length === 1 ? '' : 's'}
          </p>
          <p className="text-xs text-slate-400">{pendingCount} pending review</p>
        </div>
      )}
    </div>
  )
}

export default LabTestRequestsPage
