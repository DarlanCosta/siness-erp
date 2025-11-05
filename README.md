# Siness ERP - Multi-tenant SaaS Platform

Sistema SaaS multi-tenant para gestão de pessoas (físicas e jurídicas) e produtos, com autenticação via Google OAuth e credenciais, controle de acesso baseado em roles (RBAC).

## 🚀 Tecnologias

- **Framework**: Next.js 14 (App Router)
- **Linguagem**: TypeScript
- **Banco de Dados**: PostgreSQL
- **ORM**: Prisma
- **Autenticação**: NextAuth.js
- **UI**: Tailwind CSS + shadcn/ui
- **Validação**: Zod
- **Testes**: Vitest + Playwright

## 📋 Funcionalidades

- ✅ Multi-tenancy por slug no path (`/t/[tenant]/...`)
- ✅ Autenticação Google OAuth e credenciais (email/senha)
- ✅ RBAC por tenant (ADMIN e USER)
- ✅ Cadastro de pessoas físicas (CPF validado)
- ✅ Cadastro de pessoas jurídicas (CNPJ validado)
- ✅ Cadastro de produtos com SKU único por tenant
- ✅ API RESTful com Route Handlers
- ✅ Validação de dados com Zod
- ✅ Isolamento completo de dados por tenant

## 🛠️ Setup

### Pré-requisitos

- Node.js 18+
- PostgreSQL
- npm ou yarn

### Instalação

1. Clone o repositório:
```bash
git clone <repository-url>
cd siness-erp
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:
- `DATABASE_URL`: URL de conexão do PostgreSQL
- `NEXTAUTH_URL`: URL da aplicação (http://localhost:3000 em dev)
- `NEXTAUTH_SECRET`: Chave secreta (gere com `openssl rand -base64 32`)
- `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET`: Credenciais do Google OAuth (opcional)

4. Execute as migrações do Prisma:
```bash
npm run db:migrate
```

5. Execute o seed (opcional):
```bash
npm run db:seed
```

6. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

7. Acesse: http://localhost:3000

## 🔐 Credenciais de Teste (após seed)

- **Email**: admin@example.com
- **Senha**: admin123
- **Tenant**: acme
- **Dashboard**: http://localhost:3000/t/acme/dashboard

## 📁 Estrutura do Projeto

```
siness-erp/
├── app/
│   ├── (public)/
│   │   ├── sign-in/          # Página de login
│   │   └── sign-up/          # Página de cadastro
│   ├── (dashboard)/
│   │   └── t/[tenant]/       # Rotas protegidas por tenant
│   │       ├── dashboard/    # Dashboard principal
│   │       ├── people/       # Gestão de pessoas
│   │       └── products/     # Gestão de produtos
│   ├── api/
│   │   ├── auth/             # NextAuth routes
│   │   └── t/[tenant]/       # API routes por tenant
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/                   # Componentes shadcn/ui
│   └── layout/               # Componentes de layout
├── lib/
│   ├── auth.ts               # Configuração NextAuth
│   ├── auth-helpers.ts       # Helpers de autenticação
│   ├── prisma.ts             # Prisma client
│   ├── rbac.ts               # Controle de acesso
│   ├── tenancy.ts            # Helpers de multi-tenancy
│   ├── validators.ts         # Schemas Zod
│   ├── responses.ts          # Handlers de resposta
│   └── logger.ts             # Logger
├── prisma/
│   ├── schema.prisma         # Schema do banco
│   └── seed.ts               # Dados iniciais
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── middleware.ts             # Middleware global
└── package.json
```

## 🗄️ Modelo de Dados

### Entidades Principais

- **Tenant**: Empresa/organização
- **User**: Usuários do sistema
- **TenantMembership**: Vínculo usuário-tenant com role
- **Person**: Pessoas físicas e jurídicas
- **Product**: Produtos

### Regras de Negócio

- Todos os dados de negócio são isolados por `tenantId`
- CPF/CNPJ únicos por tenant
- SKU único por tenant
- Pessoa INDIVIDUAL requer `fullName` e `CPF` válido
- Pessoa COMPANY requer `companyName` e `CNPJ` válido

## 🔒 Segurança

- Senhas hash com bcrypt (custo 12)
- Sessões armazenadas no banco
- Middleware para proteção de rotas
- Validação de tenant membership em todas as APIs
- Filtro automático por tenantId em queries

## 🧪 Testes

```bash
# Testes unitários
npm test

# Testes E2E
npm run test:e2e

# Coverage
npm run test -- --coverage
```

## 📝 Scripts Disponíveis

```bash
npm run dev          # Inicia servidor de desenvolvimento
npm run build        # Build de produção
npm run start        # Inicia servidor de produção
npm run lint         # Executa linter
npm run format       # Formata código com Prettier
npm run type-check   # Verifica tipos TypeScript
npm run db:generate  # Gera Prisma Client
npm run db:migrate   # Executa migrações
npm run db:seed      # Popula banco com dados iniciais
npm run db:studio    # Abre Prisma Studio
```

## 🌐 API Routes

### People

- `GET /api/t/[tenant]/people` - Lista pessoas (paginada)
- `POST /api/t/[tenant]/people` - Cria pessoa (ADMIN)
- `GET /api/t/[tenant]/people/[id]` - Detalhe da pessoa
- `PATCH /api/t/[tenant]/people/[id]` - Atualiza pessoa (ADMIN)
- `DELETE /api/t/[tenant]/people/[id]` - Remove pessoa (ADMIN)

### Products

- `GET /api/t/[tenant]/products` - Lista produtos (paginada)
- `POST /api/t/[tenant]/products` - Cria produto (ADMIN)
- `GET /api/t/[tenant]/products/[id]` - Detalhe do produto
- `PATCH /api/t/[tenant]/products/[id]` - Atualiza produto (ADMIN)
- `DELETE /api/t/[tenant]/products/[id]` - Remove produto (ADMIN)

## 👥 RBAC

### Roles

- **ADMIN**: Pode criar, editar e excluir recursos
- **USER**: Pode apenas visualizar recursos

### Permissões

- `read`: Visualizar dados
- `write`: Criar e editar dados
- `delete`: Excluir dados

## 🚀 Deploy

### Variáveis de Ambiente (Produção)

Certifique-se de configurar todas as variáveis de ambiente em produção:

- `DATABASE_URL`: URL do PostgreSQL em produção
- `NEXTAUTH_URL`: URL pública da aplicação
- `NEXTAUTH_SECRET`: Chave secreta forte
- `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET`: Credenciais OAuth

### Recomendações

- Use serviços gerenciados para PostgreSQL (ex: Supabase, Neon, Railway)
- Configure HTTPS
- Habilite logs estruturados
- Configure backup automático do banco
- Use CDN para assets estáticos

## 📄 Licença

Este projeto é privado e proprietário.

## 👨‍💻 Autor

Desenvolvido para fins educacionais e empresariais.
