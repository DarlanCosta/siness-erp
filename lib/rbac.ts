import { Role } from '@prisma/client'
import { prisma } from './prisma'

export type Permission = 'read' | 'write' | 'delete'

export const rolePermissions: Record<Role, Permission[]> = {
  ADMIN: ['read', 'write', 'delete'],
  USER: ['read'],
}

export function hasPermission(role: Role, permission: Permission): boolean {
  return rolePermissions[role].includes(permission)
}

export async function getUserRole(
  userId: string,
  tenantId: string
): Promise<Role | null> {
  const membership = await prisma.tenantMembership.findUnique({
    where: {
      userId_tenantId: {
        userId,
        tenantId,
      },
    },
    select: {
      role: true,
    },
  })

  return membership?.role ?? null
}

export async function checkPermission(
  userId: string,
  tenantId: string,
  permission: Permission
): Promise<boolean> {
  const role = await getUserRole(userId, tenantId)
  if (!role) return false
  return hasPermission(role, permission)
}

export async function requirePermission(
  userId: string,
  tenantId: string,
  permission: Permission
): Promise<void> {
  const hasAccess = await checkPermission(userId, tenantId, permission)
  if (!hasAccess) {
    throw new Error('Forbidden: insufficient permissions')
  }
}
