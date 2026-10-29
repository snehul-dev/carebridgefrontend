import { RotateCcw, Search } from 'lucide-react'
import Button from '../ui/Button'
import { SPECIALIZATIONS } from '../../constants/auth'

function DoctorFilters({ values, onChange, onSubmit, onReset, loading }) {
  const handleChange = (event) => {
    const { name, value } = event.target
    onChange({ ...values, [name]: value })
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
      className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="grid gap-3 md:grid-cols-[1.2fr_1fr_1fr_auto]">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-600">
            Specialization
          </span>
          <select
            name="specialization"
            value={values.specialization}
            onChange={handleChange}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All specializations</option>
            {SPECIALIZATIONS.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-600">
            City
          </span>
          <input
            name="city"
            value={values.city}
            onChange={handleChange}
            placeholder="e.g. Springfield"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-600">
            District
          </span>
          <input
            name="district"
            value={values.district}
            onChange={handleChange}
            placeholder="e.g. Central"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <div className="flex items-end gap-2">
          <Button type="submit" loading={loading} disabled={loading} className="flex-1 md:flex-none">
            <Search className="h-4 w-4" />
            Search
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onReset}
            disabled={loading}
            aria-label="Reset filters"
            title="Reset filters"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </form>
  )
}

export default DoctorFilters
