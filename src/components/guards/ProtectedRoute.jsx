import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectAuth } from '../../store/authSlice'
import { getRoleHome } from '../../utils/roles'

function ProtectedRoute({ allowedRoles }) {
  const location = useLocation()
  const { accessToken, user } = useSelector(selectAuth)

  if (!accessToken) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to={getRoleHome(user?.role)} replace />
  }

  return <Outlet />
}

export default ProtectedRoute
