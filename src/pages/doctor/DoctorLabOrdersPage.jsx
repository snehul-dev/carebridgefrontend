import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { CalendarClock, ChevronDown, ChevronUp, FlaskConical, Search } from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import Pagination from '../../components/ui/Pagination'
import { usePagination } from '../../hooks/usePagination'
import { fetchMyLabOrders, selectLab } from '../../store/labSlice'
import {
  getOrderDate,
  getOrderNotes,
  getOrderStatus,
  getLabStatusMeta,
  getPatientAge,
  getPatientName,
  getTestNames,
  sortOrdersByDate,
} from '../../utils/lab'
import { formatDate, getDateParts, shortId } from '../../utils/format'
import { cn } from '../../utils/cn'

function DoctorLabOrdersPage() {
  const dispatch = useDispatch()
  const { myOrders, myOrdersStatus, myOrdersError } = useSelector(selectLab)
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    if (myOrdersStatus === 'idle') {
      dispatch(fetchMyLabOrders())
    }
  }, [dispatch, myOrdersStatus])

  const sorted = useMemo(() => sortOrdersByDate(myOrders, 'desc'), [myOrders])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return sorted

    return sorted.filter((order) =>
      [
        getPatientName(order),
        ...getTestNames(order),
        getOrderNotes(order),
        shortId(order.id),
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query)),
    )
  }, [sorted, search])

  const {
    page,
    setPage,
    totalPages,
    pagedItems,
    rangeStart,
    rangeEnd,
  } = usePagination(filtered, { resetKey: search })

  const loading = myOrdersStatus === 'loading' && myOrders.length === 0

  return (
    <div>
      <PageHeader
        title="Lab orders"
        description="Lab requests you have placed for your patients. The patient chooses a lab and forwards the request."
        actions={
          <Button
            variant="outline"
            onClick={() => dispatch(fetchMyLabOrders())}
          >
            Refresh
          </Button>
        }
      />

      <InlineAlert variant="error" message={myOrdersError} className="mt-4" />

      {!loading && myOrders.length > 0 && (
        <div className="mt-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by patient, test, or order..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
      )}

      {loading ? (
        <LoadingState label="Loading lab orders..." className="mt-4" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FlaskConical}
          title={search ? 'No matching lab orders' : 'No lab orders yet'}
          description={
            search
              ? 'Try a different patient name, test, or order reference.'
              : 'Open a consultation and choose "Order lab tests" to place your first request.'
          }
          className="mt-4"
        />
      ) : (
        <div className="mt-4 grid gap-3">
          {pagedItems.map((order) => {
            const status = getLabStatusMeta(getOrderStatus(order))
            const tests = getTestNames(order)
            const age = getPatientAge(order)
            const notes = getOrderNotes(order)
            const dateParts = getDateParts(getOrderDate(order))
            const expanded = expandedId === order.id
            const showSummaryOnly = !expanded

            return (
              <div
                key={order.id}
                onClick={() =>
                  setExpandedId((current) =>
                    current === order.id ? null : order.id,
                  )
                }
                className={cn(
                  'group cursor-pointer rounded-2xl border border-slate-200/70 bg-white p-5',
                  'shadow-[0_2px_12px_rgba(15,23,42,0.05)]',
                  'transition-all duration-200',
                  'hover:-translate-y-0.5 hover:border-blue-200',
                  'hover:shadow-[0_8px_25px_rgba(15,23,42,0.09)]',
                )}
              >
                <div className="flex items-start gap-4">
                  <div className="grid w-16 shrink-0 place-items-center rounded-2xl border border-blue-100 bg-blue-50/80 py-3 text-blue-700">
                    <span className="text-[11px] font-bold uppercase tracking-wider">
                      {dateParts.month}
                    </span>
                    <span className="text-2xl font-extrabold leading-7">
                      {dateParts.day}
                    </span>
                    <span className="mt-0.5 text-[11px] font-semibold text-blue-500">
                      {dateParts.weekday}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[15px] font-bold tracking-tight text-slate-900">
                        {getPatientName(order)}
                      </p>
                      <Badge tone={status.tone}>{status.label}</Badge>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          setExpandedId((current) =>
                            current === order.id ? null : order.id,
                          )
                        }}
                        className="ml-auto rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                        aria-label={
                          expanded ? 'Collapse details' : 'Expand details'
                        }
                      >
                        {expanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    <p className="mt-1.5 line-clamp-1 text-sm font-semibold text-blue-700">
                      {tests.length > 0 ? tests.join(', ') : 'Lab test request'}
                    </p>

                    {showSummaryOnly ? (
                      <span className="mt-1.5 block text-xs text-slate-400">
                        Tap for details
                      </span>
                    ) : (
                      <div className="mt-2.5 space-y-2">
                        {age !== null && (
                          <p className="text-sm text-slate-500">
                            <span className="font-semibold text-slate-600">
                              Patient age:
                            </span>{' '}
                            {age} yrs
                          </p>
                        )}

                        {notes && (
                          <div className="rounded-xl bg-slate-50 px-3.5 py-3">
                            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                              Clinical notes
                            </p>
                            <p className="mt-1 text-sm leading-6 text-slate-600">
                              {notes}
                            </p>
                          </div>
                        )}

                        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-400">
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarClock className="h-4 w-4" />
                            {formatDate(getOrderDate(order), {
                              weekday: 'short',
                            })}
                          </span>
                          <span className="text-slate-300">·</span>
                          <span>Order {shortId(order.id)}</span>
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {!loading && filtered.length > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <FlaskConical className="h-4 w-4 text-blue-600" />
            {rangeStart}–{rangeEnd} of {filtered.length} order
            {filtered.length === 1 ? '' : 's'}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => dispatch(fetchMyLabOrders())}
          >
            Refresh
          </Button>
        </div>
      )}
    </div>
  )
}

export default DoctorLabOrdersPage
