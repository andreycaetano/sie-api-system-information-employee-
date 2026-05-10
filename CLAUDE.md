# SIE API — Contexto do Projeto

## Visão Geral

API de gestão de colaboradores (RH) construída com NestJS + TypeORM + PostgreSQL.
O sistema contempla autenticação, permissionamento e gestão completa do ciclo de vida do colaborador.

## Stack

- **Framework:** NestJS 11
- **ORM:** TypeORM 0.3
- **Banco:** PostgreSQL
- **Runtime:** Bun
- **Validação:** class-validator + class-transformer
- **Docs:** @nestjs/swagger

## Arquitetura de Pastas

```
src/
├── main.ts
├── app.module.ts
│
├── config/                        # validação de variáveis de ambiente
│   └── env.config.ts
│
├── database/                      # configuração TypeORM
│   ├── database.module.ts
│   ├── data-source.ts             # usado pelo CLI para migrations
│   └── migrations/
│
├── common/                        # compartilhado entre todos os módulos
│   ├── decorators/
│   │   ├── public.decorator.ts
│   │   └── roles.decorator.ts
│   ├── filters/
│   │   └── http-exception.filter.ts
│   ├── guards/
│   │   ├── jwt-auth.guard.ts
│   │   └── roles.guard.ts
│   ├── interceptors/
│   │   └── response.interceptor.ts
│   └── pipes/
│       └── validation.pipe.ts
│
├── auth/                          # autenticação JWT
│   ├── auth.module.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── strategies/
│   │   ├── jwt.strategy.ts
│   │   └── jwt-refresh.strategy.ts
│   └── dto/
│
├── organization/                  # módulo agregador — estrutura da empresa
│   ├── organization.module.ts
│   ├── departments/
│   └── sectors/
│
├── employees/                     # módulo agregador — colaboradores
│   ├── employees.module.ts
│   ├── employees/
│   ├── leaves/                    # afastamentos
│   ├── disabilities/              # deficiências
│   └── terminations/              # desligamentos
│
├── positions/                     # módulo agregador — cargos
│   ├── positions.module.ts
│   ├── job-titles/
│   └── job-types/
│
└── catalogs/                      # módulo agregador — tabelas de referência
    ├── catalogs.module.ts
    ├── contract-types/
    ├── employment-status/
    ├── contract-termination-types/
    ├── disability-types/
    ├── ethnicities/
    ├── genders/
    ├── self-identified-genders/
    └── sexual-orientations/
```

## Decisões Técnicas

### Database Module — `forRoot` com data-source compartilhado

Usar `TypeOrmModule.forRoot` importando as opções do `data-source.ts` para evitar duplicação de configuração. O `data-source.ts` usa `dotenv/config` diretamente pois o CLI do TypeORM roda fora do contexto NestJS.

```typescript
// data-source.ts
import 'dotenv/config';
export const dataSourceOptions: DataSourceOptions = { ... };
export const AppDataSource = new DataSource(dataSourceOptions);

// database.module.ts
TypeOrmModule.forRoot({
  ...dataSourceOptions,
  autoLoadEntities: true,
})
```

### Módulos Agregadores

Cada grupo de módulos tem um `module.ts` raiz que apenas agrega os filhos. O `app.module.ts` importa somente os agregadores. Módulos agregadores não têm controllers, providers ou exports — são puramente organizacionais.

### Config Module — Validação de Env Vars

Usar `class-validator` com função `validate` no `ConfigModule.forRoot`. A aplicação não sobe se qualquer variável obrigatória estiver faltando ou com tipo errado.

### Migrations

Scripts no `package.json`:
```json
"migration:generate": "typeorm migration:generate src/database/migrations/Migration -d src/database/data-source.ts",
"migration:run": "typeorm migration:run -d src/database/data-source.ts",
"migration:revert": "typeorm migration:revert -d src/database/data-source.ts"
```

## Esquema do Banco de Dados

### Grupos de tabelas

- **employees** — tabela principal do colaborador com dados pessoais, profissionais e de contato
- **employee_leave** — afastamentos (com período e notas)
- **employee_disability** — relação N:N com `disability_type`
- **employee_termination** — desligamentos com tipo e data
- **departments** — departamentos com manager (ref: employees)
- **sectors** — setores vinculados a departamentos com manager
- **job_title** — cargo com descrição detalhada, riscos, EPIs, competências
- **type_job** — tipos de cargo
- **contract_type** — tipos de contrato (referência)
- **employment_status** — status de vínculo (referência)
- **ethnicity, gender, self_identified_gender, sexual_orientation** — dados de diversidade (referência)
- **disability_type** — tipos de deficiência (referência)
- **contract_termination_type** — tipos de desligamento (referência)

### Enum no banco

```sql
marital_status: single | married | divorced | domestic_partnership | widowed | prefer_not_to_say
```

## Roadmap de Desenvolvimento

```
Etapa 1 → Etapa 2 → Etapa 3 ┐
                    Etapa 4 ──┼→ Etapa 6 → Etapa 7
                    Etapa 5 ──┘
```

### Etapa 1 — Infraestrutura base
- `ConfigModule` com validação de env vars
- `DatabaseModule` com TypeORM + migrations
- `CommonModule` — filtro de exceções, interceptor de resposta, validation pipe

### Etapa 2 — Autenticação e permissionamento
- Entidade `User` + migration
- Login com JWT (access token + refresh token)
- `JwtAuthGuard` global
- `RolesGuard` + decorator `@Roles`
- Decorator `@Public` para rotas abertas

### Etapa 3 — Catálogos
Todas as tabelas de referência (padrão `id` + `name`):
- contract-types, employment-status, contract-termination-types
- disability-types, ethnicities, genders, self-identified-genders, sexual-orientations

### Etapa 4 — Organização
- departments
- sectors (depende de departments)

### Etapa 5 — Cargos
- job-types
- job-titles (depende de departments e job-types)

### Etapa 6 — Colaboradores
- employees (depende de tudo anterior)
- leaves, disabilities, terminations

### Etapa 7 — Documentação e testes
- Swagger completo
- Testes unitários dos services
- Testes e2e dos endpoints críticos
