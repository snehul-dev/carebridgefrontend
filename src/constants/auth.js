import { ShieldCheck, Stethoscope, TestTube, User } from 'lucide-react'

export const ROLES = {
  PATIENT: 'Patient',
  DOCTOR: 'Doctor',
  LAB: 'Lab',
  ADMIN: 'Admin',
}

export const ACCOUNT_TYPES = [
  {
    value: ROLES.PATIENT,
    label: 'Patient',
    description: 'Book and manage appointments',
    icon: User,
  },
  {
    value: ROLES.DOCTOR,
    label: 'Doctor',
    description: 'Offer consultations',
    icon: Stethoscope,
  },
  {
    value: ROLES.LAB,
    label: 'Laboratory',
    description: 'Provide lab services',
    icon: TestTube,
  },
]

export const LOGIN_ACCOUNT_TYPES = [
  ...ACCOUNT_TYPES,
  {
    value: ROLES.ADMIN,
    label: 'Admin',
    description: 'Manage the platform',
    icon: ShieldCheck,
  },
]

export const COUNTRY_CODES = [
  { code: '+1', label: 'US +1' },
  { code: '+44', label: 'UK +44' },
  { code: '+61', label: 'AU +61' },
  { code: '+91', label: 'IN +91' },
  { code: '+92', label: 'PK +92' },
  { code: '+977', label: 'NP +977' },
  { code: '+880', label: 'BD +880' },
  { code: '+971', label: 'AE +971' },
  { code: '+65', label: 'SG +65' },
]

export const GENDER_OPTIONS = [
  { value: '', label: 'Prefer not to say' },
  { value: 'Male', label: 'Male' },
  { value: 'Female', label: 'Female' },
  { value: 'Other', label: 'Other' },
]

export const SPECIALIZATIONS = [
  { id: '10000000-0000-0000-0000-000000000001', name: 'General Medicine' },
  { id: '10000000-0000-0000-0000-000000000002', name: 'Neurology' },
  { id: '10000000-0000-0000-0000-000000000003', name: 'Psychiatry' },
  {
    id: '10000000-0000-0000-0000-000000000004',
    name: 'Obstetrics & Gynecology',
  },
  { id: '10000000-0000-0000-0000-000000000005', name: 'Ophthalmology' },
  {
    id: '10000000-0000-0000-0000-000000000006',
    name: 'ENT (Otorhinolaryngology)',
  },
  { id: '10000000-0000-0000-0000-000000000007', name: 'Pulmonology' },
  { id: '10000000-0000-0000-0000-000000000008', name: 'Gastroenterology' },
  { id: '10000000-0000-0000-0000-000000000009', name: 'Nephrology' },
  { id: '10000000-0000-0000-0000-000000000010', name: 'Urology' },
  { id: '10000000-0000-0000-0000-000000000011', name: 'Endocrinology' },
  { id: '10000000-0000-0000-0000-000000000012', name: 'General Surgery' },
  { id: '10000000-0000-0000-0000-000000000013', name: 'Dentistry' },
]
