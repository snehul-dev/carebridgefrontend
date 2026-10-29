import { LoaderCircle } from 'lucide-react'

function AuthButton({ children, loading, loadingLabel = 'Please wait...', ...props }) {
  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 disabled:cursor-not-allowed disabled:bg-blue-400 disabled:shadow-none"
    >
      {loading ? (
        <>
          <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
          {loadingLabel}
        </>
      ) : (
        children
      )}
    </button>
  )
}

export default AuthButton
