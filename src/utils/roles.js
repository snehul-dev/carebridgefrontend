import { ROLES } from '../constants/auth'

export const ROLE_LABELS = {
  [ROLES.PATIENT]: 'Patient',
  [ROLES.DOCTOR]: 'Doctor',
  [ROLES.LAB]: 'Laboratory',
  [ROLES.ADMIN]: 'Admin',
}

export function getRoleHome(role) {
  switch (role) {
    case ROLES.PATIENT:
      return '/patient/dashboard'
    case ROLES.DOCTOR:
      return '/doctor/dashboard'
    case ROLES.LAB:
      return '/lab/dashboard'
    case ROLES.ADMIN:
      return '/admin/dashboard'
    default:
      return '/'
  }
}
