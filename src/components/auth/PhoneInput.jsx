import { ChevronDown, Phone } from 'lucide-react'
import { COUNTRY_CODES } from '../../constants/auth'

function PhoneInput({
  id = 'phone',
  label = 'Phone number',
  countryCode,
  phone,
  onCountryCodeChange,
  onPhoneChange,
  error,
  disabled = false,
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>
      <div
        className={`flex h-12 overflow-hidden rounded-xl border bg-white shadow-sm transition focus-within:ring-4 ${
          error
            ? 'border-red-300 focus-within:border-red-400 focus-within:ring-red-100'
            : 'border-slate-200 focus-within:border-blue-500 focus-within:ring-blue-100'
        }`}
      >
        <div className="relative flex items-center border-r border-slate-200 bg-slate-50">
          <Phone
            className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <select
            aria-label="Country code"
            value={countryCode}
            onChange={onCountryCodeChange}
            disabled={disabled}
            className="h-full appearance-none bg-transparent pl-9 pr-8 text-sm font-medium text-slate-700 outline-none disabled:cursor-not-allowed"
          >
            {COUNTRY_CODES.map((country) => (
              <option key={country.code} value={country.code}>
                {country.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
        </div>
        <input
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          value={phone}
          onChange={onPhoneChange}
          disabled={disabled}
          placeholder="555 123 4567"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="min-w-0 flex-1 bg-transparent px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-50"
        />
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

export default PhoneInput
