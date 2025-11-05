import { getServerSession } from 'next-auth'
import { authOptions } from './auth'
import { ApiError } from './responses'
import { getUserRole } from './rbac'

export async function requireAuth() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    throw new ApiError(401, 'Unauthorized')
  }

  return session
}

export async function requireTenantAccess(tenantId: string) {
  const session = await requireAuth()
  const role = await getUserRole(session.user.id, tenantId)

  if (!role) {
    throw new ApiError(403, 'Forbidden: no access to this tenant')
  }

  return { session, role }
}

export async function requirePermission(
  tenantId: string,
  permission: 'read' | 'write' | 'delete'
) {
  const { session, role } = await requireTenantAccess(tenantId)

  const rolePermissions = {
    ADMIN: ['read', 'write', 'delete'],
    USER: ['read'],
  }

  if (!rolePermissions[role].includes(permission)) {
    throw new ApiError(
      403,
      `Forbidden: ${role} role does not have ${permission} permission`
    )
  }

  return { session, role }
}
