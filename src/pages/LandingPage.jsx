import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Baby,
  Brain,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  Ear,
  Eye,
  HeartPulse,
  Lock,
  MapPin,
  Menu,
  Quote,
  Search,
  Star,
  ShieldCheck,
  Smile,
  Stethoscope,
  TestTube,
  UserPlus,
  Video,
  Wind,
  X,
} from 'lucide-react'
import heroImage from '../assets/hero.png'
import Brand from '../components/layout/Brand'
import Avatar from '../components/ui/Avatar'
import { SPECIALIZATIONS } from '../constants/auth'
import { selectAuth } from '../store/authSlice'
import { searchDoctors, setDoctorFilters } from '../store/doctorsSlice'
import { getRoleHome } from '../utils/roles'

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Find Doctors', to: '/doctors' },
  { label: 'Laboratories', href: '#laboratories' },
  { label: 'About', href: '#why-carebridge' },
  { label: 'Contact', href: '#contact' },
]

const STATS = [
  { value: '10K+', label: 'Patients' },
  { value: '500+', label: 'Doctors' },
  { value: '50+', label: 'Laboratories' },
  { value: '25K+', label: 'Consultations' },
]

const LAB_FEATURES = [
  {
    icon: TestTube,
    title: 'Book lab tests',
    description: 'Order diagnostic tests from a network of 50+ laboratories.',
  },
  {
    icon: ClipboardList,
    title: 'Digital reports',
    description: 'Get clear, easy-to-read results delivered straight to you.',
  },
  {
    icon: ShieldCheck,
    title: 'Share securely',
    description: 'Send results to your CareBridge doctor in a single click.',
  },
]

const STEPS = [
  {
    icon: UserPlus,
    title: 'Create your account',
    description:
      'Sign up as a patient in under a minute and keep your care details in one secure place.',
  },
  {
    icon: Search,
    title: 'Find the right doctor',
    description:
      'Filter verified specialists by specialization, city, and district to match your needs.',
  },
  {
    icon: CalendarCheck,
    title: 'Book an available slot',
    description:
      'Pick a real-time opening, choose in-person or video, and get instant confirmation.',
  },
]

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: 'Verified specialists',
    description: 'Every doctor is reviewed and verified before appearing in search.',
  },
  {
    icon: Clock,
    title: 'Real-time availability',
    description: 'See only slots that are genuinely open, updated as you browse.',
  },
  {
    icon: Lock,
    title: 'Private by design',
    description: 'Your account and appointment details stay protected.',
  },
  {
    icon: Video,
    title: 'In-person or video',
    description: 'Choose the consultation format that fits your day.',
  },
]

const SPECIALTY_ICONS = {
  'General Medicine': Stethoscope,
  Neurology: Brain,
  Psychiatry: HeartPulse,
  'Obstetrics & Gynecology': Baby,
  Ophthalmology: Eye,
  'ENT (Otorhinolaryngology)': Ear,
  Pulmonology: Wind,
  Gastroenterology: Activity,
  Nephrology: Activity,
  Urology: Activity,
  Endocrinology: Activity,
  'General Surgery': Activity,
  Dentistry: Smile,
}

const WHY_POINTS = [
  'Search verified doctors by specialty and location',
  'View live availability and choose your preferred slot',
  'Track pending, confirmed, and completed appointments',
  'Reschedule or cancel without a phone call',
]

const REVIEWS = [
  {
    name: 'Sarah Mitchell',
    firstName: 'Sarah',
    lastName: 'Mitchell',
    role: 'Patient',
    rating: 5,
    quote:
      'Booking a specialist took me less than two minutes. The reminders and easy rescheduling made the whole experience feel effortless.',
  },
  {
    name: 'Daniel Reyes',
    firstName: 'Daniel',
    lastName: 'Reyes',
    role: 'Patient',
    rating: 5,
    quote:
      'I found a verified cardiologist near me, picked a slot that worked, and had my consultation the very next morning.',
  },
  {
    name: 'Amina Yusuf',
    firstName: 'Amina',
    lastName: 'Yusuf',
    role: 'Patient',
    rating: 5,
    quote:
      'Having my prescriptions and lab results in one place means I never have to chase paperwork again. Truly peace of mind.',
  },
]

function NavItem({ item, className, onClick }) {
  if (item.to) {
    return (
      <Link to={item.to} className={className} onClick={onClick}>
        {item.label}
      </Link>
    )
  }

  return (
    <a href={item.href} className={className} onClick={onClick}>
      {item.label}
    </a>
  )
}

function LandingPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { accessToken, user } = useSelector(selectAuth)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [specialty, setSpecialty] = useState('')
  const [location, setLocation] = useState('')

  const primaryTarget = accessToken ? getRoleHome(user?.role) : '/doctors'

  const handleSearch = (event) => {
    event.preventDefault()

    const filters = {
      specialization: specialty,
      city: location.trim(),
      district: '',
    }

    dispatch(setDoctorFilters(filters))

    if (accessToken) {
      dispatch(searchDoctors(filters))
    }

    setMobileOpen(false)
    navigate('/doctors')
  }

  const closeMobile = () => setMobileOpen(false)

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:h-[72px] lg:px-8">
          <Brand compact />

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((item) => (
              <NavItem
                key={item.label}
                item={item}
                className="text-[13px] font-medium text-slate-600 transition hover:text-brand"
              />
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {accessToken ? (
              <Link
                to={primaryTarget}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-[13px] font-semibold text-white shadow-sm shadow-brand/25 transition hover:bg-brand-dark"
              >
                Dashboard
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden h-9 items-center rounded-lg px-3 text-[13px] font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:inline-flex"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-[13px] font-semibold text-white shadow-sm shadow-brand/25 transition hover:bg-brand-dark"
                >
                  Get Started
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              className="grid h-9 w-9 place-items-center rounded-lg text-slate-600 transition hover:bg-slate-100 lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            id="mobile-nav"
            className="border-t border-slate-100 bg-white lg:hidden"
          >
            <nav
              aria-label="Mobile"
              className="mx-auto flex max-w-7xl flex-col px-4 py-3 sm:px-6"
            >
              {NAV_LINKS.map((item) => (
                <NavItem
                  key={item.label}
                  item={item}
                  onClick={closeMobile}
                  className="rounded-lg px-2 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-brand"
                />
              ))}

              {!accessToken && (
                <div className="mt-2 flex gap-2 border-t border-slate-100 pt-3 sm:hidden">
                  <Link
                    to="/login"
                    onClick={closeMobile}
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeMobile}
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-brand text-sm font-semibold text-white transition hover:bg-brand-dark"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </header>

      <main>
        <section
          id="home"
          className="relative scroll-mt-24 overflow-hidden bg-brand-soft"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-32 top-0 h-72 w-72 rounded-full bg-sky-300/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-blue-300/25 blur-3xl"
          />

          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-12 md:grid-cols-2 md:gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12 lg:px-8 lg:py-16">
            <div>
              <h1 className="max-w-xl text-[2.5rem] font-bold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem]">
                Your Health,
                <br />
                <span className="text-brand">Our Priority.</span>
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                Find trusted doctors, book appointments, consult online, get
                prescriptions and access lab results — all in one place.
              </p>

              <form
                onSubmit={handleSearch}
                className="mt-7 rounded-2xl bg-white p-2 shadow-[0_18px_44px_-28px_rgba(23,105,255,0.55)] ring-1 ring-blue-100 lg:flex lg:items-center"
              >
                <label className="flex flex-1 items-center gap-2 px-3 py-2">
                  <Stethoscope
                    className="h-4 w-4 shrink-0 text-brand"
                    aria-hidden="true"
                  />
                  <span className="sr-only">Specialty</span>
                  <select
                    name="specialty"
                    value={specialty}
                    onChange={(event) => setSpecialty(event.target.value)}
                    className="w-full cursor-pointer bg-transparent text-sm text-slate-700 outline-none"
                  >
                    <option value="">All specialties</option>
                    {SPECIALIZATIONS.map((item) => (
                      <option key={item.id} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div
                  aria-hidden="true"
                  className="hidden h-8 w-px bg-slate-200 lg:block"
                />

                <label className="flex flex-1 items-center gap-2 border-t border-slate-100 px-3 py-2 lg:border-t-0">
                  <MapPin
                    className="h-4 w-4 shrink-0 text-brand"
                    aria-hidden="true"
                  />
                  <span className="sr-only">Location</span>
                  <input
                    name="location"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    placeholder="City or location"
                    autoComplete="address-level2"
                    className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-dark lg:mt-0 lg:w-auto"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  Search
                </button>
              </form>

              <div className="mt-6 grid max-w-xl grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-4">
                {STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="lg:border-l lg:border-slate-300/60 lg:pl-4 lg:first:border-l-0 lg:first:pl-0"
                  >
                    <p className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[400px]">
              <div
                aria-hidden="true"
                className="absolute inset-x-2 -top-4 bottom-16 rotate-2 rounded-[2rem] bg-gradient-to-br from-brand/10 via-sky-200/40 to-white/0"
              />

              <div className="relative overflow-hidden rounded-[1.75rem] border border-white bg-white p-2 shadow-[0_28px_60px_-32px_rgba(15,86,217,0.45)]">
                <img
                  src={heroImage}
                  alt="Friendly female doctor wearing a white coat"
                  className="h-[300px] w-full rounded-[1.4rem] object-cover object-top sm:h-[340px] lg:h-[360px]"
                />

                <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-slate-700 shadow-sm">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                  />
                  Verified specialists
                </div>
              </div>

              <div className="mt-5 text-center">
                <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Better Care,{' '}
                  <span className="text-brand">Brighter Tomorrows</span>
                </h2>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Compassionate doctors and modern care, whenever you need it.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          id="laboratories"
          className="scroll-mt-24 border-b border-slate-100 bg-white"
        >
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">
                  Laboratories
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Lab results, without the paperwork
                </h2>
              </div>
              <p className="max-w-sm text-xs leading-5 text-slate-500 sm:text-right">
                Access reports from 50+ partner laboratories and share them
                securely with your CareBridge doctor.
              </p>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {LAB_FEATURES.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white text-brand shadow-sm ring-1 ring-blue-100">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      {title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="scroll-mt-24 bg-[#f7fbff]"
        >
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
            <div className="mx-auto max-w-xl text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">
                Simple by design
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Three steps to better care
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                From finding the right specialist to confirming your visit,
                CareBridge keeps every step clear and quick.
              </p>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {STEPS.map(({ icon: Icon, title, description }, index) => (
                <div
                  key={title}
                  className="relative rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
                >
                  <span className="absolute right-4 top-4 text-xs font-bold text-slate-300">
                    0{index + 1}
                  </span>
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-soft text-brand">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-sm font-bold text-slate-900">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-500">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="specialties"
          className="scroll-mt-24 bg-white"
        >
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">
                  Specialized care
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Explore our specialties
                </h2>
              </div>
              <Link
                to={primaryTarget}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition hover:text-brand-dark"
              >
                Find a doctor
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
              {SPECIALIZATIONS.map((item) => {
                const Icon = SPECIALTY_ICONS[item.name] ?? Stethoscope

                return (
                  <Link
                    key={item.id}
                    to="/doctors"
                    className="group flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white p-3 transition hover:border-brand/30 hover:shadow-sm"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold leading-5 text-slate-700 group-hover:text-brand">
                      {item.name}
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>

        <section
          id="why-carebridge"
          className="scroll-mt-24 bg-[#f7fbff]"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:py-16">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">
                Why CareBridge
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                One connected care experience
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Patients book and manage appointments with confidence. Doctors
                get a focused workspace to review requests, confirm visits, and
                keep the day moving.
              </p>

              <ul className="mt-5 space-y-2.5">
                {WHY_POINTS.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-sm text-slate-600">{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {BENEFITS.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-soft text-brand">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-slate-900">
                    {title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="reviews" className="scroll-mt-24 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">
                  Reviews
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  What our patients say
                </h2>
              </div>
              <p className="max-w-sm text-xs leading-5 text-slate-500 sm:text-right">
                Real experiences from people who found and booked care through
                CareBridge.
              </p>
            </div>

            <div className="mt-7 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible md:pb-0">
              {REVIEWS.map((review) => (
                <figure
                  key={review.name}
                  className="flex min-w-[85%] snap-start flex-col rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 sm:min-w-[55%] md:min-w-0"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className="flex gap-0.5"
                      aria-label={`Rated ${review.rating} out of 5`}
                    >
                      {Array.from({ length: review.rating }).map((_, index) => (
                        <Star
                          key={index}
                          className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <Quote
                      className="h-5 w-5 text-blue-100"
                      aria-hidden="true"
                    />
                  </div>

                  <blockquote className="mt-3 flex-1 text-sm leading-6 text-slate-600">
                    “{review.quote}”
                  </blockquote>

                  <figcaption className="mt-4 flex items-center gap-2.5 border-t border-slate-200/70 pt-3">
                    <Avatar
                      firstName={review.firstName}
                      lastName={review.lastName}
                      size="sm"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {review.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {review.role}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
            <div className="flex flex-col items-start gap-6 rounded-2xl bg-gradient-to-r from-brand to-brand-dark px-6 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-9">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Your next appointment is a few clicks away
                </h2>
                <p className="mt-2 max-w-lg text-xs leading-5 text-blue-50 sm:text-sm">
                  Join CareBridge and take the stress out of finding and booking
                  the right doctor.
                </p>
              </div>

              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <Link
                  to={accessToken ? primaryTarget : '/register'}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-brand transition hover:bg-blue-50"
                >
                  {accessToken ? 'Open dashboard' : 'Create your account'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to={accessToken ? '/doctors' : '/login'}
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-white/40 px-4 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  {accessToken ? 'Find a doctor' : 'Login'}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer
        id="contact"
        className="scroll-mt-24 border-t border-slate-200 bg-white"
      >
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="sm:col-span-2">
            <Brand />
            <p className="mt-3 max-w-sm text-sm leading-6 text-slate-500">
              CareBridge connects patients with verified doctors and makes
              appointment management simple, secure, and stress-free.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-900">
              Patients
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>
                <Link to="/doctors" className="hover:text-brand">
                  Find a doctor
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-brand">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-brand">
                  Create account
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-900">
              Contact
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li>
                <a
                  href="mailto:support@carebridge.health"
                  className="hover:text-brand"
                >
                  support@carebridge.health
                </a>
              </li>
              <li>Mon–Fri, 8:00–18:00</li>
              <li>Secure messaging</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>© {new Date().getFullYear()} CareBridge. All rights reserved.</p>
            <p>Your health, our priority.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
