import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  ArrowRight,
  BadgeCheck,
  Building,
  Mail,
  TestTube,
  User,
} from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'
import PasswordInput from '../../components/auth/PasswordInput'
import AccountTypeSelector from '../../components/auth/AccountTypeSelector'
import PhoneInput from '../../components/auth/PhoneInput'
import AuthSelect from '../../components/auth/AuthSelect'
import AuthTextarea from '../../components/auth/AuthTextarea'
import AuthAlert from '../../components/auth/AuthAlert'
import AuthButton from '../../components/auth/AuthButton'
import { GENDER_OPTIONS, ROLES, SPECIALIZATIONS } from '../../constants/auth'
import {
  clearAuthError,
  clearRegistrationMessage,
  registerDoctor,
  registerLab,
  registerPatient,
  selectAuth,
} from '../../store/authSlice'
import {
  mapServerErrors,
  splitFullName,
  validateRegistration,
} from '../../utils/validation'

const initialValues = {
  accountType: ROLES.PATIENT,
  fullName: '',
  labName: '',
  email: '',
  countryCode: '+1',
  phone: '',
  gender: '',
  dateOfBirth: '',
  password: '',
  confirmPassword: '',
  terms: false,
  specializationId: '',
  licenseNumber: '',
  qualification: '',
  experienceYears: '',
  consultationFee: '',
  hospitalOrClinicName: '',
  address: '',
  addressLine: '',
  city: '',
  district: '',
  state: '',
  bio: '',
  description: '',
}

function buildPayload(values) {
  const phoneNumber = `${values.countryCode}${values.phone.replace(/\s+/g, '')}`
  const base = {
    email: values.email.trim(),
    password: values.password,
    phoneNumber,
  }

  if (values.accountType === ROLES.LAB) {
    return {
      ...base,
      labName: values.labName.trim(),
      licenseNumber: values.licenseNumber.trim(),
      description: values.description.trim() || null,
      addressLine: values.addressLine.trim(),
      city: values.city.trim(),
      district: values.district.trim(),
      state: values.state.trim(),
      bio: values.bio.trim() || null,
    }
  }

  const { firstName, lastName } = splitFullName(values.fullName)
  const common = {
    ...base,
    firstName,
    lastName,
    gender: values.gender || null,
    dateOfBirth: values.dateOfBirth || null,
  }

  if (values.accountType === ROLES.DOCTOR) {
    return {
      ...common,
      specializationId: values.specializationId.trim(),
      licenseNumber: values.licenseNumber.trim(),
      qualification: values.qualification.trim(),
      experienceYears: Number(values.experienceYears),
      consultationFee: Number(values.consultationFee),
      hospitalOrClinicName: values.hospitalOrClinicName.trim() || null,
      address: values.address.trim(),
      city: values.city.trim(),
      district: values.district.trim(),
      bio: values.bio.trim() || null,
    }
  }

  return common
}

