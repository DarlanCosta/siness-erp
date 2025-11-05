import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'
import { cpf, cnpj } from 'cpf-cnpj-validator'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Clean existing data (optional - comment out if you don't want to reset)
  await prisma.product.deleteMany()
  await prisma.person.deleteMany()
  await prisma.tenantMembership.deleteMany()
  await prisma.tenant.deleteMany()
  await prisma.session.deleteMany()
  await prisma.account.deleteMany()
  await prisma.user.deleteMany()

  // Create admin user
  const passwordHash = await bcrypt.hash('admin123', 12)
  const adminUser = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@example.com',
      passwordHash,
    },
  })

  console.log('✅ Created admin user:', adminUser.email)

  // Create tenant
  const tenant = await prisma.tenant.create({
    data: {
      name: 'Acme Corporation',
      slug: 'acme',
    },
  })

  console.log('✅ Created tenant:', tenant.name)

  // Create tenant membership
  await prisma.tenantMembership.create({
    data: {
      userId: adminUser.id,
      tenantId: tenant.id,
      role: 'ADMIN',
    },
  })

  console.log('✅ Created tenant membership for admin')

  // Create sample people
  const people = await prisma.person.createMany({
    data: [
      {
        tenantId: tenant.id,
        type: 'INDIVIDUAL',
        fullName: 'João Silva',
        cpf: cpf.strip(cpf.generate()),
        email: 'joao@example.com',
        phone: '(11) 98765-4321',
        city: 'São Paulo',
        state: 'SP',
        country: 'BR',
      },
      {
        tenantId: tenant.id,
        type: 'INDIVIDUAL',
        fullName: 'Maria Santos',
        cpf: cpf.strip(cpf.generate()),
        email: 'maria@example.com',
        phone: '(21) 98765-4321',
        city: 'Rio de Janeiro',
        state: 'RJ',
        country: 'BR',
      },
      {
        tenantId: tenant.id,
        type: 'COMPANY',
        companyName: 'Tech Solutions Ltda',
        cnpj: cnpj.strip(cnpj.generate()),
        email: 'contato@techsolutions.com',
        phone: '(11) 3456-7890',
        addressLine1: 'Av. Paulista, 1000',
        city: 'São Paulo',
        state: 'SP',
        postalCode: '01310-100',
        country: 'BR',
      },
      {
        tenantId: tenant.id,
        type: 'COMPANY',
        companyName: 'Comercial ABC S.A.',
        cnpj: cnpj.strip(cnpj.generate()),
        email: 'comercial@abc.com.br',
        phone: '(21) 3456-7890',
        addressLine1: 'Rua das Flores, 500',
        city: 'Rio de Janeiro',
        state: 'RJ',
        postalCode: '20000-000',
        country: 'BR',
      },
    ],
  })

  console.log(`✅ Created ${people.count} people`)

  // Create sample products
  const products = await prisma.product.createMany({
    data: [
      {
        tenantId: tenant.id,
        name: 'Notebook Dell Inspiron 15',
        sku: 'NB-DELL-001',
        description: 'Notebook com processador Intel Core i5, 8GB RAM, 256GB SSD',
        price: 3499.99,
        currency: 'BRL',
        isActive: true,
      },
      {
        tenantId: tenant.id,
        name: 'Mouse Logitech MX Master 3',
        sku: 'MOU-LOG-001',
        description: 'Mouse sem fio ergonômico com bateria recarregável',
        price: 499.90,
        currency: 'BRL',
        isActive: true,
      },
      {
        tenantId: tenant.id,
        name: 'Teclado Mecânico Keychron K2',
        sku: 'KEY-KEY-001',
        description: 'Teclado mecânico sem fio, switch Gateron Brown',
        price: 599.00,
        currency: 'BRL',
        isActive: true,
      },
      {
        tenantId: tenant.id,
        name: 'Monitor LG UltraWide 29"',
        sku: 'MON-LG-001',
        description: 'Monitor UltraWide 29" Full HD IPS',
        price: 1299.90,
        currency: 'BRL',
        isActive: true,
      },
      {
        tenantId: tenant.id,
        name: 'Webcam Logitech C920',
        sku: 'WEB-LOG-001',
        description: 'Webcam Full HD 1080p com microfone integrado',
        price: 399.00,
        currency: 'BRL',
        isActive: false,
      },
    ],
  })

  console.log(`✅ Created ${products.count} products`)

  console.log('\n🎉 Seed completed successfully!')
  console.log('\nLogin credentials:')
  console.log('Email: admin@example.com')
  console.log('Password: admin123')
  console.log('Tenant: acme')
  console.log('URL: http://localhost:3000/t/acme/dashboard')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
