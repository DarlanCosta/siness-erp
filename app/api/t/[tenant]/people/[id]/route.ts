import { requirePermission } from '@/lib/auth-helpers'
import { prisma } from '@/lib/prisma'
import {
  ApiError,
  errorResponse,
  handleApiError,
  successResponse,
} from '@/lib/responses'
import { getTenantFromRequest } from '@/lib/tenant-from-request'
import { personUpdateSchema } from '@/lib/validators'
import { NextRequest } from 'next/server'

// GET /api/t/[tenant]/people/[id] - Get person details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenant = await getTenantFromRequest()
    await requirePermission(tenant.id, 'read')

    const person = await prisma.person.findFirst({
      where: {
        id: params.id,
        tenantId: tenant.id,
      },
    })

    if (!person) {
      return errorResponse('Person not found', 404)
    }

    return successResponse(person)
  } catch (error) {
    return handleApiError(error)
  }
}

// PATCH /api/t/[tenant]/people/[id] - Update person
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenant = await getTenantFromRequest()
    await requirePermission(tenant.id, 'write')

    const person = await prisma.person.findFirst({
      where: {
        id: params.id,
        tenantId: tenant.id,
      },
    })

    if (!person) {
      return errorResponse('Person not found', 404)
    }

    const body = await request.json()
    const validated = personUpdateSchema.parse(body)

    // Prepare update data
    const updateData: any = {
      email: validated.email || null,
      phone: validated.phone || null,
      addressLine1: validated.addressLine1 || null,
      addressLine2: validated.addressLine2 || null,
      city: validated.city || null,
      state: validated.state || null,
      postalCode: validated.postalCode || null,
      country: validated.country || 'BR',
    }

    if (validated.type === 'INDIVIDUAL') {
      updateData.fullName = validated.fullName
      updateData.cpf = validated.cpf
      updateData.companyName = null
      updateData.cnpj = null
    } else if (validated.type === 'COMPANY') {
      updateData.companyName = validated.companyName
      updateData.cnpj = validated.cnpj
      updateData.fullName = null
      updateData.cpf = null
    }

    const updated = await prisma.person.update({
      where: { id: params.id },
      data: updateData,
    })

    return successResponse(updated)
  } catch (error) {
    return handleApiError(error)
  }
}

// DELETE /api/t/[tenant]/people/[id] - Delete person
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenant = await getTenantFromRequest()
    await requirePermission(tenant.id, 'delete')

    const person = await prisma.person.findFirst({
      where: {
        id: params.id,
        tenantId: tenant.id,
      },
    })

    if (!person) {
      return errorResponse('Person not found', 404)
    }

    await prisma.person.delete({
      where: { id: params.id },
    })

    return successResponse({ message: 'Person deleted successfully' })
  } catch (error) {
    return handleApiError(error)
  }
}
