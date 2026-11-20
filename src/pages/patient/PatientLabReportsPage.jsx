
import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  CalendarClock,
  ChevronDown,
  Download,
  FileText,
  MapPin,
  Stethoscope,
  TestTube,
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
  fetchMyLabResults,
  selectLab,
} from '../../store/labSlice'

import { downloadLabResultPdfRequest } from '../../api/labApi'
import { saveBlob } from '../../utils/download'
import { extractApiError } from '../../utils/apiError'
import { formatDate, shortId } from '../../utils/format'

import { cn } from '../../utils/cn'

function PatientLabReportsPage() {
  const dispatch = useDispatch()

  const {
    results,
    resultsStatus,
    resultsError,
  } = useSelector(selectLab)

  const [expandedResultId, setExpandedResultId] = useState(null)
  const [downloadingId, setDownloadingId] = useState(null)
  const [downloadError, setDownloadError] = useState(null)

  // Fetch lab results
  useEffect(() => {
    if (resultsStatus === 'idle') {
      dispatch(fetchMyLabResults())
    }
  }, [dispatch, resultsStatus])

  // Sort results by latest date
  const sorted = useMemo(
    () =>
      [...results].sort(
        (a, b) =>
          new Date(b.resultDate) - new Date(a.resultDate),
      ),
    [results],
  )

  // Pagination
  const {
    page,
    setPage,
    totalPages,
    pagedItems,
    rangeStart,
    rangeEnd,
  } = usePagination(sorted)

  // Expand / collapse report
  const toggleExpanded = (resultId) => {
    setExpandedResultId((current) =>
      current === resultId ? null : resultId,
    )
  }

  // Download PDF
  const handleDownload = async (result) => {
    setDownloadingId(result.id)
    setDownloadError(null)

    try {
      const { blob, filename } =
        await downloadLabResultPdfRequest(result.id)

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
    resultsStatus === 'loading' && results.length === 0

  return (
    <div>
      {/* Page Header */}
      <PageHeader
        title="Lab reports"
        description="Your test results uploaded by laboratories."
        actions={
          <Button
            variant="outline"
            onClick={() => dispatch(fetchMyLabResults())}
          >
            Refresh
          </Button>
        }
      />

      {/* Error Alerts */}
      <InlineAlert
        variant="error"
        message={resultsError}
        className="mt-4"
      />

      <InlineAlert
        variant="error"
        message={downloadError}
        className="mt-3"
      />

      {/* Loading */}
      {loading ? (
        <LoadingState
          label="Loading lab reports..."
          className="mt-4"
        />
      ) : sorted.length === 0 ? (
        <EmptyState
          icon={TestTube}
          title="No lab reports yet"
          description="Results uploaded by labs for your orders will appear here."
          className="mt-4"
        />
      ) : (
        /* Full Width Expandable Report Cards */
        <div className="mt-4 space-y-2.5">
          {pagedItems.map((result) => {
            const expanded =
              expandedResultId === result.id

            const details = [
              {
                label: 'Test name',
                value: result.testName || 'Not available',
              },
              {
                label: 'Laboratory',
                value: result.labName || 'Not available',
              },
              {
                label: 'Result value',
                value: [
                  result.resultValue,
                  result.unit,
                ]
                  .filter(Boolean)
                  .join(' ') || 'Not available',
              },
              {
                label: 'Reference range',
                value: result.referenceRange || 'Not provided',
              },
              {
                label: 'Interpretation',
                value: result.interpretation || 'Not provided',
              },
              {
                label: 'Doctor',
                value: result.doctorName || 'Not available',
              },
              {
                label: 'Specialization',
                value:
                  result.doctorSpecialization || 'Not provided',
              },
              {
                label: 'Report date',
                value: formatDate(result.resultDate, {
                  weekday: 'short',
                }),
              },
              {
                label: 'Report ID',
                value: shortId(result.id),
              },
            ]

            return (
              <div
                key={result.id}
                className={cn(
                  'overflow-hidden rounded-xl border bg-white transition-all duration-200',
                  expanded
                    ? 'border-violet-200 shadow-sm'
                    : 'border-slate-200 hover:border-violet-200 hover:shadow-sm',
                )}
              >
                {/* Compact Card Header */}
                <button
                  type="button"
                  onClick={() => toggleExpanded(result.id)}
                  aria-expanded={expanded}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left"
                >
                  {/* Test Icon */}
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-violet-50 text-violet-700">
                    <TestTube className="h-5 w-5" />
                  </div>

                  {/* Test Name and Lab Name */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {result.testName || 'Lab test report'}
                    </p>

                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />

                      <span className="truncate">
                        {result.labName || 'Laboratory not listed'}
                      </span>
                    </p>
                  </div>

                  {/* Interpretation */}
                  {result.interpretation && (
                    <div className="hidden shrink-0 sm:block">
                      <Badge tone="violet">
                        {result.interpretation}
                      </Badge>
                    </div>
                  )}

                  {/* Expand Icon */}
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200',
                      expanded && 'rotate-180',
                    )}
                  />
                </button>

                {/* Expanded Report Details */}
                {expanded && (
                  <div className="border-t border-slate-100 px-4 pb-4 pt-3">

                    {/* Result Summary */}
                    <div className="mb-3 rounded-xl border border-violet-100 bg-violet-50/50 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Test result
                          </p>

                          <p className="mt-1 text-2xl font-extrabold leading-8 text-violet-700">
                            {result.resultValue || 'Not available'}

                            {result.unit && (
                              <span className="ml-1.5 text-sm font-semibold text-slate-500">
                                {result.unit}
                              </span>
                            )}
                          </p>
                        </div>

                        {result.interpretation && (
                          <Badge tone="violet">
                            {result.interpretation}
                          </Badge>
                        )}
                      </div>

                      {result.referenceRange && (
                        <p className="mt-2 text-xs text-slate-600">
                          Reference range:{' '}
                          <span className="font-semibold">
                            {result.referenceRange}
                          </span>
                        </p>
                      )}
                    </div>

                    {/* Report Details Table */}
                    <div className="overflow-hidden rounded-lg border border-slate-200">
                      <div className="flex items-center gap-2 bg-slate-50 px-3 py-2.5">
                        <FileText className="h-4 w-4 text-violet-600" />

                        <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                          Report details
                        </p>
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

                    {/* Notes */}
                    {result.notes && (
                      <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                          Notes
                        </p>

                        <p className="mt-1 text-sm leading-6 text-slate-600">
                          {result.notes}
                        </p>
                      </div>
                    )}

                    {/* Report Date and Download */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                      <p className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                        <CalendarClock className="h-4 w-4" />

                        {formatDate(result.resultDate, {
                          weekday: 'short',
                        })}

                        <span className="text-slate-300">·</span>

                        {shortId(result.id)}
                      </p>

                      {result.hasPdf && (
                        <Button
                          variant="outline"
                          size="sm"
                          loading={downloadingId === result.id}
                          disabled={downloadingId !== null}
                          onClick={() => handleDownload(result)}
                        >
                          <Download className="h-4 w-4" />

                          {downloadingId === result.id
                            ? 'Downloading...'
                            : 'Download PDF'}
                        </Button>
                      )}
                    </div>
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
      {!loading && results.length > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <TestTube className="h-4 w-4 text-violet-600" />

            {rangeStart}–{rangeEnd} of {sorted.length} report
            {sorted.length === 1 ? '' : 's'}
          </p>

          <p className="text-xs text-slate-400">
            {results.length} total reports
          </p>
        </div>
      )}
    </div>
  )
}

export default PatientLabReportsPage
