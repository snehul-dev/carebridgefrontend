import { ACCOUNT_TYPES } from '../../constants/auth'

function AccountTypeSelector({
  value,
  onChange,
  name = 'accountType',
  label = 'Account type',
  error,
  disabled = false,
  options = ACCOUNT_TYPES,
}) {
  const gridClass =
    options.length > 3 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'

  return (
    <fieldset disabled={disabled}>
      <legend className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </legend>
      <div
        className={`grid ${gridClass} gap-2 rounded-2xl bg-slate-100 p-1.5`}
      >
        {options.map((option) => {
          const Icon = option.icon
          const selected = value === option.value

          return (
            <label
              key={option.value}
              className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl px-2 py-2.5 text-center transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-500 ${
                selected
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span className="text-xs font-semibold">{option.label}</span>
            </label>
          )
        })}
      </div>
      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      )}
    </fieldset>
  )
}

export default AccountTypeSelector
