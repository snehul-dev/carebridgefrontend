import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { SearchX, Stethoscope } from 'lucide-react'
import DoctorCard from '../../components/doctors/DoctorCard'
import DoctorFilters from '../../components/doctors/DoctorFilters'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import PageHeader from '../../components/ui/PageHeader'
import Pagination from '../../components/ui/Pagination'
import { usePagination } from '../../hooks/usePagination'
import {
  clearDoctorFilters,
  searchDoctors,
  selectDoctors,
  setDoctorFilters,
} from '../../store/doctorsSlice'

const EMPTY_FILTERS = { specialization: '', city: '', district: '' }

function DoctorSearchPage() {
  const dispatch = useDispatch()
  const { items, status, error, filters } = useSelector(selectDoctors)
  const [values, setValues] = useState(filters)

  const {
    page,
    setPage,
    totalPages,
    pagedItems,
    rangeStart,
    rangeEnd,
  } = usePagination(items, {
    resetKey: `${filters.specialization}|${filters.city}|${filters.district}`,
  })

  useEffect(() => {
    if (status === 'idle') {
      dispatch(searchDoctors(filters))
    }
  }, [dispatch, filters, status])

  const handleSearch = () => {
    dispatch(setDoctorFilters(values))
    dispatch(searchDoctors(values))
  }

  const handleReset = () => {
    setValues(EMPTY_FILTERS)
    dispatch(clearDoctorFilters())
    dispatch(searchDoctors(EMPTY_FILTERS))
  }

  const loading = status === 'loading'

  return (
    <div>
      <PageHeader
        title="Find a doctor"
        description="Search verified specialists by specialization, city, and district."
      />

      <div className="mt-5">
        <DoctorFilters
          values={values}
          onChange={setValues}
          onSubmit={handleSearch}
          onReset={handleReset}
          loading={loading}
        />
      </div>

      <div className="mt-5 flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-600">
          {status === 'succeeded'
            ? `${rangeStart}–${rangeEnd} of ${items.length} doctor${items.length === 1 ? '' : 's'} found`
            : 'Searching verified doctors'}
        </p>
        {(values.specialization || values.city || values.district) && (
          <p className="text-xs text-slate-400">
            Filtered results
          </p>
        )}
      </div>

      {status === 'failed' && (
        <div className="mt-4 space-y-2">
          <InlineAlert variant="error" message={error} />
          <Button variant="outline" size="sm" onClick={handleSearch}>
            Try again
          </Button>
        </div>
      )}

      {loading && (
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-64 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5"
            >
              <div className="flex gap-4">
                <div className="h-16 w-16 rounded-2xl bg-slate-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-2/3 rounded bg-slate-100" />
                  <div className="h-3 w-1/2 rounded bg-slate-100" />
                  <div className="h-3 w-3/4 rounded bg-slate-100" />
                </div>
              </div>
              <div className="mt-6 h-3 w-full rounded bg-slate-100" />
              <div className="mt-2 h-3 w-4/5 rounded bg-slate-100" />
              <div className="mt-6 h-10 w-full rounded-xl bg-slate-100" />
            </div>
          ))}
        </div>
      )}

      {!loading && status === 'succeeded' && items.length === 0 && (
        <EmptyState
          icon={SearchX}
          title="No doctors matched your search"
          description="Try a different specialization, city, or district. You can also reset the filters to see all verified doctors."
          action={
            <Button variant="outline" onClick={handleReset}>
              Clear filters
            </Button>
          }
          className="mt-4"
        />
      )}

      {!loading && items.length > 0 && (
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {pagedItems.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {!loading && status === 'succeeded' && items.length > 0 && (
        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Stethoscope className="h-4 w-4" />
          Only verified doctors are shown
        </div>
      )}
    </div>
  )
}

export default DoctorSearchPage
