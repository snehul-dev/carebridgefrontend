import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Camera, Loader2, MapPin, Save, ShieldCheck } from 'lucide-react'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import { GENDER_OPTIONS, ROLES } from '../../constants/auth'
import {
  clearProfileSaveError,
  fetchMyProfile,
  selectProfile,
  updateMyProfile,
  updateProfilePicture,
} from '../../store/profileSlice'
import { selectAuth } from '../../store/authSlice'
import { ROLE_LABELS } from '../../utils/roles'
import { shortId } from '../../utils/format'

const GENDER_TO_API = { Male: 0, Female: 1, Other: 2, '': 3 }
const API_TO_GENDER = { 0: 'Male', 1: 'Female', 2: 'Other', 3: '' }

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

const INPUT_CLASS =
  'h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50'
const TEXTAREA_CLASS =
  'w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50'
const LABEL_CLASS = 'mb-1.5 block text-xs font-semibold text-slate-600'

function buildForm(profile) {
  return {
    firstName: profile?.firstName ?? '',
    lastName: profile?.lastName ?? '',
    phoneNumber: profile?.phoneNumber ?? '',
    gender:
      profile?.gender == null ? '' : (API_TO_GENDER[profile.gender] ?? ''),
    dateOfBirth: profile?.dateOfBirth
      ? String(profile.dateOfBirth).slice(0, 10)
      : '',
    bloodGroup: profile?.patientProfile?.bloodGroup ?? '',
    emergencyContactName: profile?.patientProfile?.emergencyContactName ?? '',
    medicalHistory: profile?.patientProfile?.medicalHistory ?? '',
  }
}

