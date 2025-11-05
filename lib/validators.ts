import { cpf, cnpj } from 'cpf-cnpj-validator'
import { z } from 'zod'

// ===== Custom Validators =====

export const cpfValidator = z
  .string()
  .refine((val) => cpf.isValid(val), {
    message: 'CPF inválido',
  })
  .transform((val) => cpf.strip(val)) // Remove formatting

export const cnpjValidator = z
  .string()
  .refine((val) => cnpj.isValid(val), {
    message: 'CNPJ inválido',
  })
  .transform((val) => cnpj.strip(val)) // Remove formatting

// ===== Person Schemas =====

const personBaseSchema = z.object({
  email: z.string().email('E-mail inválido').optional().or(z.literal('')),
  phone: z.string().optional(),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().default('BR'),
})

const individualPersonSchema = personBaseSchema.extend({
  type: z.literal('INDIVIDUAL'),
  fullName: z.string().min(3, 'Nome completo deve ter no mínimo 3 caracteres'),
  cpf: cpfValidator,
  companyName: z.undefined().or(z.literal('')),
  cnpj: z.undefined().or(z.literal('')),
})

const companyPersonSchema = personBaseSchema.extend({
  type: z.literal('COMPANY'),
  companyName: z
    .string()
    .min(3, 'Razão social deve ter no mínimo 3 caracteres'),
  cnpj: cnpjValidator,
  fullName: z.undefined().or(z.literal('')),
  cpf: z.undefined().or(z.literal('')),
})

export const personCreateSchema = z.discriminatedUnion('type', [
  individualPersonSchema,
  companyPersonSchema,
])

export const personUpdateSchema = personCreateSchema.partial().required({
  type: true,
})

export type PersonCreate = z.infer<typeof personCreateSchema>
export type PersonUpdate = z.infer<typeof personUpdateSchema>

// ===== Product Schemas =====

export const productCreateSchema = z.object({
  name: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
  sku: z
    .string()
    .min(2, 'SKU deve ter no mínimo 2 caracteres')
    .regex(/^[A-Z0-9-_]+$/i, 'SKU deve conter apenas letras, números, - ou _'),
  description: z.string().optional(),
  price: z
    .number()
    .positive('Preço deve ser positivo')
    .or(z.string().transform((val) => parseFloat(val))),
  currency: z.enum(['BRL', 'USD', 'EUR']).default('BRL'),
  isActive: z.boolean().default(true),
})

export const productUpdateSchema = productCreateSchema.partial()

export type ProductCreate = z.infer<typeof productCreateSchema>
export type ProductUpdate = z.infer<typeof productUpdateSchema>

// ===== Auth Schemas =====

export const signUpSchema = z
  .object({
    name: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
    email: z.string().email('E-mail inválido'),
    password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
    confirmPassword: z.string(),
    tenantName: z
      .string()
      .min(3, 'Nome da empresa deve ter no mínimo 3 caracteres'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword'],
  })

export const signInSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(1, 'Senha é obrigatória'),
})

export type SignUp = z.infer<typeof signUpSchema>
export type SignIn = z.infer<typeof signInSchema>

// ===== Tenant Schemas =====

export const tenantCreateSchema = z.object({
  name: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
  slug: z
    .string()
    .min(3, 'Slug deve ter no mínimo 3 caracteres')
    .regex(
      /^[a-z0-9-]+$/,
      'Slug deve conter apenas letras minúsculas, números e hífens'
    ),
})

export type TenantCreate = z.infer<typeof tenantCreateSchema>
