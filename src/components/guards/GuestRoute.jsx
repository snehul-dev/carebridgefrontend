import { Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectAuth } from '../../store/authSlice'
import { getRoleHome } from '../../utils/roles'

function GuestRoute() {
  const { accessToken, user } = useSelector(selectAuth)

  if (accessToken) {
    return <Navigate to={getRoleHome(user?.role)} replace />
  }

  return <Outlet />
}

export default GuestRoute
