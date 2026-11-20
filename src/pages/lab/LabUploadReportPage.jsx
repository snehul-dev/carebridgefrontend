import { useEffect, useMemo, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  FlaskConical,
  Search,
  Stethoscope,
  Upload,
  User,
  X,
} from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import Pagination from '../../components/ui/Pagination'
import { usePagination } from '../../hooks/usePagination'
import {
  clearUploadError,
  fetchLabLabOrders,
  selectLab,
  uploadLabReport,
} from '../../store/labSlice'
import {
  getDoctorName,
  getPatientName,
  getTestNames,
  isRejectedLabStatus,
  getOrderDate,
  getOrderStatus,
  sortOrdersByDate,
} from '../../utils/lab'
import { formatDate, shortId } from '../../utils/format'
import { cn } from '../../utils/cn'

const MAX_PDF_SIZE = 10 * 1024 * 1024

function LabUploadReportPage() {
  const dispatch = useDispatch()
  const {
    labOrders,
    labOrdersStatus,
    labOrdersError,
    uploadStatus,
    uploadError,
  } = useSelector(selectLab)

  const [selectedOrderId, setSelectedOrderId] = useState('')
  const [query, setQuery] = useState('')
  const [file, setFile] = useState(null)
  const [fileError, setFileError] = useState(null)
  const [uploaded, setUploaded] = useState(false)
  const fileInputRef = useRef(null)

  const uploading = uploadStatus === 'loading'

  useEffect(() => {
    if (labOrdersStatus === 'idle') {
      dispatch(fetchLabLabOrders())
    }
  }, [dispatch, labOrdersStatus])

  useEffect(() => {
    return () => {
      dispatch(clearUploadError())
    }
  }, [dispatch])

  // Eligible orders: completed (results submitted) or in-progress (may have partial results)
  // Rejected and cancelled orders are excluded
  const eligibleOrders = useMemo(() => {
    return sortOrdersByDate(
      labOrders.filter((order) => {
        const status = getOrderStatus(order)
        return (
          !isRejectedLabStatus(status) &&
          status !== 'cancelled' &&
          status !== 'awaitinglabselection' &&
          status !== 'pendingacceptance'
        )
      }),
    )
  }, [labOrders])

  const normalizedQuery = query.trim().toLowerCase()

  const filteredOrders = useMemo(() => {
    if (!normalizedQuery) return eligibleOrders

    return eligibleOrders.filter((order) =>
      [
        getTestNames(order).join(', '),
        getPatientName(order),
        getDoctorName(order),
        order.id,
        shortId(order.id),
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(normalizedQuery),
        ),
    )
  }, [eligibleOrders, normalizedQuery])

  const { page, setPage, totalPages, pagedItems } = usePagination(
    filteredOrders,
    { resetKey: normalizedQuery },
  )

  const selectedOrder = eligibleOrders.find((order) => order.id === selectedOrderId)

  const handlePickFile = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = (event) => {
    const nextFile = event.target.files?.[0]
    event.target.value = ''
    setUploaded(false)
    dispatch(clearUploadError())

    if (!nextFile) return

    const isPdf =
      nextFile.type === 'application/pdf' ||
      nextFile.name.toLowerCase().endsWith('.pdf')

    if (!isPdf) {
      setFile(null)
      setFileError('Only PDF files can be uploaded.')
      return
    }

    if (nextFile.size > MAX_PDF_SIZE) {
      setFile(null)
      setFileError('PDF must be 10 MB or smaller.')
      return
    }

    setFileError(null)
    setFile(nextFile)
  }

  const clearFile = () => {
    setFile(null)
    setFileError(null)
    setUploaded(false)
    dispatch(clearUploadError())
  }

  const handleUpload = async () => {
    setUploaded(false)
    dispatch(clearUploadError())

    if (!selectedOrder) {
      setFileError('Select a test request first.')
      return
    }
    if (!file) {
      setFileError('Choose a PDF report to upload.')
      return
    }

    try {
      await dispatch(uploadLabReport({ id: selectedOrder.id, file })).unwrap()
      setUploaded(true)
      setFile(null)
    } catch {
      return null
    }
  }

  const loading = labOrdersStatus === 'loading' && labOrders.length === 0

  return (
    <div>
      <PageHeader
        title="Upload report"
        description="Attach a PDF report to a completed lab test request."
        actions={
          <Link to="/lab/reports">
            <Button variant="outline">
              Report history <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        }
      />

      <InlineAlert variant="error" message={labOrdersError} className="mt-4" />
      <InlineAlert variant="error" message={uploadError} className="mt-3" />
      <InlineAlert
        variant="success"
        message={uploaded ? 'Report uploaded successfully.' : ''}
        className="mt-3"
      />

      {loading ? (
        <LoadingState label="Loading test requests..." className="mt-4" />
      ) : eligibleOrders.length === 0 ? (
        <EmptyState
          icon={FlaskConical}
          title="No eligible test requests"
          description="Complete tests first, then upload the PDF report here."
          action={
            <Link to="/lab/test-requests">
              <Button>View test requests</Button>
            </Link>
          }
          className="mt-4"
        />
      ) : (
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            <Card className="p-5">
              <h2 className="text-base font-bold text-slate-900">
                1. Select a test request
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Search by test name, patient, or requesting doctor — then pick
                one request.
              </p>

              <div className="relative mt-4">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value)
                    setSelectedOrderId('')
                    setUploaded(false)
                    dispatch(clearUploadError())
                  }}
                  placeholder="e.g. CBC, John Smith, Dr. Rita..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('')
                      setSelectedOrderId('')
                      setUploaded(false)
                    }}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {!normalizedQuery ? (
                <div className="mt-4 rounded-xl border border-dashed border-blue-200 bg-blue-50/40 p-7 text-center">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-blue-100 text-blue-600">
                    <Search className="h-5 w-5" />
                  </span>
                  <p className="mt-3 text-sm font-bold text-slate-700">
                    Search to list test requests
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Type a test name, patient name, or the requesting doctor
                    above — only matching requests will appear here.
                  </p>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-6 text-center">
                  <p className="text-sm font-bold text-slate-600">
                    No matching test requests
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Try a test name, patient name, or the doctor who ordered
                    it.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('')
                      setSelectedOrderId('')
                    }}
                    className="mt-3 text-xs font-bold text-blue-600 transition hover:text-blue-700"
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                <>
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-500">
                      {filteredOrders.length} matching request
                      {filteredOrders.length === 1 ? '' : 's'}
                    </p>
                    {selectedOrder && (
                      <p className="text-xs font-semibold text-blue-600">
                        Selected: {shortId(selectedOrder.id)}
                      </p>
                    )}
                  </div>

                  <div className="mt-3 space-y-2">
                    {pagedItems.map((order) => {
                      const testNames = getTestNames(order)
                      const active = order.id === selectedOrderId
                      const patientName = getPatientName(order)
                      const doctorName = getDoctorName(order)

                      return (
                        <button
                          key={order.id}
                          type="button"
                          onClick={() => {
                            setSelectedOrderId(order.id)
                            setUploaded(false)
                            dispatch(clearUploadError())
                          }}
                          className={cn(
                            'flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition',
                            active
                              ? 'border-blue-500 bg-blue-50/60 ring-2 ring-blue-100'
                              : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50',
                          )}
                        >
                          <span
                            className={cn(
                              'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2',
                              active
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : 'border-slate-300',
                            )}
                          >
                            {active && <CheckCircle2 className="h-3.5 w-3.5" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-slate-900">
                                {testNames.length > 0
                                  ? testNames.join(', ')
                                  : 'Lab test request'}
                              </span>
                              <Badge tone="neutral">
                                {String(getOrderStatus(order) ?? 'Pending')}
                              </Badge>
                            </span>
                            <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                              <span className="inline-flex items-center gap-1.5">
                                <User className="h-3.5 w-3.5 text-slate-400" />
                                {patientName}
                              </span>
                              {doctorName && (
                                <span className="inline-flex items-center gap-1.5">
                                  <Stethoscope className="h-3.5 w-3.5 text-slate-400" />
                                  Dr. {doctorName}
                                </span>
                              )}
                              <span className="text-slate-300">·</span>
                              <span>{formatDate(getOrderDate(order))}</span>
                              <span className="text-slate-300">·</span>
                              <span className="font-semibold text-slate-400">
                                {shortId(order.id)}
                              </span>
                            </span>
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  <Pagination
                    page={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                  />
                </>
              )}
            </Card>

            <Card className="p-5">
              <h2 className="text-base font-bold text-slate-900">
                2. Choose the PDF file
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                PDF only · max 10 MB.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={handleFileChange}
              />

              {file ? (
                <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-emerald-600">
                    <FileText className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {file.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={clearFile}
                    disabled={uploading}
                    aria-label="Remove selected file"
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-white hover:text-rose-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handlePickFile}
                  disabled={uploading}
                  className="mt-4 flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/60 p-8 text-center transition hover:border-blue-400 hover:bg-blue-50/40"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-blue-100 text-blue-600">
                    <Upload className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-bold text-slate-700">
                    Click to select a PDF
                  </span>
                  <span className="text-xs text-slate-500">
                    or drag and drop your report here
                  </span>
                </button>
              )}

              <InlineAlert variant="error" message={fileError} className="mt-3" />

              <div className="mt-5 flex justify-end">
                <Button
                  onClick={handleUpload}
                  loading={uploading}
                  disabled={!selectedOrder || !file}
                >
                  <Upload className="h-4 w-4" /> Upload report
                </Button>
              </div>
            </Card>
          </div>

          <Card className="h-fit p-5">
            <h3 className="text-sm font-bold text-slate-900">Upload summary</h3>
            <dl className="mt-4 space-y-3">
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Test request
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-slate-700">
                  {selectedOrder
                    ? getTestNames(selectedOrder).join(', ') || shortId(selectedOrder.id)
                    : 'Not selected'}
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Patient
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-slate-700">
                  {selectedOrder ? getPatientName(selectedOrder) : '—'}
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Requested by
                </dt>
                <dd className="mt-0.5 text-sm font-semibold text-slate-700">
                  {selectedOrder
                    ? getDoctorName(selectedOrder)
                      ? `Dr. ${getDoctorName(selectedOrder)}`
                      : '—'
                    : '—'}
                </dd>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  File
                </dt>
                <dd className="mt-0.5 break-all text-sm font-semibold text-slate-700">
                  {file?.name ?? '—'}
                </dd>
              </div>
            </dl>
            <Link
              to="/lab/reports"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              View report history
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Card>
        </div>
      )}
    </div>
  )
}

export default LabUploadReportPage
