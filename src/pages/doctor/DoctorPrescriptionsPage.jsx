import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Pill,
  Plus,
  RefreshCw,
} from 'lucide-react'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import Pagination from '../../components/ui/Pagination'
import CreatePrescriptionDialog from '../../components/prescriptions/CreatePrescriptionDialog'
import { usePagination } from '../../hooks/usePagination'
import {
  fetchDoctorPrescriptions,
  selectPrescriptions,
} from '../../store/prescriptionsSlice'
import {
  downloadPrescriptionPdfRequest,
  generatePrescriptionPdfRequest,
} from '../../api/prescriptionsApi'
import { saveBlob } from '../../utils/download'
import { extractApiError } from '../../utils/apiError'
import { formatDate, shortId } from '../../utils/format'

function DoctorPrescriptionsPage() {
  const dispatch = useDispatch()
  const { items, itemsStatus, itemsError } = useSelector(selectPrescriptions)
  const [expandedId, setExpandedId] = useState(null)
  const [downloadingId, setDownloadingId] = useState(null)
  const [generatingId, setGeneratingId] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [search, setSearch] = useState('')
  const [showCreateDialog, setShowCreateDialog] = useState(false)

  useEffect(() => {
    if (itemsStatus === 'idle') {
      dispatch(fetchDoctorPrescriptions())
    }
  }, [dispatch, itemsStatus])

  const sorted = useMemo(
    () =>
      [...items].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      ),
    [items],
  )

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return sorted

    return sorted.filter((prescription) =>
      [
        prescription.patientName,
        shortId(prescription.patientId),
        String(prescription.patientId),
        prescription.notes,
        prescription.diagnosis,
        prescription.treatmentPlan,
        prescription.clinicalNotes,
        ...(prescription.items ?? []).flatMap((item) => [
          item.medicineName,
          item.genericName,
        ]),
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

  const handleDownload = async (prescription) => {
    setDownloadingId(prescription.id)
    setActionError(null)

    try {
      const { blob, filename } = await downloadPrescriptionPdfRequest(
        prescription.id,
      )
      saveBlob(blob, filename)
    } catch (error) {
      setActionError(
        extractApiError(error).message ||
          'The PDF could not be downloaded. It may not be generated yet.',
      )
    } finally {
      setDownloadingId(null)
    }
  }

  const handleGeneratePdf = async (prescription) => {
    setGeneratingId(prescription.id)
    setActionError(null)

    try {
      await generatePrescriptionPdfRequest(prescription.id)
      await dispatch(fetchDoctorPrescriptions()).unwrap()
    } catch (error) {
      setActionError(
        extractApiError(error).message ||
          'The PDF could not be generated for this prescription.',
      )
    } finally {
      setGeneratingId(null)
    }
  }

  const loading = itemsStatus === 'loading' && items.length === 0
  const errorMessage = itemsError || actionError

  return (
    <div>
      <PageHeader
        title="Prescriptions"
        description="Prescriptions you issued during consultations."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="h-4 w-4" /> New prescription
            </Button>
            <Button
              variant="outline"
              onClick={() => dispatch(fetchDoctorPrescriptions())}
            >
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
          </div>
        }
      />

      <InlineAlert variant="error" message={errorMessage} className="mt-4" />

      {!loading && items.length > 0 && (
        <div className="mt-4">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by patient, medicine, or note..."
            className="h-11 w-full max-w-md rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      )}

      {loading ? (
        <LoadingState label="Loading prescriptions..." className="mt-4" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Pill}
          title={search ? 'No matching prescriptions' : 'No prescriptions yet'}
          description={
            search
              ? 'Try a different patient name, medicine name, or note.'
              : 'Prescriptions you create during consultations will appear here.'
          }
          className="mt-4"
        />
      ) : (
        <div className="mt-4 space-y-3">
          {pagedItems.map((prescription) => {
            const expanded = expandedId === prescription.id
            const medicineItems = prescription.items ?? []
            const hasPdf = Boolean(prescription.pdfGeneratedAt)

            return (
              <div
                key={prescription.id}
                className="rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex flex-wrap items-start gap-3 p-5">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
                    <Pill className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-bold text-slate-900">
                        {prescription.patientName ||
                          `Patient ${shortId(prescription.patientId)}`}
                      </p>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-inset ring-slate-200">
                        {medicineItems.length} medicine
                        {medicineItems.length === 1 ? '' : 's'}
                      </span>
                      {hasPdf ? (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                          PDF ready
                        </span>
                      ) : (
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-200">
                          PDF pending
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span>Visit {shortId(prescription.consultationId)}</span>
                      <span className="text-slate-300">·</span>
                      {formatDate(prescription.createdAt, { weekday: 'short' })}
                    </p>

                    {prescription.diagnosis && (
                      <p className="mt-1.5 text-xs font-semibold text-blue-700">
                        Diagnosis: {prescription.diagnosis}
                      </p>
                    )}

                    {prescription.notes && (
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                        {prescription.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setExpandedId(expanded ? null : prescription.id)
                      }
                    >
                      {expanded ? (
                        <>
                          <ChevronUp className="h-4 w-4" /> Hide
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4" /> View details
                        </>
                      )}
                    </Button>

                    {hasPdf ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        loading={downloadingId === prescription.id}
                        onClick={() => handleDownload(prescription)}
                      >
                        <Download className="h-4 w-4" /> PDF
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        loading={generatingId === prescription.id}
                        onClick={() => handleGeneratePdf(prescription)}
                      >
                        <FileText className="h-4 w-4" /> Generate PDF
                      </Button>
                    )}
                  </div>
                </div>

                {expanded && (
                  <div className="border-t border-slate-100 px-5 py-4">
                    <div className="overflow-hidden rounded-xl border border-slate-200 shadow-[0_1px_4px_rgba(15,23,42,0.04)]">
                      <table className="w-full text-sm">
                        <tbody className="divide-y divide-slate-100">
                          <tr>
                            <td className="w-40 whitespace-nowrap bg-slate-50 px-4 py-3 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                              Diagnosis
                            </td>
                            <td className="px-4 py-3 font-semibold text-slate-700">
                              {prescription.diagnosis || '—'}
                            </td>
                          </tr>
                          <tr>
                            <td className="whitespace-nowrap bg-slate-50 px-4 py-3 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                              Treatment plan
                            </td>
                            <td className="whitespace-pre-wrap px-4 py-3 leading-6 text-slate-600">
                              {prescription.treatmentPlan || '—'}
                            </td>
                          </tr>
                          <tr>
                            <td className="whitespace-nowrap bg-slate-50 px-4 py-3 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                              Clinical notes
                            </td>
                            <td className="whitespace-pre-wrap px-4 py-3 leading-6 text-slate-600">
                              {prescription.clinicalNotes || '—'}
                            </td>
                          </tr>
                          <tr>
                            <td className="whitespace-nowrap bg-slate-50 px-4 py-3 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                              Prescription notes
                            </td>
                            <td className="whitespace-pre-wrap px-4 py-3 leading-6 text-slate-600">
                              {prescription.notes || '—'}
                            </td>
                          </tr>
                          <tr>
                            <td className="whitespace-nowrap bg-slate-50 px-4 py-3 align-top text-[11px] font-bold uppercase tracking-wide text-slate-400">
                              Medicines
                              <span className="mt-1 block text-[10px] font-semibold normal-case tracking-normal text-slate-400">
                                {medicineItems.length} item
                                {medicineItems.length === 1 ? '' : 's'}
                              </span>
                            </td>
                            <td className="p-0">
                              {medicineItems.length === 0 ? (
                                <p className="px-4 py-3 text-sm text-slate-500">
                                  No medicine items on this prescription.
                                </p>
                              ) : (
                                <ol className="divide-y divide-slate-100">
                                  {medicineItems.map((item, index) => (
                                    <li
                                      key={item.id ?? index}
                                      className="px-4 py-3 transition-colors hover:bg-blue-50/40"
                                    >
                                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                                        <p className="text-sm font-bold text-slate-900">
                                          <span className="mr-1.5 inline-grid h-5 w-5 -translate-y-px place-items-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700">
                                            {index + 1}
                                          </span>
                                          {item.medicineName}
                                          {item.genericName && (
                                            <span className="ml-2 text-xs font-medium text-slate-500">
                                              ({item.genericName})
                                            </span>
                                          )}
                                        </p>
                                        {item.quantity != null && (
                                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-inset ring-slate-200">
                                            Qty: {item.quantity}
                                          </span>
                                        )}
                                      </div>

                                      <p className="mt-1 text-xs font-semibold text-blue-700">
                                        {[item.dosageForm, item.dosage]
                                          .filter(Boolean)
                                          .join(' · ')}
                                        {' — '}
                                        {item.frequency} for {item.duration}
                                      </p>

                                      {item.instructions && (
                                        <p className="mt-1 text-xs leading-5 text-slate-500">
                                          {item.instructions}
                                        </p>
                                      )}
                                    </li>
                                  ))}
                                </ol>
                              )}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {!loading && filtered.length > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <FileText className="h-4 w-4 text-blue-600" />
            {rangeStart}–{rangeEnd} of {items.length} prescription
            {items.length === 1 ? '' : 's'}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => dispatch(fetchDoctorPrescriptions())}
          >
            Refresh
          </Button>
        </div>
      )}

      {showCreateDialog && (
        <CreatePrescriptionDialog
          onClose={() => setShowCreateDialog(false)}
          onCreated={() => dispatch(fetchDoctorPrescriptions())}
        />
      )}
    </div>
  )
}

export default DoctorPrescriptionsPage
