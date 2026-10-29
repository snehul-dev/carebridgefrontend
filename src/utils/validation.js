import { ROLES } from '../constants/auth'

export const EMAIL_PATTERN =
  /^[a-zA-Z0-9]+([._%+-][a-zA-Z0-9]+)*@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+$/
export const GUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const SERVER_FIELD_MAP = {
  FirstName: 'fullName',
  LastName: 'fullName',
  LabName: 'labName',
  Email: 'email',
  Password: 'password',
  PhoneNumber: 'phone',
  Gender: 'gender',
  DateOfBirth: 'dateOfBirth',
  SpecializationId: 'specializationId',
  LicenseNumber: 'licenseNumber',
  Qualification: 'qualification',
  ExperienceYears: 'experienceYears',
  ConsultationFee: 'consultationFee',
  HospitalOrClinicName: 'hospitalOrClinicName',
  Address: 'address',
  AddressLine: 'addressLine',
  City: 'city',
  District: 'district',
  State: 'state',
  Bio: 'bio',
  Description: 'description',
}

function validatePassword(password, minimumLength, errors) {
  if (!password) {
    errors.password = 'Password is required.'
    return
  }

  if (password.length < minimumLength) {
    errors.password = `Password must be at least ${minimumLength} characters.`
    return
  }

  if (password.length > 15) {
    errors.password = 'Password cannot exceed 15 characters.'
    return
  }

  if (!/[A-Za-z]/.test(password)) {
    errors.password = 'Password must contain at least one letter.'
    return
  }

  if (!/\d/.test(password)) {
    errors.password = 'Password must contain at least one digit.'
    return
  }

  if (!/[^A-Za-z\d]/.test(password)) {
    errors.password = 'Password must contain at least one special character.'
  }
}

export function splitFullName(fullName) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)

  if (parts.length === 0) {
    return { firstName: '', lastName: '' }
  }

  if (parts.length === 1) {
    return { firstName: parts[0], lastName: '' }
  }

  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  }
}

export function validateLogin(values) {
  const errors = {}

  if (!values.email.trim()) {
    errors.email = 'Email address is required.'
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }

  if (!values.password) {
    errors.password = 'Password is required.'
  }

  if (!values.role) {
    errors.role = 'Select an account type.'
  }

  return errors
}

export function validateRegistration(values, accountType) {
  const errors = {}

  if (accountType === ROLES.LAB) {
    const labName = values.labName.trim()

    if (!labName) {
      errors.labName = 'Laboratory name is required.'
    } else if (labName.length < 2) {
      errors.labName = 'Laboratory name must be at least 2 characters.'
    } else if (labName.length > 100) {
      errors.labName = 'Laboratory name cannot exceed 100 characters.'
    }
  } else {
    const { firstName, lastName } = splitFullName(values.fullName)

    if (firstName.length < 2 || lastName.length < 2) {
      errors.fullName =
        'Enter your first and last name (at least 2 characters each).'
    } else if (firstName.length > 100 || lastName.length > 100) {
      errors.fullName = 'Each name cannot exceed 100 characters.'
    }
  }

  const email = values.email.trim()

  if (!email) {
    errors.email = 'Email address is required.'
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.'
  } else if (email.length > 255) {
    errors.email = 'Email cannot exceed 255 characters.'
  }

  const phoneDigits = `${values.countryCode}${values.phone}`.replace(/\D/g, '')

  if (!values.phone.trim()) {
    errors.phone = 'Phone number is required.'
  } else if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    errors.phone =
      'Enter a valid phone number (10-15 digits including country code).'
  }

  const minimumPasswordLength = accountType === ROLES.PATIENT ? 6 : 8
  validatePassword(values.password, minimumPasswordLength, errors)

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Confirm your password.'
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  if (!values.terms) {
    errors.terms = 'Accept the Terms and Privacy Policy to continue.'
  }

  if (accountType !== ROLES.LAB && values.dateOfBirth) {
    const dateOfBirth = new Date(`${values.dateOfBirth}T00:00:00`)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (Number.isNaN(dateOfBirth.getTime()) || dateOfBirth > today) {
      errors.dateOfBirth = 'Date of birth cannot be in the future.'
    }
  }

  if (accountType === ROLES.DOCTOR) {
    if (!values.specializationId.trim()) {
      errors.specializationId = 'Select a specialization.'
    } else if (!GUID_PATTERN.test(values.specializationId.trim())) {
      errors.specializationId = 'Enter a valid specialization.'
    }

    if (!values.licenseNumber.trim()) {
      errors.licenseNumber = 'Medical license number is required.'
    } else if (values.licenseNumber.trim().length > 100) {
      errors.licenseNumber = 'License number cannot exceed 100 characters.'
    }

    if (!values.qualification.trim()) {
      errors.qualification = 'Doctor qualification is required.'
    } else if (values.qualification.trim().length > 200) {
      errors.qualification = 'Qualification cannot exceed 200 characters.'
    }

    const experienceYears = Number(values.experienceYears)
    if (
      values.experienceYears === '' ||
      Number.isNaN(experienceYears) ||
      experienceYears < 0
    ) {
      errors.experienceYears = 'Years of experience cannot be negative.'
    }

    const consultationFee = Number(values.consultationFee)
    if (
      values.consultationFee === '' ||
      Number.isNaN(consultationFee) ||
      consultationFee < 0
    ) {
      errors.consultationFee = 'Consultation fee cannot be negative.'
    }

    if (!values.city.trim()) {
      errors.city = 'City is required.'
    }
    if (!values.district.trim()) {
      errors.district = 'District is required.'
    }
    if (values.bio.trim().length > 1000) {
      errors.bio = 'Doctor bio cannot exceed 1000 characters.'
    }
  }

  if (accountType === ROLES.LAB) {
    if (!values.licenseNumber.trim()) {
      errors.licenseNumber = 'License number is required.'
    } else if (values.licenseNumber.trim().length > 100) {
      errors.licenseNumber = 'License number cannot exceed 100 characters.'
    }

    if (!values.addressLine.trim()) {
      errors.addressLine = 'Address is required.'
    }
    if (!values.city.trim()) {
      errors.city = 'City is required.'
    }
    if (!values.district.trim()) {
      errors.district = 'District is required.'
    }
    if (!values.state.trim()) {
      errors.state = 'State is required.'
    }
    if (values.description.trim().length > 1000) {
      errors.description = 'Description cannot exceed 1000 characters.'
    }
    if (values.bio.trim().length > 1000) {
      errors.bio = 'Bio cannot exceed 1000 characters.'
    }
  }

  return errors
}

export function mapServerErrors(errors = []) {
  const fields = {}
  const general = []

  errors.forEach((entry) => {
    const separatorIndex = entry.indexOf(':')

    if (separatorIndex === -1) {
      general.push(entry)
      return
    }

    const fieldName = entry.slice(0, separatorIndex).trim()
    const message = entry.slice(separatorIndex + 1).trim()
    const field = SERVER_FIELD_MAP[fieldName]

    if (!field) {
      general.push(entry)
      return
    }

    fields[field] = fields[field] ? `${fields[field]} ${message}` : message
  })

  return { fields, general }
}
