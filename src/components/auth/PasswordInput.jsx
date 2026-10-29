import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import AuthInput from './AuthInput'

function PasswordInput({ label, id, ...props }) {
  const [visible, setVisible] = useState(false)

  return (
    <AuthInput
      {...props}
      id={id}
      label={label}
      icon={Lock}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? (
            <EyeOff className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Eye className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      }
    />
  )
}

export default PasswordInput
