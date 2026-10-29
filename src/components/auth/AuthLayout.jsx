import {
  CalendarCheck,
  HeartPulse,
  ShieldCheck,
  Users,
  Video,
} from 'lucide-react'

import AuthImage from '../../assets/AuthImage.png'

const FEATURES = [
  {
    icon: Users,
    title: 'Trusted Doctors',
    description: 'Find verified specialists across specialities.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure & Private',
    description: 'Your health information stays protected.',
  },
  {
    icon: CalendarCheck,
    title: 'Easy Appointments',
    description: 'Pick an available slot and book in seconds.',
  },
  {
    icon: Video,
    title: 'Online Consultations',
    description: 'Get expert advice from the comfort of home.',
  },
]

function AuthLayout({ children, wide = false }) {
  return (
    <div className="min-h-screen bg-[#edf7ff] p-3 sm:p-5 lg:p-7">
      <div className="mx-auto grid min-h-[calc(100vh-3.5rem)] max-w-7xl gap-4 lg:grid-cols-[1.03fr_0.97fr]">

        {/* Left: Login / Registration */}
        <section className="flex flex-col rounded-3xl bg-white px-5 py-7 shadow-sm sm:px-8 lg:px-10 xl:px-12">
          <header className="flex items-center gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-blue-600 text-white">
              <HeartPulse size={29} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                Care<span className="text-blue-600">Bridge</span>
              </h1>
              <p className="text-sm text-slate-500">
                Healthcare Appointments
              </p>
            </div>
          </header>

          <main className="flex flex-1 items-center justify-center py-7">
            <div className={`w-full ${wide ? 'max-w-xl' : 'max-w-md'}`}>
              {children}
            </div>
          </main>

          <footer className="pt-3 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} CareBridge. All rights reserved.
          </footer>
        </section>

        {/* Right: Promotional panel */}
        <aside className="relative hidden overflow-hidden rounded-3xl bg-gradient-to-br from-[#e5f3ff] via-[#d9edff] to-[#eff8ff] p-5 lg:flex lg:flex-col xl:p-7">

          {/* Background decoration */}
          <div className="pointer-events-none absolute -right-20 top-16 h-64 w-64 rounded-full bg-blue-300/20 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-sky-300/30 blur-3xl" />

          {/* Header and illustration */}
          <div className="relative z-10 flex flex-col items-start">
            <span className="inline-flex items-center rounded-full border border-blue-200 bg-white/80 px-4 py-2.5 text-xs font-bold tracking-wide text-blue-700 shadow-sm">
              YOUR HEALTH, OUR PRIORITY
            </span>

            {/* Image contains its own heading and description */}
            <div className="mt-3 flex w-full justify-center">
              <img
                src={AuthImage}
                alt="CareBridge healthcare illustration"
                className="h-[390px] w-full max-w-[430px] object-contain xl:h-[420px]"
              />
            </div>
          </div>

          {/* Centered feature list */}
          <div className="relative z-10 mx-auto mt-3 grid w-full max-w-md gap-3 xl:gap-4">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="flex items-center gap-3"
              >
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-blue-600 shadow-sm ring-1 ring-blue-100">
                  <Icon size={22} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900">
                    {title}
                  </h3>

                  <p className="mt-0.5 text-xs leading-5 text-slate-600">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  )
}

export default AuthLayout