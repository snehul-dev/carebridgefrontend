import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarClock,
  Download,
  Eye,
  FileText,
  Filter,
  Search,
  TestTube,
  X,
} from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import Pagination from '../../components/ui/Pagination'
import { usePagination } from '../../hooks/usePagination'
import { downloadLabResultPdfRequest } from '../../api/labApi'
import {
  fetchLabResultsHistory,
  selectLab,
} from '../../store/labSlice'
import { extractApiError } from '../../utils/apiError'
import { saveBlob } from '../../utils/download'
import { formatDate } from '../../utils/format'
import { cn } from '../../utils/cn'

const INPUT_CLASS =
  'h-11 w-full rounded-xl border border-slate-200 bg-white px-3 pl-9 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100'

function LabReportsHistoryPage() {
  const dispatch = useDispatch()
  const {
    labResultsHistory,
    labResultsHistoryStatus,
    labResultsHistoryError,
  } = useSelector(selectLab)

  const [username, setUsername] = useState('')
  const [testName, setTestName] = useState('')
  const [appliedFilters, setAppliedFilters] = useState({
    username: '',
    testName: '',
  })
  const [downloadingId, setDownloadingId] = useState(null)
  const [downloadError, setDownloadError] = useState(null)
  const [viewingId, setViewingId] = useState(null)

  useEffect(() => {
    if (labResultsHistoryStatus === 'idle') {
      dispatch(fetchLabResultsHistory())
    }
  }, [dispatch, labResultsHistoryStatus])

  const handleSearch = (event) => {
    event?.preventDefault?.()
    const filters = { username: username.trim(), testName: testName.trim() }
    setAppliedFilters(filters)
    setDownloadError(null)
    dispatch(fetchLabResultsHistory(filters))
  }

  const handleClearFilters = () => {
    setUsername('')
    setTestName('')
    setAppliedFilters({ username: '', testName: '' })
    setDownloadError(null)
    dispatch(fetchLabResultsHistory())
  }

  const hasFilters = Boolean(appliedFilters.username || appliedFilters.testName)

  const handleDownload = async (result) => {
    setDownloadingId(result.id)
    setDownloadError(null)

    try {
      const { blob, filename } = await downloadLabResultPdfRequest(result.id)
      saveBlob(blob, filename)
    } catch (error) {
      setDownloadError(
        extractApiError(error).message ||
          'The report PDF could not be downloaded.',
      )
    } finally {
      setDownloadingId(null)
    }
  }

  const loading =
    labResultsHistoryStatus === 'loading' && labResultsHistory.length === 0
  const items = [...labResultsHistory].sort(
    (a, b) =>
      new Date(b.resultDate ?? b.createdAt ?? 0) -
      new Date(a.resultDate ?? a.createdAt ?? 0),
  )

  const {
    page,
    setPage,
    totalPages,
    pagedItems,
    rangeStart,
    rangeEnd,
    pageSize,
  } = usePagination(items, { resetKey: JSON.stringify(appliedFilters) })

  const viewedResult = items.find((r) => r.id === viewingId)

  return (
    <div>
      <PageHeader
        title="Report history"
        description="Search uploaded lab reports by username or test name."
        actions={
          <Link to="/lab/reports/upload">
            <Button>
              Upload report <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        }
      />

      <InlineAlert
        variant="error"
        message={labResultsHistoryError}
        className="mt-4"
      />
      <InlineAlert variant="error" message={downloadError} className="mt-3" />

      <form
        onSubmit={handleSearch}
        className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
      >
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 shrink-0 text-blue-600" />
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            Filters
          </p>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">
          <label className="relative block">
            <span className="sr-only">Username</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Username (email or name)"
              className={INPUT_CLASS}
            />
          </label>

          <label className="relative block">
            <span className="sr-only">Test name</span>
            <TestTube className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={testName}
              onChange={(event) => setTestName(event.target.value)}
              placeholder="Test name"
              className={INPUT_CLASS}
            />
          </label>

          <div className="flex gap-2">
            <Button type="submit" loading={labResultsHistoryStatus === 'loading'}>
              <Search className="h-4 w-4" /> Search
            </Button>
            {hasFilters && (
              <Button variant="ghost" type="button" onClick={handleClearFilters}>
                <X className="h-4 w-4" /> Clear
              </Button>
            )}
          </div>
        </div>

        {hasFilters && (
          <p className="mt-3 text-xs text-slate-500">
            Showing results for{' '}
            {appliedFilters.username && (
              <span className="font-semibold text-slate-700">
                username “{appliedFilters.username}”
              </span>
            )}
            {appliedFilters.username && appliedFilters.testName && ' and '}
            {appliedFilters.testName && (
              <span className="font-semibold text-slate-700">
                test “{appliedFilters.testName}”
              </span>
            )}
            .
          </p>
        )}
      </form>

      {loading ? (
        <LoadingState label="Loading report history..." className="mt-4" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={TestTube}
          title={hasFilters ? 'No matching reports' : 'No reports yet'}
          description={
            hasFilters
              ? 'Try a different username or test name.'
              : 'Uploaded lab reports will appear here.'
          }
          action={
            hasFilters ? (
              <Button variant="outline" onClick={handleClearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
          className="mt-4"
        />
      ) : (
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80">
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Sl.No
                  </th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Patient name
                  </th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Lab test name
                  </th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Date
                  </th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Uploaded by
                  </th>
                  <th className="px-4 py-3 text-right text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {pagedItems.map((result, index) => {
                  const isViewing = viewingId === result.id

                  return (
                    <tr
                      key={result.id}
                      className={cn(
                        'border-b border-slate-100 transition last:border-b-0',
                        isViewing ? 'bg-blue-50/50' : 'hover:bg-slate-50/60',
                      )}
                    >
                      <td className="px-4 py-3 text-sm font-semibold text-slate-500">
                        {(page - 1) * pageSize + index + 1}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm font-bold text-slate-900">
                          {result.patientName ||
                            result.username ||
                            result.patientEmail ||
                            '—'}
                        </p>
                        {result.patientEmail && result.patientName && (
                          <p className="text-xs text-slate-400">
                            {result.patientEmail}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-sm font-semibold text-slate-800">
                            {result.testName || 'Lab report'}
                          </p>
                          {result.interpretation && (
                            <Badge tone="violet" className="ring-1">
                              {result.interpretation}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {formatDate(result.resultDate ?? result.createdAt, {
                          weekday: 'short',
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-sm text-slate-700">
                            {result.UploadedByName ||
                              result.uploadedByName ||
                              '—'}
                          </p>
                          {result.hasPdf && (
                            <Badge tone="green" className="ring-1">
                              PDF
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setViewingId(isViewing ? null : result.id)
                            }
                          >
                            <Eye className="h-4 w-4" /> View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={!result.hasPdf}
                            loading={downloadingId === result.id}
                            onClick={() => handleDownload(result)}
                            title={
                              result.hasPdf
                                ? 'Download PDF'
                                : 'No PDF uploaded for this result'
                            }
                          >
                            <Download className="h-4 w-4" /> Download PDF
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

      {/* Detail panel */}
      {viewedResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-50 text-violet-700">
                  <TestTube className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {viewedResult.testName || 'Lab report'}
                  </p>
                  <p className="text-xs text-slate-400">Report details</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingId(null)}
                aria-label="Close details"
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 px-5 py-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                    Patient
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {viewedResult.patientName ||
                      viewedResult.username ||
                      viewedResult.patientEmail ||
                      '—'}
                  </p>
                  {viewedResult.patientEmail && (
                    <p className="mt-0.5 break-all text-xs text-slate-500">
                      {viewedResult.patientEmail}
                    </p>
                  )}
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                    Uploaded by
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {viewedResult.UploadedByName ||
                      viewedResult.uploadedByName ||
                      '—'}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                    Result date
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                    <CalendarClock className="h-3.5 w-3.5 text-slate-400" />
                    {formatDate(
                      viewedResult.resultDate ?? viewedResult.createdAt,
                      { weekday: 'short' },
                    )}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                    Status
                  </p>
                  <div className="mt-1">
                    {viewedResult.hasPdf ? (
                      <Badge tone="green" className="ring-1">
                        PDF uploaded
                      </Badge>
                    ) : (
                      <Badge tone="neutral" className="ring-1">
                        No PDF
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-3">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                  Result value
                </p>
                <p className="mt-1 text-2xl font-extrabold leading-7 text-blue-700">
                  {viewedResult.resultValue || '—'}
                  {viewedResult.unit && (
                    <span className="ml-1.5 text-sm font-semibold text-slate-500">
                      {viewedResult.unit}
                    </span>
                  )}
                </p>
                {(viewedResult.referenceRange ||
                  viewedResult.interpretation) && (
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
                    {viewedResult.referenceRange && (
                      <p>
                        <span className="font-semibold text-slate-500">
                          Ref. range:{' '}
                        </span>
                        {viewedResult.referenceRange}
                      </p>
                    )}
                    {viewedResult.interpretation && (
                      <p>
                        <span className="font-semibold text-slate-500">
                          Interpretation:{' '}
                        </span>
                        {viewedResult.interpretation}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {viewedResult.notes && (
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                    Notes
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-700">
                    {viewedResult.notes}
                  </p>
                </div>
              )}

              {viewedResult.hasPdf && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-700">
                  <FileText className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 flex-1 truncate font-semibold">
                    {viewedResult.pdfFileName || 'Report.pdf'}
                  </span>
                  {viewedResult.fileSize && (
                    <span className="shrink-0 text-emerald-600/80">
                      {(viewedResult.fileSize / (1024 * 1024)).toFixed(2)} MB
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-4">
              <Button variant="outline" size="sm" onClick={() => setViewingId(null)}>
                Close
              </Button>
              <Button
                variant="success"
                size="sm"
                disabled={!viewedResult.hasPdf}
                loading={downloadingId === viewedResult.id}
                onClick={() => handleDownload(viewedResult)}
              >
                <Download className="h-4 w-4" /> Download PDF
              </Button>
            </div>
          </div>
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <TestTube className="h-4 w-4 text-violet-600" />
            {rangeStart}–{rangeEnd} of {items.length} report
            {items.length === 1 ? '' : 's'}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => dispatch(fetchLabResultsHistory(appliedFilters))}
          >
            Refresh
          </Button>
        </div>
      )}
    </div>
  )
}

export default LabReportsHistoryPage