function RegisterPage() {
  const dispatch = useDispatch()
  const { loading, error, errors, registrationMessage } = useSelector(selectAuth)
  const [values, setValues] = useState(initialValues)
  const [fieldErrors, setFieldErrors] = useState({})
  const [notice, setNotice] = useState('')

  useEffect(() => {
    dispatch(clearAuthError())
    dispatch(clearRegistrationMessage())
  }, [dispatch])

  const serverErrors = useMemo(() => mapServerErrors(errors), [errors])
  const isLab = values.accountType === ROLES.LAB
  const isDoctor = values.accountType === ROLES.DOCTOR
  const today = new Date()
  const maxDateOfBirth = `${today.getFullYear()}-${String(
    today.getMonth() + 1,
  ).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setValues((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }))
    setFieldErrors((current) => ({ ...current, [name]: undefined }))
    dispatch(clearAuthError())
    dispatch(clearRegistrationMessage())
  }

  const handlePhoneChange = (event) => {
    setValues((current) => ({
      ...current,
      phone: event.target.value.replace(/[^\d\s]/g, ''),
    }))
    setFieldErrors((current) => ({ ...current, phone: undefined }))
  }

  const handleAccountTypeChange = (accountType) => {
    setValues((current) => ({ ...current, accountType }))
    setFieldErrors({})
    setNotice('')
    dispatch(clearAuthError())
    dispatch(clearRegistrationMessage())
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setNotice('')

    const nextErrors = validateRegistration(values, values.accountType)
    setFieldErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    const thunk = isDoctor
      ? registerDoctor
      : isLab
        ? registerLab
        : registerPatient

    try {
      await dispatch(thunk(buildPayload(values))).unwrap()
      setValues((current) => ({
        ...current,
        password: '',
        confirmPassword: '',
      }))
    } catch (rejected) {
      if (rejected?.errors?.length) {
        const mapped = mapServerErrors(rejected.errors)
        setFieldErrors((current) => ({ ...current, ...mapped.fields }))
      }
    }
  }

  return (
    <AuthLayout wide>
      <div>
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
            Join CareBridge
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Create Your Account
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Join us to get started
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <AuthAlert
            variant="error"
            message={error}
            details={serverErrors.general}
          />
          <AuthAlert variant="success" message={registrationMessage} />

          <AccountTypeSelector
            value={values.accountType}
            onChange={handleAccountTypeChange}
            error={fieldErrors.accountType}
            disabled={loading}
          />

          <section className="space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                {isLab ? 'Laboratory details' : 'Personal details'}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {isLab
                  ? 'Tell us about your laboratory.'
                  : 'Use your legal name as it appears on your ID.'}
              </p>
            </div>

            {isLab ? (
              <AuthInput
                label="Laboratory name"
                name="labName"
                icon={Building}
                placeholder="CareBridge Diagnostics"
                autoComplete="organization"
                value={values.labName}
                onChange={handleChange}
                error={fieldErrors.labName}
                disabled={loading}
              />
            ) : (
              <AuthInput
                label="Full name"
                name="fullName"
                icon={User}
                placeholder="Jane Doe"
                autoComplete="name"
                value={values.fullName}
                onChange={handleChange}
                error={fieldErrors.fullName}
                disabled={loading}
              />
            )}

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

            <PhoneInput
              countryCode={values.countryCode}
              phone={values.phone}
              onCountryCodeChange={(event) =>
                setValues((current) => ({
                  ...current,
                  countryCode: event.target.value,
                }))
              }
              onPhoneChange={handlePhoneChange}
              error={fieldErrors.phone}
              disabled={loading}
            />

            {!isLab && (
              <div className="grid gap-4 sm:grid-cols-2">
                <AuthSelect
                  label="Gender (optional)"
                  name="gender"
                  value={values.gender}
                  onChange={handleChange}
                  disabled={loading}
                  error={fieldErrors.gender}
                >
                  {GENDER_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </AuthSelect>
                <AuthInput
                  label="Date of birth (optional)"
                  name="dateOfBirth"
                  type="date"
                  max={maxDateOfBirth}
                  value={values.dateOfBirth}
                  onChange={handleChange}
                  error={fieldErrors.dateOfBirth}
                  disabled={loading}
                />
              </div>
            )}
          </section>

          {isDoctor && (
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
                  <BadgeCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Professional details
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Doctor registrations are reviewed by a CareBridge
                    administrator before activation.
                  </p>
                </div>
              </div>

              <AuthSelect
                label="Specialization"
                name="specializationId"
                value={values.specializationId}
                onChange={handleChange}
                error={fieldErrors.specializationId}
                disabled={loading}
              >
                <option value="">Select a specialization</option>
                {SPECIALIZATIONS.map((specialization) => (
                  <option key={specialization.id} value={specialization.id}>
                    {specialization.name}
                  </option>
                ))}
              </AuthSelect>

              <div className="grid gap-4 sm:grid-cols-2">
                <AuthInput
                  label="License number"
                  name="licenseNumber"
                  value={values.licenseNumber}
                  onChange={handleChange}
                  error={fieldErrors.licenseNumber}
                  disabled={loading}
                />
                <AuthInput
                  label="Qualification"
                  name="qualification"
                  placeholder="MBBS, MD"
                  value={values.qualification}
                  onChange={handleChange}
                  error={fieldErrors.qualification}
                  disabled={loading}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <AuthInput
                  label="Experience (years)"
                  name="experienceYears"
                  type="number"
                  min="0"
                  value={values.experienceYears}
                  onChange={handleChange}
                  error={fieldErrors.experienceYears}
                  disabled={loading}
                />
                <AuthInput
                  label="Consultation fee"
                  name="consultationFee"
                  type="number"
                  min="0"
                  step="0.01"
                  value={values.consultationFee}
                  onChange={handleChange}
                  error={fieldErrors.consultationFee}
                  disabled={loading}
                />
              </div>

              <AuthInput
                label="Hospital or clinic (optional)"
                name="hospitalOrClinicName"
                value={values.hospitalOrClinicName}
                onChange={handleChange}
                error={fieldErrors.hospitalOrClinicName}
                disabled={loading}
              />

              <AuthInput
                label="Address (optional)"
                name="address"
                autoComplete="street-address"
                value={values.address}
                onChange={handleChange}
                error={fieldErrors.address}
                disabled={loading}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <AuthInput
                  label="City"
                  name="city"
                  value={values.city}
                  onChange={handleChange}
                  error={fieldErrors.city}
                  disabled={loading}
                />
                <AuthInput
                  label="District"
                  name="district"
                  value={values.district}
                  onChange={handleChange}
                  error={fieldErrors.district}
                  disabled={loading}
                />
              </div>

              <AuthTextarea
                label="Bio (optional)"
                name="bio"
                rows="3"
                placeholder="Tell patients about your practice."
                value={values.bio}
                onChange={handleChange}
                error={fieldErrors.bio}
                disabled={loading}
              />
            </section>
          )}

          {isLab && (
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
                  <TestTube className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Laboratory details
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Laboratory registrations are reviewed by a CareBridge
                    administrator before activation.
                  </p>
                </div>
              </div>

              <AuthInput
                label="License number"
                name="licenseNumber"
                value={values.licenseNumber}
                onChange={handleChange}
                error={fieldErrors.licenseNumber}
                disabled={loading}
              />

              <AuthInput
                label="Address"
                name="addressLine"
                autoComplete="street-address"
                value={values.addressLine}
                onChange={handleChange}
                error={fieldErrors.addressLine}
                disabled={loading}
              />

              <div className="grid gap-4 sm:grid-cols-3">
                <AuthInput
                  label="City"
                  name="city"
                  value={values.city}
                  onChange={handleChange}
                  error={fieldErrors.city}
                  disabled={loading}
                />
                <AuthInput
                  label="District"
                  name="district"
                  value={values.district}
                  onChange={handleChange}
                  error={fieldErrors.district}
                  disabled={loading}
                />
                <AuthInput
                  label="State"
                  name="state"
                  value={values.state}
                  onChange={handleChange}
                  error={fieldErrors.state}
                  disabled={loading}
                />
              </div>

              <AuthTextarea
                label="Description (optional)"
                name="description"
                rows="3"
                placeholder="Describe the services your laboratory offers."
                value={values.description}
                onChange={handleChange}
                error={fieldErrors.description}
                disabled={loading}
              />

              <AuthTextarea
                label="Bio (optional)"
                name="bio"
                rows="3"
                value={values.bio}
                onChange={handleChange}
                error={fieldErrors.bio}
                disabled={loading}
              />
            </section>
          )}

          <section className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <PasswordInput
                label="Password"
                name="password"
                placeholder="Create a password"
                autoComplete="new-password"
                hint={
                  isDoctor || isLab
                    ? '8-15 characters with a letter, number, and special character.'
                    : '6-15 characters with a letter, number, and special character.'
                }
                value={values.password}
                onChange={handleChange}
                error={fieldErrors.password}
                disabled={loading}
              />
              <PasswordInput
                label="Confirm password"
                name="confirmPassword"
                placeholder="Re-enter your password"
                autoComplete="new-password"
                value={values.confirmPassword}
                onChange={handleChange}
                error={fieldErrors.confirmPassword}
                disabled={loading}
              />
            </div>

            <div>
              <div className="flex items-start gap-2.5 text-sm text-slate-600">
                <input
                  id="terms"
                  type="checkbox"
                  name="terms"
                  checked={values.terms}
                  onChange={handleChange}
                  disabled={loading}
                  aria-invalid={Boolean(fieldErrors.terms)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <label htmlFor="terms" className="cursor-pointer">
                    I agree to the{' '}
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setNotice(
                        'Terms and Conditions are not available yet. Please contact your CareBridge administrator.',
                      )
                    }
                    className="font-semibold text-blue-600 underline-offset-2 hover:text-blue-700 hover:underline"
                  >
                    Terms and Conditions
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={() =>
                      setNotice(
                        'The Privacy Policy is not available yet. Please contact your CareBridge administrator.',
                      )
                    }
                    className="font-semibold text-blue-600 underline-offset-2 hover:text-blue-700 hover:underline"
                  >
                    Privacy Policy
                  </button>
                  .
                </div>
              </div>
              {fieldErrors.terms && (
                <p className="mt-1.5 text-xs font-medium text-red-600">
                  {fieldErrors.terms}
                </p>
              )}
            </div>

            {notice && (
              <p
                role="status"
                className="rounded-xl bg-blue-50 p-3 text-xs font-medium text-blue-700"
              >
                {notice}
              </p>
            )}
          </section>

          <AuthButton
            type="submit"
            loading={loading}
            loadingLabel="Creating account..."
          >
            Create Account
            <ArrowRight
              className="h-4 w-4 transition group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </AuthButton>
        </form>

        <p className="mt-8 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-blue-600 hover:text-blue-700"
          >
            Login
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}

export default RegisterPage
