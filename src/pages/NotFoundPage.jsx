import { Link } from 'react-router-dom'
import { Compass, Home } from 'lucide-react'
import Brand from '../components/layout/Brand'

function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#eef7ff] px-4 text-center">
      <Brand className="mb-8" />
      <div className="grid h-16 w-16 place-items-center rounded-2xl bg-blue-600 text-white">
        <Compass className="h-8 w-8" />
      </div>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
        404 error
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        The page you are looking for may have moved or no longer exists.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-bold text-white transition hover:bg-blue-700"
      >
        <Home className="h-4 w-4" />
        Back to home
      </Link>
    </div>
  )
}

export default NotFoundPage