function ProfileForm() {
  const dispatch = useDispatch()
  const profile = useSelector(selectProfile)
  const { user } = useSelector(selectAuth)

  const [form, setForm] = useState(() => buildForm(profile.data))
  const [formError, setFormError] = useState(null)
  const [saved, setSaved] = useState(false)
  const pictureInputRef = useRef(null)

  const pictureUploading = profile.pictureStatus === 'loading'

  const isPatient =
    user?.role === ROLES.PATIENT || Boolean(profile.data?.patientProfile)
  const labProfile = profile.data?.labProfile

  const setField = (key, value) => {
    setSaved(false)
    setFormError(null)
    dispatch(clearProfileSaveError())
    setForm((current) => ({ ...current, [key]: value }))
  }

  const handleSave = async () => {
    setSaved(false)
    setFormError(null)

    if (!form.firstName.trim() || !form.lastName.trim()) {
      setFormError('First name and last name are required.')
      return
    }

    const payload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      phoneNumber: form.phoneNumber.trim() || undefined,
      gender: GENDER_TO_API[form.gender] ?? 3,
      dateOfBirth: form.dateOfBirth || undefined,
    }

    if (isPatient) {
      payload.bloodGroup = form.bloodGroup || undefined
      payload.emergencyContactName =
        form.emergencyContactName.trim() || undefined
      payload.medicalHistory = form.medicalHistory.trim() || undefined
    }

    try {
      await dispatch(updateMyProfile(payload)).unwrap()
      setSaved(true)
    } catch {
      return null
    }
  }

  const errorMessage = formError || profile.saveError

  const handlePickPicture = () => {
    pictureInputRef.current?.click()
  }

  const handlePictureChange = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    dispatch(updateProfilePicture(file))
  }

  return (
    <div>
      <PageHeader
        title="Profile"
        description="Manage your personal and medical details."
      />

      <InlineAlert variant="error" message={errorMessage} className="mt-4" />
      <InlineAlert
        variant="success"
        message={saved ? 'Profile updated successfully.' : ''}
        className="mt-3"
      />

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_320px]">
        <Card className="p-5">
          <h2 className="text-base font-bold text-slate-900">
            Personal details
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Used across your CareBridge account.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={LABEL_CLASS}>First name</span>
              <input
                type="text"
                value={form.firstName}
                onChange={(event) => setField('firstName', event.target.value)}
                className={INPUT_CLASS}
                autoComplete="given-name"
              />
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Last name</span>
              <input
                type="text"
                value={form.lastName}
                onChange={(event) => setField('lastName', event.target.value)}
                className={INPUT_CLASS}
                autoComplete="family-name"
              />
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Phone number</span>
              <input
                type="tel"
                value={form.phoneNumber}
                onChange={(event) => setField('phoneNumber', event.target.value)}
                className={INPUT_CLASS}
                autoComplete="tel"
              />
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Gender</span>
              <select
                value={form.gender}
                onChange={(event) => setField('gender', event.target.value)}
                className={INPUT_CLASS}
              >
                {GENDER_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className={LABEL_CLASS}>Date of birth</span>
              <input
                type="date"
                value={form.dateOfBirth}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(event) => setField('dateOfBirth', event.target.value)}
                className={INPUT_CLASS}
              />
            </label>
          </div>

          {isPatient && (
            <>
              <h2 className="mt-6 text-base font-bold text-slate-900">
                Medical details
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Shared with your doctors during consultations.
              </p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className={LABEL_CLASS}>Blood group</span>
                  <select
                    value={form.bloodGroup}
                    onChange={(event) =>
                      setField('bloodGroup', event.target.value)
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="">Not specified</option>
                    {BLOOD_GROUPS.map((group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className={LABEL_CLASS}>Emergency contact name</span>
                  <input
                    type="text"
                    value={form.emergencyContactName}
                    onChange={(event) =>
                      setField('emergencyContactName', event.target.value)
                    }
                    className={INPUT_CLASS}
                    placeholder="Full name"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className={LABEL_CLASS}>Medical history</span>
                  <textarea
                    value={form.medicalHistory}
                    onChange={(event) =>
                      setField('medicalHistory', event.target.value)
                    }
                    rows={4}
                    className={TEXTAREA_CLASS}
                    placeholder="Allergies, chronic conditions, past surgeries..."
                  />
                </label>
              </div>
            </>
          )}

          {labProfile && (
            <>
              <h2 className="mt-6 text-base font-bold text-slate-900">
                Laboratory profile
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Your public laboratory details on CareBridge.
              </p>

              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-slate-900">
                    {labProfile.labName || 'Laboratory'}
                  </p>
                  {labProfile.isVerified ? (
                    <Badge tone="emerald">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified
                    </Badge>
                  ) : (
                    <Badge tone="amber">Pending verification</Badge>
                  )}
                </div>

                <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                      License number
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-slate-700">
                      {labProfile.licenseNumber || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                      Location
                    </dt>
                    <dd className="mt-0.5 flex items-start gap-1 text-sm font-semibold text-slate-700">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      {[labProfile.addressLine, labProfile.city, labProfile.district, labProfile.state]
                        .filter(Boolean)
                        .join(', ') || '—'}
                    </dd>
                  </div>
                </dl>

                {labProfile.description && (
                  <p className="mt-3 text-xs leading-5 text-slate-600">
                    {labProfile.description}
                  </p>
                )}
                {labProfile.bio && (
                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    {labProfile.bio}
                  </p>
                )}
              </div>
            </>
          )}

          <div className="mt-6 flex justify-end">
            <Button
              onClick={handleSave}
              loading={profile.saveStatus === 'loading'}
            >
              <Save className="h-4 w-4" /> Save changes
            </Button>
          </div>
        </Card>

        <Card className="h-fit p-5">
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              <Avatar
                size="lg"
                firstName={form.firstName}
                lastName={form.lastName}
                src={profile.data?.profileImageUrl}
              />
              <button
                type="button"
                onClick={handlePickPicture}
                disabled={pictureUploading}
                title="Change profile picture"
                aria-label="Change profile picture"
                className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-blue-600 text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
              >
                {pictureUploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Camera className="h-3.5 w-3.5" />
                )}
              </button>
              <input
                ref={pictureInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handlePictureChange}
              />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                {[form.firstName, form.lastName].filter(Boolean).join(' ') ||
                  'CareBridge user'}
              </p>
              <p className="truncate text-xs text-slate-500">
                {ROLE_LABELS[user?.role] ?? user?.role}
              </p>
            </div>
          </div>

          <p className="mt-3 text-[11px] text-slate-400">
            JPEG, PNG or WEBP · max 5 MB
          </p>
          <InlineAlert
            variant="success"
            message={
              profile.pictureStatus === 'succeeded'
                ? 'Profile picture updated.'
                : ''
            }
            className="mt-3"
          />
          <InlineAlert
            variant="error"
            message={profile.pictureError}
            className="mt-3"
          />

          <dl className="mt-4 space-y-3 border-t border-slate-100 pt-4">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                Email
              </dt>
              <dd className="mt-0.5 break-all text-xs font-semibold text-slate-700">
                {profile.data?.email || user?.email || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                Account ID
              </dt>
              <dd className="mt-0.5 text-xs font-semibold text-slate-700">
                {profile.data?.id ? shortId(profile.data.id) : '—'}
              </dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  )
}

function ProfilePage() {
  const dispatch = useDispatch()
  const profile = useSelector(selectProfile)

  useEffect(() => {
    if (profile.status === 'idle') {
      dispatch(fetchMyProfile())
    }
  }, [dispatch, profile.status])

  if (profile.status === 'failed' && !profile.data) {
    return (
      <div>
        <PageHeader title="Profile" description="Manage your personal details." />
        <InlineAlert variant="error" message={profile.error} className="mt-4" />
        <Button className="mt-4" onClick={() => dispatch(fetchMyProfile())}>
          Try again
        </Button>
      </div>
    )
  }

  if (!profile.data) {
    return <LoadingState label="Loading profile..." />
  }

  return <ProfileForm />
}

export default ProfilePage
