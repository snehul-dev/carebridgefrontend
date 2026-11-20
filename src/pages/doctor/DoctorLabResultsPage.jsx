import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  ChevronDown,
  ChevronUp,
  MapPin,
  Search,
  TestTube,
  User,
} from 'lucide-react'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import Pagination from '../../components/ui/Pagination'
import { usePagination } from '../../hooks/usePagination'
import { fetchDoctorLabResults, selectLab } from '../../store/labSlice'
import { downloadLabResultPdfRequest } from '../../api/labApi'
import { saveBlob } from '../../utils/download'
import { extractApiError } from '../../utils/apiError'
import { formatDate, getDateParts, shortId } from '../../utils/format'
import { cn } from '../../utils/cn'

const INTERPRETATION_TONES = {
  normal: 'emerald',
  abnormal: 'rose',
  high: 'rose',
  low: 'amber',
  critical: 'rose',
}

function toneForInterpretation(interpretation) {
  if (!interpretation) return 'violet'
  return INTERPRETATION_TONES[String(interpretation).toLowerCase()] ?? 'violet'
}

function DoctorLabResultsPage() {
  const dispatch = useDispatch()
  const { results, resultsStatus, resultsError } = useSelector(selectLab)
  const [downloadingId, setDownloadingId] = useState(null)
  const [downloadError, setDownloadError] = useState(null)
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    if (resultsStatus === 'idle') {
      dispatch(fetchDoctorLabResults())
    }
  }, [dispatch, resultsStatus])

  const sorted = useMemo(
    () =>
      [...results].sort(
        (a, b) => new Date(b.resultDate) - new Date(a.resultDate),
      ),
    [results],
  )

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return sorted

    return sorted.filter((result) =>
      [
        result.testName,
        result.interpretation,
        result.notes,
        result.patientName,
        result.labName,
        shortId(result.labOrderItemId),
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

  const loading = resultsStatus === 'loading' && results.length === 0

  return (
    <div>
      <PageHeader
        title="Lab results"
        description="Results from lab orders placed for your patients."
        actions={
          <Button
            variant="outline"
            onClick={() => dispatch(fetchDoctorLabResults())}
          >
            Refresh
          </Button>
        }
      />

      <InlineAlert variant="error" message={resultsError} className="mt-4" />
      <InlineAlert variant="error" message={downloadError} className="mt-3" />

      {!loading && results.length > 0 && (
        <div className="mt-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by test, interpretation, or order..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
      )}

      {loading ? (
        <LoadingState label="Loading lab results..." className="mt-4" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={TestTube}
          title={search ? 'No matching results' : 'No lab results yet'}
          description={
            search
              ? 'Try a different test name, interpretation, or order reference.'
              : 'Results submitted by labs for your orders will appear here.'
          }
          className="mt-4"
        />
      ) : (
        <div className="mt-4 grid gap-3">
          {pagedItems.map((result) => {
            const dateParts = getDateParts(result.resultDate)
            const expanded = expandedId === result.id
            const showSummaryOnly = !expanded

            return (
              <div
                key={result.id}
                onClick={() =>
                  setExpandedId((current) =>
                    current === result.id ? null : result.id,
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
                  <div className="grid w-16 shrink-0 place-items-center rounded-2xl border border-violet-100 bg-violet-50/80 py-3 text-violet-700">
                    <span className="text-[11px] font-bold uppercase tracking-wider">
                      {dateParts.month}
                    </span>
                    <span className="text-2xl font-extrabold leading-7">
                      {dateParts.day}
                    </span>
                    <span className="mt-0.5 text-[11px] font-semibold text-violet-500">
                      {dateParts.weekday}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[15px] font-bold tracking-tight text-slate-900">
                        {result.testName}
                      </p>
                      {result.interpretation && (
                        <Badge tone={toneForInterpretation(result.interpretation)}>
                          {result.interpretation}
                        </Badge>
                      )}
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          setExpandedId((current) =>
                            current === result.id ? null : result.id,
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

                    <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-600">
                      <User className="h-4 w-4 shrink-0 text-slate-400" />
                      {result.patientName || 'Patient not listed'}
                    </p>

                    {result.labName && (
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                        <MapPin className="h-4 w-4 shrink-0 text-violet-500" />
                        {result.labName}
                      </p>
                    )}

                    {showSummaryOnly ? (
                      <span className="mt-1.5 block text-xs text-slate-400">
                        Tap for details
                      </span>
                    ) : (
                      <div className="mt-3">
                        <div className="overflow-hidden rounded-xl border border-slate-200">
                          <table className="w-full text-sm">
                            <tbody className="divide-y divide-slate-100">
                              <tr>
                                <td className="w-36 whitespace-nowrap bg-slate-50 px-3.5 py-2.5 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                                  Patient
                                </td>
                                <td className="px-3.5 py-2.5 font-semibold text-slate-700">
                                  {result.patientName || '—'}
                                </td>
                              </tr>
                              <tr>
                                <td className="whitespace-nowrap bg-slate-50 px-3.5 py-2.5 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                                  Lab
                                </td>
                                <td className="px-3.5 py-2.5 font-semibold text-slate-700">
                                  {result.labName || '—'}
                                </td>
                              </tr>
                              <tr>
                                <td className="whitespace-nowrap bg-slate-50 px-3.5 py-2.5 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                                  Requested by
                                </td>
                                <td className="px-3.5 py-2.5 font-semibold text-slate-700">
                                  {result.doctorName || '—'}
                                  {result.doctorSpecialization && (
                                    <span className="ml-2 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-inset ring-blue-100">
                                      {result.doctorSpecialization}
                                    </span>
                                  )}
                                </td>
                              </tr>
                              <tr>
                                <td className="whitespace-nowrap bg-slate-50 px-3.5 py-2.5 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                                  Test
                                </td>
                                <td className="px-3.5 py-2.5 font-semibold text-slate-700">
                                  {result.testName}
                                </td>
                              </tr>
                              <tr>
                                <td className="whitespace-nowrap bg-slate-50 px-3.5 py-2.5 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                                  Result
                                </td>
                                <td className="px-3.5 py-2.5">
                                  <span className="text-lg font-extrabold text-blue-700">
                                    {result.resultValue}
                                  </span>
                                  {result.unit && (
                                    <span className="ml-1.5 text-sm font-semibold text-slate-500">
                                      {result.unit}
                                    </span>
                                  )}
                                </td>
                              </tr>
                              <tr>
                                <td className="whitespace-nowrap bg-slate-50 px-3.5 py-2.5 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                                  Interpretation
                                </td>
                                <td className="px-3.5 py-2.5">
                                  {result.interpretation ? (
                                    <Badge
                                      tone={toneForInterpretation(
                                        result.interpretation,
                                      )}
                                    >
                                      {result.interpretation}
                                    </Badge>
                                  ) : (
                                    <span className="text-slate-500">—</span>
                                  )}
                                </td>
                              </tr>
                              <tr>
                                <td className="whitespace-nowrap bg-slate-50 px-3.5 py-2.5 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                                  Reference range
                                </td>
                                <td className="px-3.5 py-2.5 text-slate-700">
                                  {result.referenceRange || '—'}
                                </td>
                              </tr>
                              <tr>
                                <td className="whitespace-nowrap bg-slate-50 px-3.5 py-2.5 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                                  Notes
                                </td>
                                <td className="px-3.5 py-2.5 leading-6 text-slate-600">
                                  {result.notes || '—'}
                                </td>
                              </tr>
                              <tr>
                                <td className="whitespace-nowrap bg-slate-50 px-3.5 py-2.5 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                                  Result date
                                </td>
                                <td className="px-3.5 py-2.5 text-slate-700">
                                  {formatDate(result.resultDate, {
                                    weekday: 'short',
                                  })}
                                </td>
                              </tr>
                              <tr>
                                <td className="whitespace-nowrap bg-slate-50 px-3.5 py-2.5 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                                  Order ref
                                </td>
                                <td className="px-3.5 py-2.5 text-slate-700">
                                  {shortId(result.labOrderItemId)}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>

                        {result.hasPdf && (
                          <div
                            onClick={(event) => event.stopPropagation()}
                            className="mt-3 flex justify-end"
                          >
                            <button
                              type="button"
                              disabled={downloadingId === result.id}
                              onClick={() => handleDownload(result)}
                              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
                            >
                              {downloadingId === result.id
                                ? 'Downloading...'
                                : 'Download PDF'}
                            </button>
                          </div>
                        )}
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
            <TestTube className="h-4 w-4 text-violet-600" />
            {rangeStart}–{rangeEnd} of {filtered.length} result
            {filtered.length === 1 ? '' : 's'}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => dispatch(fetchDoctorLabResults())}
          >
            Refresh
          </Button>
        </div>
      )}
    </div>
  )
}

export default DoctorLabResultsPage
