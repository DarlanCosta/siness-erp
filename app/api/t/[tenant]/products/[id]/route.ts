import { requirePermission } from '@/lib/auth-helpers'
import { prisma } from '@/lib/prisma'
import { errorResponse, handleApiError, successResponse } from '@/lib/responses'
import { getTenantFromRequest } from '@/lib/tenant-from-request'
import { productUpdateSchema } from '@/lib/validators'
import { NextRequest } from 'next/server'

// GET /api/t/[tenant]/products/[id] - Get product details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenant = await getTenantFromRequest()
    await requirePermission(tenant.id, 'read')

    const product = await prisma.product.findFirst({
      where: {
        id: params.id,
        tenantId: tenant.id,
      },
    })

    if (!product) {
      return errorResponse('Product not found', 404)
    }

    return successResponse(product)
  } catch (error) {
    return handleApiError(error)
  }
}

// PATCH /api/t/[tenant]/products/[id] - Update product
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenant = await getTenantFromRequest()
    await requirePermission(tenant.id, 'write')

    const product = await prisma.product.findFirst({
      where: {
        id: params.id,
        tenantId: tenant.id,
      },
    })

    if (!product) {
      return errorResponse('Product not found', 404)
    }

    const body = await request.json()
    const validated = productUpdateSchema.parse(body)

    const updated = await prisma.product.update({
      where: { id: params.id },
      data: {
        ...(validated.name && { name: validated.name }),
        ...(validated.sku && { sku: validated.sku }),
        ...(validated.description !== undefined && {
          description: validated.description || null,
        }),
        ...(validated.price && { price: validated.price }),
        ...(validated.currency && { currency: validated.currency }),
        ...(validated.isActive !== undefined && {
          isActive: validated.isActive,
        }),
      },
    })

    return successResponse(updated)
  } catch (error) {
    return handleApiError(error)
  }
}

// DELETE /api/t/[tenant]/products/[id] - Delete product
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenant = await getTenantFromRequest()
    await requirePermission(tenant.id, 'delete')

    const product = await prisma.product.findFirst({
      where: {
        id: params.id,
        tenantId: tenant.id,
      },
    })

    if (!product) {
      return errorResponse('Product not found', 404)
    }

    await prisma.product.delete({
      where: { id: params.id },
    })

    return successResponse({ message: 'Product deleted successfully' })
  } catch (error) {
    return handleApiError(error)
  }
}
