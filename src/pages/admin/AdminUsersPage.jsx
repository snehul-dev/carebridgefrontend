import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Ban,
  CheckCircle2,
  Mail,
  Phone,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import InlineAlert from '../../components/ui/InlineAlert'
import LoadingState from '../../components/ui/LoadingState'
import PageHeader from '../../components/ui/PageHeader'
import Pagination from '../../components/ui/Pagination'
import { usePagination } from '../../hooks/usePagination'
import {
  activateUser,
  clearAdminActionError,
  deactivateUser,
  fetchAdminUsers,
  selectAdmin,
} from '../../store/adminSlice'
import { ROLE_LABELS } from '../../utils/roles'
import { cn } from '../../utils/cn'

const TH_CLASS =
  'px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-slate-500'

const ROLE_TONES = {
  Admin: 'violet',
  Doctor: 'blue',
  Lab: 'sky',
  Patient: 'emerald',
}

function AdminUsersPage() {
  const dispatch = useDispatch()
  const admin = useSelector(selectAdmin)

  const [query, setQuery] = useState('')

  useEffect(() => {
    if (admin.usersStatus === 'idle') {
      dispatch(fetchAdminUsers())
    }
  }, [dispatch, admin.usersStatus])

  useEffect(() => {
    return () => {
      dispatch(clearAdminActionError())
    }
  }, [dispatch])

  const users = admin.users ?? []
  const loading =
    admin.usersStatus === 'loading' || admin.usersStatus === 'idle'

  const filtered = query.trim()
    ? users.filter((user) => {
        const haystack = [
          user.firstName,
          user.lastName,
          user.email,
          user.phoneNumber,
          user.role,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        return haystack.includes(query.trim().toLowerCase())
      })
    : users

  const {
    page,
    setPage,
    totalPages,
    pagedItems,
    rangeStart,
    rangeEnd,
  } = usePagination(filtered, { resetKey: query })

  const handleToggle = async (user) => {
    try {
      const thunk = user.isActive ? deactivateUser : activateUser
      await dispatch(thunk(user.id)).unwrap()
    } catch {
      // surfaced via admin.actionError
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Users"
        description="View all registered users and activate or deactivate their accounts."
        actions={
          <Badge tone="blue">{users.length} total</Badge>
        }
      />

      <InlineAlert
        variant="error"
        message={admin.actionError || admin.usersError || ''}
      />

      <div className="flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white px-3 py-2 shadow-sm sm:max-w-md">
        <Search className="h-4 w-4 shrink-0 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name, email, phone or role..."
          className="h-9 w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
        />
      </div>

      {loading ? (
        <LoadingState label="Loading users..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title={query ? 'No matching users' : 'No users yet'}
          description={
            query
              ? 'Try a different name, email or role.'
              : 'Registered users will appear here.'
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[940px] text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80">
                  <th className={cn(TH_CLASS, 'w-16')}>
                    Profile
                  </th>
                  <th className={TH_CLASS}>First name</th>
                  <th className={TH_CLASS}>Last name</th>
                  <th className={TH_CLASS}>Email</th>
                  <th className={TH_CLASS}>Phone number</th>
                  <th className={TH_CLASS}>Role</th>
                  <th className={cn(TH_CLASS, 'text-right')}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {pagedItems.map((user) => {
                  const acting = admin.pendingActionId === user.id

                  return (
                    <tr
                      key={user.id}
                      className="border-b border-slate-100 transition last:border-b-0 hover:bg-slate-50/60"
                    >
                      <td className="px-4 py-3">
                        <Avatar
                          firstName={user.firstName}
                          lastName={user.lastName}
                          src={user.profileImageUrl || undefined}
                          size="sm"
                        />
                      </td>
                      <td className="px-4 py-3 text-sm font-bold text-slate-900">
                        {user.firstName || '—'}
                      </td>
                      <td className="px-4 py-3 text-sm font-bold text-slate-900">
                        {user.lastName || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <p className="flex items-center gap-1 text-sm text-slate-600">
                          <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="break-all">
                            {user.email || '—'}
                          </span>
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="flex items-center gap-1 text-sm text-slate-600">
                          <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          {user.phoneNumber || '—'}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge
                            tone={ROLE_TONES[user.role] ?? 'neutral'}
                          >
                            {ROLE_LABELS[user.role] ??
                              user.role ??
                              '—'}
                          </Badge>
                          <Badge
                            tone={
                              user.isActive ? 'emerald' : 'rose'
                            }
                          >
                            {user.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          {user.isActive ? (
                            <Button
                              variant="danger"
                              size="sm"
                              loading={acting}
                              disabled={acting}
                              onClick={() => handleToggle(user)}
                            >
                              {!acting && (
                                <Ban className="h-3.5 w-3.5" />
                              )}
                              Deactivate
                            </Button>
                          ) : (
                            <Button
                              variant="success"
                              size="sm"
                              loading={acting}
                              disabled={acting}
                              onClick={() => handleToggle(user)}
                            >
                              {!acting && (
                                <UserCheck className="h-3.5 w-3.5" />
                              )}
                              Activate
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      {!loading && filtered.length > 0 && (
        <p className="mt-3 text-center text-xs font-semibold text-slate-500">
          {rangeStart}–{rangeEnd} of {filtered.length} user
          {filtered.length === 1 ? '' : 's'}
        </p>
      )}

      <p className="flex items-center gap-2 text-xs font-medium text-slate-400">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        Deactivated users cannot sign in until reactivated.{' '}
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Changes take effect on next sign-in.
      </p>
    </div>
  )
}

export default AdminUsersPage
