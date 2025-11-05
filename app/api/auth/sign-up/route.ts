import bcrypt from 'bcrypt'
import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleApiError, successResponse } from '@/lib/responses'
import { signUpSchema } from '@/lib/validators'
import {
  createTenantWithOwner,
  generateSlugFromName,
} from '@/lib/tenancy'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = signUpSchema.parse(body)

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validated.email },
    })

    if (existingUser) {
      return handleApiError(new Error('User already exists'))
    }

    // Generate slug from tenant name
    let slug = generateSlugFromName(validated.tenantName)

    // Ensure slug is unique
    const existingTenant = await prisma.tenant.findUnique({
      where: { slug },
    })

    if (existingTenant) {
      slug = `${slug}-${Math.random().toString(36).substring(2, 7)}`
    }

    // Hash password
    const passwordHash = await bcrypt.hash(validated.password, 12)

    // Create user and tenant in transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create user
      const user = await tx.user.create({
        data: {
          name: validated.name,
          email: validated.email,
          passwordHash,
        },
      })

      // Create tenant
      const tenant = await tx.tenant.create({
        data: {
          name: validated.tenantName,
          slug,
        },
      })

      // Create membership
      await tx.tenantMembership.create({
        data: {
          userId: user.id,
          tenantId: tenant.id,
          role: 'ADMIN',
        },
      })

      return { user, tenant }
    })

    return successResponse(
      {
        user: {
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
        },
        tenant: {
          id: result.tenant.id,
          name: result.tenant.name,
          slug: result.tenant.slug,
        },
      },
      201
    )
  } catch (error) {
    return handleApiError(error)
  }
}
