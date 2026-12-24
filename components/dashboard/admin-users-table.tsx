"use client"

import { useCallback, useEffect, useState } from "react"
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Search,
  ShieldCheck,
  ShieldOff,
  UserRoundCog,
  X,
} from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { apiFetch } from "@/lib/api/client"
import { cn } from "@/lib/utils"
import type {
  AdminUser,
  AdminUserResponse,
  AdminUsersResponse,
} from "@/types/admin-users"
import type { AccountStatus, UserRole } from "@/types/auth"

const roles: { value: UserRole; label: string }[] = [
  { value: "buyer", label: "Buyer" },
  { value: "seller", label: "Seller" },
  { value: "admin", label: "Admin" },
]
const statuses: { value: AccountStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "blocked", label: "Blocked" },
  { value: "deleted", label: "Deleted" },
]
const roleFilterOptions = [
  { value: "all", label: "All roles" },
  { value: "buyer", label: "Buyer" },
  { value: "seller", label: "Seller" },
  { value: "admin", label: "Admin" },
]
const statusFilterOptions = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "blocked", label: "Blocked" },
  { value: "deleted", label: "Deleted" },
]

function formatDate(value: string | null) {
  if (!value) return "—"

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value))
}

function labelFor(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function accountStatusClass(status: AccountStatus) {
  if (status === "active")
    return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
  if (status === "blocked") return "bg-destructive/10 text-destructive"
  return "bg-secondary text-muted-foreground"
}

export function AdminUsersTable() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [activeAdminCount, setActiveAdminCount] = useState(0)
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [loading, setLoading] = useState(true)
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)
  const [roleUser, setRoleUser] = useState<AdminUser | null>(null)
  const [nextRole, setNextRole] = useState<UserRole>("buyer")
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [statusTarget, setStatusTarget] = useState<{
    user: AdminUser
    accountStatus: "active" | "blocked"
  } | null>(null)

  const loadUsers = useCallback(async () => {
    const query = new URLSearchParams({ page: String(page) })
    if (search.trim()) query.set("search", search.trim())
    if (roleFilter) query.set("role", roleFilter)
    if (statusFilter) query.set("status", statusFilter)

    try {
      const response = await apiFetch<{
        success: true
        data: AdminUsersResponse
      }>(`/api/admin/users?${query.toString()}`)
      setUsers(response.data.users)
      setTotal(response.data.total)
      setPageSize(response.data.pageSize)
      setActiveAdminCount(response.data.activeAdminCount)
    } catch (error) {
      toast.add({
        type: "error",
        title: "Unable to load users",
        description:
          error instanceof Error ? error.message : "Please try again.",
      })
    } finally {
      setLoading(false)
    }
  }, [page, roleFilter, search, statusFilter])

  useEffect(() => {
    // Fetching data is the external synchronization this effect is for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadUsers()
  }, [loadUsers])

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  async function viewDetails(userId: string) {
    setDetailsLoading(true)
    setSelectedUser(null)

    try {
      const response = await apiFetch<{
        success: true
        data: AdminUserResponse
      }>(`/api/admin/users/${userId}`)
      setSelectedUser(response.data.user)
    } catch (error) {
      toast.add({
        type: "error",
        title: "Unable to load user details",
        description:
          error instanceof Error ? error.message : "Please try again.",
      })
    } finally {
      setDetailsLoading(false)
    }
  }

  async function changeRole() {
    if (!roleUser || roleUser.role === nextRole) {
      setRoleUser(null)
      return
    }

    setPendingId(roleUser.id)
    try {
      await apiFetch(`/api/admin/users/${roleUser.id}/role`, {
        method: "PATCH",
        body: { role: nextRole },
      })
      toast.add({
        type: "success",
        title: "Role updated",
        description: `${roleUser.name} is now a ${labelFor(nextRole)}.`,
      })
      setRoleUser(null)
      await loadUsers()
    } catch (error) {
      toast.add({
        type: "error",
        title: "Unable to change role",
        description:
          error instanceof Error ? error.message : "Please try again.",
      })
    } finally {
      setPendingId(null)
    }
  }

  async function changeStatus() {
    if (!statusTarget) return

    const { user, accountStatus } = statusTarget
    const action = accountStatus === "blocked" ? "block" : "unblock"

    setPendingId(user.id)
    try {
      await apiFetch(`/api/admin/users/${user.id}/status`, {
        method: "PATCH",
        body: { accountStatus },
      })
      toast.add({
        type: "success",
        title: accountStatus === "blocked" ? "User blocked" : "User unblocked",
        description:
          accountStatus === "blocked"
            ? `${user.name} can no longer perform authenticated actions.`
            : `${user.name} can sign in again.`,
      })
      setStatusTarget(null)
      await loadUsers()
    } catch (error) {
      toast.add({
        type: "error",
        title: `Unable to ${action} user`,
        description:
          error instanceof Error ? error.message : "Please try again.",
      })
    } finally {
      setPendingId(null)
    }
  }

  function openRoleDialog(user: AdminUser) {
    setRoleUser(user)
    setNextRole(user.role)
  }

  const activeAdminIsProtected = (user: AdminUser) =>
    user.role === "admin" &&
    user.accountStatus === "active" &&
    activeAdminCount <= 1

  return (
    <section aria-labelledby="admin-users-title" className="space-y-6">
      <div>
        <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-violet uppercase">
          Administration
        </p>
        <h1
          id="admin-users-title"
          className="mt-2 font-display text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl"
        >
          User management
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Review registered accounts, manage roles, and control access to the
          platform.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4 sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search users by name or email</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Search name or email"
            className="h-10 rounded-xl pl-9"
          />
        </label>
        <div className="sm:w-36">
          <span className="sr-only">Filter by role</span>
          <Select
            items={roleFilterOptions}
            value={roleFilter || "all"}
            onValueChange={(value) => {
              setRoleFilter(value === "all" ? "" : String(value ?? ""))
              setPage(1)
            }}
          >
            <SelectTrigger aria-label="Filter by role">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              {roles.map((role) => (
                <SelectItem key={role.value} value={role.value}>
                  {role.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="sm:w-40">
          <span className="sr-only">Filter by account status</span>
          <Select
            items={statusFilterOptions}
            value={statusFilter || "all"}
            onValueChange={(value) => {
              setStatusFilter(value === "all" ? "" : String(value ?? ""))
              setPage(1)
            }}
          >
            <SelectTrigger aria-label="Filter by account status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {statuses.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/80 bg-card">
        <div className="flex items-center justify-between border-b border-border/70 px-4 py-3 sm:px-5">
          <p className="text-sm font-semibold text-foreground">
            Registered users{" "}
            <span className="text-muted-foreground">({total})</span>
          </p>
          {loading ? (
            <Loader2
              className="size-4 animate-spin text-muted-foreground"
              aria-label="Loading users"
            />
          ) : null}
        </div>
        <Table className="min-w-[980px] text-left">
          <TableHeader className="bg-secondary/45 text-xs tracking-wide text-muted-foreground uppercase">
            <TableRow>
              <TableHead scope="col" className="px-5 py-3 font-semibold">
                Name
              </TableHead>
              <TableHead scope="col" className="px-5 py-3 font-semibold">
                Email
              </TableHead>
              <TableHead scope="col" className="px-5 py-3 font-semibold">
                Role
              </TableHead>
              <TableHead scope="col" className="px-5 py-3 font-semibold">
                Account status
              </TableHead>
              <TableHead scope="col" className="px-5 py-3 font-semibold">
                Registration date
              </TableHead>
              <TableHead scope="col" className="px-5 py-3 font-semibold">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-border/70">
            {users.map((user) => {
              const protectedAdmin = activeAdminIsProtected(user)
              const busy = pendingId === user.id

              return (
                <TableRow key={user.id} className="align-middle">
                  <TableCell className="px-5 py-4 font-medium text-foreground">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-violet/10 text-xs font-bold text-violet">
                        {user.name
                          .trim()
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((part) => part[0]?.toUpperCase())
                          .join("") || "U"}
                      </span>
                      <span className="max-w-48 truncate">
                        {user.name || "Unnamed user"}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="px-5 py-4 text-muted-foreground">
                    {user.email}
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-foreground">
                      {labelFor(user.role)}
                    </span>
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-semibold",
                        accountStatusClass(user.accountStatus)
                      )}
                    >
                      {labelFor(user.accountStatus)}
                    </span>
                  </TableCell>
                  <TableCell className="px-5 py-4 whitespace-nowrap text-muted-foreground">
                    {formatDate(user.createdAt)}
                  </TableCell>
                  <TableCell className="px-5 py-4">
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`View details for ${user.name}`}
                        title="View details"
                        disabled={busy}
                        onClick={() => void viewDetails(user.id)}
                      >
                        <Eye aria-hidden="true" />
                        View
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Change role for ${user.name}`}
                        title={
                          protectedAdmin
                            ? "The only active Admin cannot be demoted"
                            : "Change role"
                        }
                        disabled={busy || protectedAdmin}
                        onClick={() => openRoleDialog(user)}
                      >
                        <UserRoundCog aria-hidden="true" />
                        Role
                      </Button>
                      {user.accountStatus === "blocked" ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          aria-label={`Unblock ${user.name}`}
                          disabled={busy}
                          onClick={() =>
                            setStatusTarget({ user, accountStatus: "active" })
                          }
                        >
                          {busy ? (
                            <Loader2
                              className="animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <ShieldCheck aria-hidden="true" />
                          )}
                          Unblock
                        </Button>
                      ) : user.accountStatus === "active" ? (
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          aria-label={`Block ${user.name}`}
                          title={
                            protectedAdmin
                              ? "The only active Admin cannot be blocked"
                              : "Block account"
                          }
                          disabled={busy || protectedAdmin}
                          onClick={() =>
                            setStatusTarget({ user, accountStatus: "blocked" })
                          }
                        >
                          {busy ? (
                            <Loader2
                              className="animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <ShieldOff aria-hidden="true" />
                          )}
                          Block
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Unavailable
                        </span>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
            {!loading && users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="px-5 py-12 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2 text-muted-foreground">
                    <Search className="size-5" aria-hidden="true" />
                    <p className="font-medium text-foreground">
                      No users found
                    </p>
                    <p className="text-sm">
                      Try another name, email, role, or status.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
        <div className="flex flex-col gap-3 border-t border-border/70 px-4 py-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p>
            {total === 0
              ? "No users"
              : `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)} of ${total}`}
          </p>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1 || loading}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
            >
              <ChevronLeft aria-hidden="true" />
              Previous
            </Button>
            <span className="min-w-20 text-center">
              Page {page} of {totalPages}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((value) => value + 1)}
            >
              Next
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>

      {detailsLoading ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-background/70"
          role="status"
        >
          <Loader2
            className="size-6 animate-spin text-violet"
            aria-label="Loading user details"
          />
        </div>
      ) : null}

      {selectedUser ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-foreground/30 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedUser(null)
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-details-title"
            className="w-full max-w-lg rounded-2xl border border-border bg-background p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-violet uppercase">
                  Registered account
                </p>
                <h2
                  id="user-details-title"
                  className="mt-2 font-display text-2xl font-semibold text-foreground"
                >
                  User details
                </h2>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close user details"
                onClick={() => setSelectedUser(null)}
              >
                <X aria-hidden="true" />
              </Button>
            </div>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              <Detail
                label="Name"
                value={selectedUser.name || "Unnamed user"}
              />
              <Detail label="Email" value={selectedUser.email} />
              <Detail label="Role" value={labelFor(selectedUser.role)} />
              <Detail
                label="Account status"
                value={labelFor(selectedUser.accountStatus)}
              />
              <Detail
                label="Registration date"
                value={formatDate(selectedUser.createdAt)}
              />
              <Detail
                label="Email verified"
                value={selectedUser.emailVerified ? "Yes" : "No"}
              />
              {selectedUser.blockedAt ? (
                <Detail
                  label="Blocked on"
                  value={formatDate(selectedUser.blockedAt)}
                />
              ) : null}
              {selectedUser.blockReason ? (
                <Detail label="Block reason" value={selectedUser.blockReason} />
              ) : null}
            </dl>
          </section>
        </div>
      ) : null}

      {roleUser ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-foreground/30 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setRoleUser(null)
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="change-role-title"
            className="w-full max-w-md rounded-2xl border border-border bg-background p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-violet uppercase">
                  User management
                </p>
                <h2
                  id="change-role-title"
                  className="mt-2 font-display text-2xl font-semibold text-foreground"
                >
                  Change role
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Choose a role for {roleUser.name}.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close change role dialog"
                onClick={() => setRoleUser(null)}
              >
                <X aria-hidden="true" />
              </Button>
            </div>
            <div className="mt-5 space-y-2">
              <p className="text-sm font-medium text-foreground">Role</p>
              <Select
                items={roles}
                value={nextRole}
                onValueChange={(value) => {
                  if (value) setNextRole(value as UserRole)
                }}
              >
                <SelectTrigger aria-label="Role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role.value} value={role.value}>
                      {role.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <p className="mt-3 flex gap-2 rounded-xl bg-amber-500/10 p-3 text-xs leading-5 text-amber-800 dark:text-amber-200">
              <AlertTriangle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              Role changes immediately affect server-side access. Public sign-up
              cannot assign Admin.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setRoleUser(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={
                  nextRole === roleUser.role || pendingId === roleUser.id
                }
                onClick={() => void changeRole()}
              >
                {pendingId === roleUser.id ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : null}
                Save role
              </Button>
            </div>
          </section>
        </div>
      ) : null}

      <AlertDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open && !pendingId) setStatusTarget(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {statusTarget?.accountStatus === "blocked"
                ? "Block user"
                : "Unblock user"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {statusTarget?.accountStatus === "blocked"
                ? `Block ${statusTarget.user.name || statusTarget.user.email}? They will immediately lose access to authenticated platform features.`
                : `Unblock ${statusTarget?.user.name || statusTarget?.user.email}? They will need to sign in again to start a new session.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(pendingId)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant={
                statusTarget?.accountStatus === "blocked"
                  ? "destructive"
                  : "default"
              }
              disabled={Boolean(pendingId)}
              onClick={() => void changeStatus()}
            >
              {pendingId ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : null}
              {statusTarget?.accountStatus === "blocked"
                ? "Block user"
                : "Unblock user"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {activeAdminCount === 1 ? (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 text-violet" aria-hidden="true" />
          The only active Admin account is protected from demotion and blocking.
        </p>
      ) : null}
    </section>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-border/70 bg-card p-3">
      <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium break-words text-foreground">
        {value}
      </dd>
    </div>
  )
}
