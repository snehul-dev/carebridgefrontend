
import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  CalendarClock,
  ChevronDown,
  ClipboardList,
  FlaskConical,
  MapPin,
  Search,
  Send,
  Stethoscope,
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
  clearLabActionError,
  fetchLabs,
  fetchPatientLabOrders,
  requestLabForOrder,
  selectLab,
} from '../../store/labSlice'

import {
  getDoctorName,
  getLabStatusMeta,
  getOrderDate,
  getOrderNotes,
  getOrderStatus,
  getPatientName,
  getTestNames,
  normalizeLabStatus,
  sortOrdersByDate,
} from '../../utils/lab'

import { formatDate, shortId } from '../../utils/format'
import { cn } from '../../utils/cn'

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'awaitinglabselection', label: 'Needs lab' },
  { id: 'pending', label: 'Waiting' },
  { id: 'completed', label: 'Completed' },
  { id: 'rejected', label: 'Rejected' },
]

function needsLabSelection(order) {
  const normalized = normalizeLabStatus(getOrderStatus(order))

  return (
    normalized === 'awaitinglabselection' ||
    normalized === 'rejected'
  )
}

function PatientLabRequestsPage() {
  const dispatch = useDispatch()

  const {
    patientOrders,
    patientOrdersStatus,
    patientOrdersError,
    labs,
    labsStatus,
    pendingActionId,
    actionError,
  } = useSelector(selectLab)

  const [tab, setTab] = useState('all')
  const [expandedOrderId, setExpandedOrderId] = useState(null)
  const [pickerOrderId, setPickerOrderId] = useState(null)
  const [labQuery, setLabQuery] = useState('')

  // Fetch initial data
  useEffect(() => {
    if (patientOrdersStatus === 'idle') {
      dispatch(fetchPatientLabOrders())
    }

    if (labsStatus === 'idle') {
      dispatch(fetchLabs())
    }
  }, [dispatch, patientOrdersStatus, labsStatus])

  // Clear action errors on unmount
  useEffect(() => {
    return () => {
      dispatch(clearLabActionError())
    }
  }, [dispatch])

  // Filter orders based on selected tab
  const filtered = useMemo(() => {
    const items = sortOrdersByDate(patientOrders)

    if (tab === 'all') return items

    if (tab === 'awaitinglabselection') {
      return items.filter((item) => needsLabSelection(item))
    }

    return items.filter(
      (item) =>
        normalizeLabStatus(getOrderStatus(item)) ===
        normalizeLabStatus(tab),
    )
  }, [patientOrders, tab])

  // Pagination
  const {
    page,
    setPage,
    totalPages,
    pagedItems,
    rangeStart,
    rangeEnd,
  } = usePagination(filtered, { resetKey: tab })

  // Needs lab count
  const needsLabCount = useMemo(
    () =>
      patientOrders.filter((item) => needsLabSelection(item)).length,
    [patientOrders],
  )

  // Verified lab search
  const visibleLabs = useMemo(() => {
    const query = labQuery.trim().toLowerCase()

    const items = labs.filter(
      (lab) => lab?.isVerified !== false,
    )

    if (!query) return items

    return items.filter((lab) =>
      [
        lab.labName,
        lab.city,
        lab.district,
        lab.state,
        lab.addressLine,
      ]
        .filter(Boolean)
        .some((field) =>
          String(field).toLowerCase().includes(query),
        ),
    )
  }, [labs, labQuery])

  // Expand / collapse card
  const toggleExpanded = (orderId) => {
    setExpandedOrderId((current) =>
      current === orderId ? null : orderId,
    )
  }

  // Open lab picker
  const openPicker = (order) => {
    setExpandedOrderId(order.id)
    setPickerOrderId(order.id)
    setLabQuery('')
    dispatch(clearLabActionError())
  }

  // Close lab picker
  const closePicker = () => {
    setPickerOrderId(null)
    setLabQuery('')
  }

  // Send lab request
  const handleSend = async (lab) => {
    try {
      await dispatch(
        requestLabForOrder({
          orderId: pickerOrderId,
          labId: lab.id,
        }),
      ).unwrap()

      closePicker()
    } catch {
      return null
    }
  }

  const loading =
    patientOrdersStatus === 'loading' &&
    patientOrders.length === 0

  const labsLoading =
    labsStatus === 'loading' && labs.length === 0

  return (
    <div>
      {/* Page Header */}
      <PageHeader
        title="Lab requests"
        description="Your doctor's lab orders. Find a verified lab and send the request for approval."
        actions={
          <Button
            variant="outline"
            onClick={() => dispatch(fetchPatientLabOrders())}
          >
            Refresh
          </Button>
        }
      />

      {/* Alerts */}
      <InlineAlert
        variant="error"
        message={patientOrdersError}
        className="mt-4"
      />

      <InlineAlert
        variant="error"
        message={actionError}
        className="mt-3"
      />

      {/* Tabs */}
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

            {item.id === 'awaitinglabselection' &&
              needsLabCount > 0 && (
                <span
                  className={cn(
                    'ml-1.5 rounded-full px-1.5 py-0.5 text-[10px]',
                    tab === item.id
                      ? 'bg-white/20'
                      : 'bg-amber-100 text-amber-700',
                  )}
                >
                  {needsLabCount}
                </span>
              )}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading ? (
        <LoadingState
          label="Loading lab requests..."
          className="mt-4"
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={
            tab === 'all'
              ? 'No lab requests'
              : `No ${tab} requests`
          }
          description="Lab orders created by your doctor will appear here."
          className="mt-4"
        />
      ) : (
        /* Full Width Expandable Cards */
        <div className="mt-4 space-y-2.5">
          {pagedItems.map((order) => {
            const rawStatus = getOrderStatus(order)
            const status = getLabStatusMeta(rawStatus)
            const normalized = normalizeLabStatus(rawStatus)

            const testNames = getTestNames(order)
            const notes = getOrderNotes(order)

            const canSelectLab = needsLabSelection(order)
            const busy = pendingActionId === order.id

            const expanded = expandedOrderId === order.id
            const pickerOpen = pickerOrderId === order.id

            const doctorName = getDoctorName(order)
            const doctorSpecialization =
              order?.doctorSpecialization

            const assignedLab = order?.assignedLabId
              ? labs.find(
                  (lab) => lab?.id === order.assignedLabId,
                )
              : null

            // Table details
            const details = [
              {
                label: 'Patient',
                value: getPatientName(order),
              },
              {
                label: 'Doctor',
                value: doctorName || 'Not listed',
              },
              {
                label: 'Specialization',
                value: doctorSpecialization || 'Not listed',
              },
              {
                label: 'Order date',
                value: formatDate(getOrderDate(order), {
                  weekday: 'short',
                }),
              },
              {
                label: 'Order ID',
                value: shortId(order.id),
              },
              {
                label: 'Assigned lab',
                value:
                  assignedLab?.labName ||
                  (order.assignedLabId
                    ? `Lab ${shortId(order.assignedLabId)}`
                    : 'Not assigned'),
              },
            ]

            return (
              <div
                key={order.id}
                className={cn(
                  'overflow-hidden rounded-xl border bg-white transition-all duration-200',
                  expanded
                    ? 'border-blue-200 shadow-sm'
                    : 'border-slate-200 hover:border-blue-200 hover:shadow-sm',
                )}
              >
                {/* Compact Card Header */}
                <button
                  type="button"
                  onClick={() => toggleExpanded(order.id)}
                  aria-expanded={expanded}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left"
                >
                  {/* Icon */}
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700">
                    <FlaskConical className="h-5 w-5" />
                  </div>

                  {/* Test and Doctor */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {testNames.length > 0
                        ? testNames.join(', ')
                        : 'Lab test request'}
                    </p>

                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                      <Stethoscope className="h-3.5 w-3.5 shrink-0" />

                      <span className="truncate">
                        {doctorName || 'Doctor not listed'}
                      </span>
                    </p>
                  </div>

                  {/* Status */}
                  <div className="shrink-0">
                    <Badge tone={status.tone}>
                      {status.label}
                    </Badge>
                  </div>

                  {/* Expand Icon */}
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200',
                      expanded && 'rotate-180',
                    )}
                  />
                </button>

                {/* Expanded Content */}
                {expanded && (
                  <div className="border-t border-slate-100 px-4 pb-4 pt-3">
                    {/* Details Table */}
                    <div className="overflow-hidden rounded-lg border border-slate-200">
                      <div className="flex items-center justify-between bg-slate-50 px-3 py-2.5">
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                          Order details
                        </p>

                        <Badge tone={status.tone}>
                          {status.label}
                        </Badge>
                      </div>

                      <div className="divide-y divide-slate-100">
                        {details.map((item) => (
                          <div
                            key={item.label}
                            className="grid grid-cols-[115px_1fr] gap-3 px-3 py-2.5 sm:grid-cols-[160px_1fr]"
                          >
                            <span className="text-xs font-medium text-slate-500">
                              {item.label}
                            </span>

                            <span className="break-words text-xs font-semibold text-slate-800">
                              {item.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Clinical Notes */}
                    {notes && (
                      <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                          Clinical notes
                        </p>

                        <p className="mt-1 text-sm leading-6 text-slate-600">
                          {notes}
                        </p>
                      </div>
                    )}

                    {/* Status and Actions */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-2">
                        {normalized === 'pending' && (
                          <Badge tone="amber">
                            Waiting for lab
                          </Badge>
                        )}

                        {normalized === 'accepted' && (
                          <Badge tone="emerald">
                            Lab accepted
                          </Badge>
                        )}

                        {normalized === 'samplecollected' && (
                          <Badge tone="sky">
                            Sample collected
                          </Badge>
                        )}

                        {normalized === 'inprogress' && (
                          <Badge tone="violet">
                            Testing
                          </Badge>
                        )}

                        {normalized === 'completed' && (
                          <Badge tone="blue">
                            Completed
                          </Badge>
                        )}
                      </div>

                      {canSelectLab && !pickerOpen && (
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={busy}
                          onClick={() => openPicker(order)}
                        >
                          <Send className="h-4 w-4" />

                          {normalized === 'rejected'
                            ? 'Choose another lab'
                            : 'Find lab & send'}
                        </Button>
                      )}
                    </div>

                    {/* Lab Picker */}
                    {pickerOpen && (
                      <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50/40 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-bold text-slate-700">
                            Find a verified lab
                          </p>

                          <button
                            type="button"
                            onClick={closePicker}
                            className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition hover:bg-white hover:text-slate-700"
                          >
                            Cancel
                          </button>
                        </div>

                        {/* Lab Search */}
                        <label className="mt-3 block">
                          <span className="text-xs font-semibold text-slate-500">
                            Search by name or city
                          </span>

                          <span className="mt-1 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3">
                            <Search className="h-4 w-4 shrink-0 text-slate-400" />

                            <input
                              type="text"
                              value={labQuery}
                              onChange={(e) =>
                                setLabQuery(e.target.value)
                              }
                              placeholder="e.g. Metro Lab, Delhi"
                              className="w-full bg-transparent py-2 text-sm text-slate-800 outline-none"
                            />
                          </span>
                        </label>

                        {/* Lab Results */}
                        <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">
                          {labsLoading ? (
                            <LoadingState label="Loading labs..." />
                          ) : visibleLabs.length === 0 ? (
                            <p className="py-3 text-center text-xs text-slate-500">
                              No verified labs match your search.
                            </p>
                          ) : (
                            visibleLabs.map((lab) => (
                              <div
                                key={lab.id}
                                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3"
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-bold text-slate-800">
                                    {lab.labName}
                                  </p>

                                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                                    <MapPin className="h-3 w-3 shrink-0 text-slate-400" />

                                    {[lab.city, lab.district, lab.state]
                                      .filter(Boolean)
                                      .join(', ') ||
                                      'Location not listed'}
                                  </p>

                                  {lab.licenseNumber && (
                                    <p className="mt-1 text-[11px] text-slate-400">
                                      License {lab.licenseNumber}
                                    </p>
                                  )}
                                </div>

                                <Button
                                  variant="success"
                                  size="sm"
                                  disabled={busy}
                                  onClick={() => handleSend(lab)}
                                >
                                  {busy ? 'Sending...' : 'Send'}
                                </Button>
                              </div>
                            ))
                          )}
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

      {/* Pagination */}
      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />

      {/* Footer Summary */}
      {!loading && patientOrders.length > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <ClipboardList className="h-4 w-4 text-blue-600" />

            {rangeStart}–{rangeEnd} of {filtered.length} request
            {filtered.length === 1 ? '' : 's'}
          </p>

          <p className="text-xs text-slate-400">
            {needsLabCount} need a lab
          </p>
        </div>
      )}
    </div>
  )
}

export default PatientLabRequestsPage
