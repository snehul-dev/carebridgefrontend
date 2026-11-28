import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { ArrowRight, Mail } from 'lucide-react'
import { toast } from 'sonner'
import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'
import PasswordInput from '../../components/auth/PasswordInput'
import AccountTypeSelector from '../../components/auth/AccountTypeSelector'
import AuthButton from '../../components/auth/AuthButton'
import { LOGIN_ACCOUNT_TYPES, ROLES } from '../../constants/auth'
import { clearAuthError, login, selectAuth } from '../../store/authSlice'
import { getRoleHome } from '../../utils/roles'
import { mapServerErrors, validateLogin } from '../../utils/validation'

const initialValues = {
  email: '',
  password: '',
  role: ROLES.PATIENT,
  remember: false,
}

function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { loading } = useSelector(selectAuth)
  const [values, setValues] = useState(initialValues)
  const [fieldErrors, setFieldErrors] = useState({})

  useEffect(() => {
    dispatch(clearAuthError())
  }, [dispatch])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setValues((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
    setFieldErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const nextErrors = validateLogin(values)
    setFieldErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    try {
      const result = await dispatch(login(values)).unwrap()
      setValues((current) => ({ ...current, password: '' }))

      const signedInAs = result.user?.email || values.email.trim()
      toast.success(`Signed in successfully as ${signedInAs}.`)

      const from = location.state?.from
      const destination =
        from && from !== '/login' ? from : getRoleHome(result.user?.role)

      navigate(destination, { replace: true })
    } catch (rejected) {
      const mapped = mapServerErrors(rejected?.errors || [])
      if (Object.keys(mapped.fields).length) {
        setFieldErrors((current) => ({ ...current, ...mapped.fields }))
      }
      const generalMessage = [rejected?.message, ...mapped.general]
        .filter(Boolean)
        .join(' ')
      toast.error(generalMessage || 'Login failed.')
    }
  }

  return (
    <AuthLayout>
      <div>
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
            CareBridge account
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Welcome Back
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Login to your account
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <AccountTypeSelector
            label="Sign in as"
            value={values.role}
            options={LOGIN_ACCOUNT_TYPES}
            onChange={(role) => {
              setValues((current) => ({ ...current, role }))
              setFieldErrors((current) => ({ ...current, role: undefined }))
            }}
            error={fieldErrors.role}
            disabled={loading}
          />

          <AuthInput
            label="Email address"
            name="email"
            type="email"
            icon={Mail}
            placeholder="you@example.com"
            autoComplete="email"
            value={values.email}
            onChange={handleChange}
            error={fieldErrors.email}
            disabled={loading}
          />

          <PasswordInput
            label="Password"
            name="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            value={values.password}
            onChange={handleChange}
            error={fieldErrors.password}
            disabled={loading}
          />

          <div className="flex items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                name="remember"
                checked={values.remember}
                onChange={handleChange}
                disabled={loading}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              Remember me
            </label>
            <button
              type="button"
              onClick={() =>
                toast.info(
                  'Password recovery is not available yet. Please contact your CareBridge administrator.',
                )
              }
              className="rounded text-sm font-semibold text-blue-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Forgot password?
            </button>
          </div>

          <AuthButton type="submit" loading={loading} loadingLabel="Signing in...">
            Login
            <ArrowRight
              className="h-4 w-4 transition group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </AuthButton>
        </form>

        <p className="mt-8 text-center text-sm text-slate-600">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-blue-600 hover:text-blue-700"
          >
            Create an account
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}

export default LoginPage
