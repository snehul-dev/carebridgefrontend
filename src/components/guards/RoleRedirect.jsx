import { Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectAuth } from '../../store/authSlice'
import { getRoleHome } from '../../utils/roles'

function RoleRedirect() {
  const { user } = useSelector(selectAuth)
  return <Navigate to={getRoleHome(user?.role)} replace />
}

export default RoleRedirect
