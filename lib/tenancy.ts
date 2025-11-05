import { prisma } from './prisma'

export async function getTenantBySlug(slug: string) {
  return prisma.tenant.findUnique({
    where: { slug },
  })
}

export async function getTenantById(id: string) {
  return prisma.tenant.findUnique({
    where: { id },
  })
}

export async function getUserTenants(userId: string) {
  const memberships = await prisma.tenantMembership.findMany({
    where: { userId },
    include: {
      tenant: true,
    },
  })

  return memberships.map((m) => ({
    ...m.tenant,
    role: m.role,
  }))
}

export async function userHasAccessToTenant(
  userId: string,
  tenantId: string
): Promise<boolean> {
  const membership = await prisma.tenantMembership.findUnique({
    where: {
      userId_tenantId: {
        userId,
        tenantId,
      },
    },
  })

  return membership !== null
}

export function generateSlugFromName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric with hyphens
    .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
}

export async function createTenantWithOwner(
  name: string,
  slug: string,
  ownerId: string
) {
  return prisma.$transaction(async (tx) => {
    // Create tenant
    const tenant = await tx.tenant.create({
      data: {
        name,
        slug,
      },
    })

    // Create membership for owner
    await tx.tenantMembership.create({
      data: {
        userId: ownerId,
        tenantId: tenant.id,
        role: 'ADMIN',
      },
    })

    return tenant
  })
}
