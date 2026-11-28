import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Stethoscope,
} from 'lucide-react'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import Pagination from '../../components/ui/Pagination'
import { usePagination } from '../../hooks/usePagination'
import {
  fetchMyPrescriptions,
  selectPrescriptions,
} from '../../store/prescriptionsSlice'
import { downloadPrescriptionPdfRequest } from '../../api/prescriptionsApi'
import { saveBlob } from '../../utils/download'
import { extractApiError } from '../../utils/apiError'
import { formatDate, shortId } from '../../utils/format'

function PatientPrescriptionsPage() {
  const dispatch = useDispatch()
  const { items, itemsStatus, itemsError } = useSelector(selectPrescriptions)
  const [expandedId, setExpandedId] = useState(null)
  const [downloadingId, setDownloadingId] = useState(null)
  const [downloadError, setDownloadError] = useState(null)

  useEffect(() => {
    if (itemsStatus === 'idle') {
      dispatch(fetchMyPrescriptions())
    }
  }, [dispatch, itemsStatus])

  const sorted = useMemo(
    () =>
      [...items].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      ),
    [items],
  )

  const {
    page,
    setPage,
    totalPages,
    pagedItems,
    rangeStart,
    rangeEnd,
  } = usePagination(sorted)

  const handleDownload = async (prescription) => {
    setDownloadingId(prescription.id)
    setDownloadError(null)

    try {
      const { blob, filename } = await downloadPrescriptionPdfRequest(
        prescription.id,
      )
      saveBlob(blob, filename)
    } catch (error) {
      setDownloadError(
        extractApiError(error).message ||
          'The PDF could not be downloaded. It may not be generated yet.',
      )
    } finally {
      setDownloadingId(null)
    }
  }

  const loading = itemsStatus === 'loading' && items.length === 0

  return (
    <div>
      <PageHeader
        title="Prescriptions"
        description="Medicines prescribed during your consultations."
        actions={
          <Button
            variant="outline"
            onClick={() => dispatch(fetchMyPrescriptions())}
          >
            Refresh
          </Button>
        }
      />

      <InlineAlert variant="error" message={itemsError} className="mt-4" />
      <InlineAlert
        variant="error"
        message={downloadError}
        className="mt-3"
      />

      {loading ? (
        <LoadingState label="Loading prescriptions..." className="mt-4" />
      ) : sorted.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No prescriptions yet"
          description="Prescriptions issued by doctors during your consultations will appear here."
          className="mt-4"
        />
      ) : (
        <div className="mt-4 space-y-3">
          {pagedItems.map((prescription) => {
            const expanded = expandedId === prescription.id
            const medicineItems = prescription.items ?? []
            const pdfReady = Boolean(
              prescription.pdfGeneratedAt || prescription.pdfDownloadUrl,
            )
            const doctorName = prescription.doctorName || 'Doctor'
            const doctorParts = doctorName.split(' ')
            const doctorFirstName = doctorParts[0] || 'Dr.'
            const doctorLastName = doctorParts.slice(1).join(' ')

            return (
              <div
                key={prescription.id}
                className="rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex flex-wrap items-start gap-3 p-5">
                  <Avatar
                    firstName={doctorFirstName}
                    lastName={doctorLastName}
                    src={prescription.doctorProfileImageUrl || undefined}
                    size="lg"
                    rounded="xl"
                    className="ring-0"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-bold text-slate-900">
                        {prescription.doctorName ||
                          `Prescription ${shortId(prescription.id)}`}
                      </p>
                      {prescription.doctorSpecialization && (
                        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-inset ring-blue-100">
                          {prescription.doctorSpecialization}
                        </span>
                      )}
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-inset ring-slate-200">
                        {medicineItems.length} medicine
                        {medicineItems.length === 1 ? '' : 's'}
                      </span>
                    </div>

                    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500">
                      <Stethoscope className="h-4 w-4 text-slate-400" />
                      {prescription.doctorName || 'Doctor not listed'}
                      <span className="text-slate-300">·</span>
                      {formatDate(prescription.createdAt, { weekday: 'short' })}
                      <span className="text-slate-300">·</span>
                      {shortId(prescription.id)}
                    </p>

                    {prescription.notes && (
                      <p className="mt-1.5 line-clamp-2 text-sm leading-5 text-slate-500">
                        {prescription.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 gap-2">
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

                    <Button
                      variant="secondary"
                      size="sm"
                      loading={downloadingId === prescription.id}
                      onClick={() => handleDownload(prescription)}
                    >
                      <Download className="h-4 w-4" /> PDF
                    </Button>
                  </div>
                </div>

                {expanded && (
                  <div className="border-t border-slate-100 px-5 py-4">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-2 text-sm font-bold text-slate-800">
                          <FileText className="h-4 w-4 text-blue-600" />
                          Prescription PDF
                        </p>
                        <Badge tone={pdfReady ? 'emerald' : 'amber'}>
                          {pdfReady ? 'Ready' : 'Not generated'}
                        </Badge>
                      </div>

                      <p className="mt-2 text-sm text-slate-600">
                        {pdfReady
                          ? `Generated on ${formatDate(prescription.pdfGeneratedAt, {
                              weekday: 'long',
                            })}`
                          : 'The PDF has not been generated for this prescription yet.'}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Reference: {shortId(prescription.id)} ·{' '}
                        {medicineItems.length} medicine
                        {medicineItems.length === 1 ? '' : 's'} included
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          loading={downloadingId === prescription.id}
                          onClick={() => handleDownload(prescription)}
                        >
                          <Download className="h-4 w-4" /> Download PDF
                        </Button>
                      </div>
                    </div>

                    <p className="mt-4 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                      Medicines
                    </p>

                    {medicineItems.length === 0 ? (
                      <p className="mt-2 text-sm text-slate-500">
                        No medicine items on this prescription.
                      </p>
                    ) : (
                      <div className="mt-2 space-y-3">
                        {medicineItems.map((item, index) => (
                          <div
                            key={item.id ?? index}
                            className="rounded-xl bg-slate-50 p-4"
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <p className="text-base font-bold text-slate-900">
                                {index + 1}. {item.medicineName}
                                {item.genericName && (
                                  <span className="ml-2 text-sm font-medium text-slate-500">
                                    ({item.genericName})
                                  </span>
                                )}
                              </p>
                              {item.quantity != null && (
                                <span className="text-sm font-semibold text-slate-500">
                                  Qty: {item.quantity}
                                </span>
                              )}
                            </div>

                            <p className="mt-1.5 text-sm font-semibold text-blue-700">
                              {[item.dosageForm, item.dosage]
                                .filter(Boolean)
                                .join(' · ')}
                              {' — '}
                              {item.frequency} for {item.duration}
                            </p>

                            {item.instructions && (
                              <p className="mt-1.5 text-sm leading-6 text-slate-500">
                                {item.instructions}
                              </p>
                            )}
                          </div>
                        ))}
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

      {!loading && items.length > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <FileText className="h-4 w-4 text-blue-600" />
            {rangeStart}–{rangeEnd} of {sorted.length} prescription
            {sorted.length === 1 ? '' : 's'}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => dispatch(fetchMyPrescriptions())}
          >
            Refresh
          </Button>
        </div>
      )}
    </div>
  )
}

export default PatientPrescriptionsPage
