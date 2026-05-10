# SIE API

API de gestão de colaboradores (RH) construída com NestJS + TypeORM + PostgreSQL.

## Stack

- **Runtime:** Bun
- **Framework:** NestJS 11
- **ORM:** TypeORM 0.3
- **Banco:** PostgreSQL
- **Validação:** class-validator + class-transformer
- **Docs:** Swagger (`/doc`)

## Pré-requisitos

- Docker
- Docker Compose

## Ambiente de desenvolvimento

### 1. Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
NODE_ENV=development
PORT=3000

DB_HOST=database
DB_PORT=5432
DB_USER=
DB_PASS=
DB_NAME=

DB_SYNC=false

JWT_SECRET=
JWT_REFRESH_SECRET=
```

> `DB_HOST` deve ser `database` para apontar para o container do Docker Compose.
> `DB_SYNC=true` ativa o `synchronize` do TypeORM — use apenas durante desenvolvimento ativo, nunca em produção.

### 2. Subir o ambiente

```bash
docker compose up --build
```

A API estará disponível em `http://localhost:3000`.
Documentação Swagger em `http://localhost:3000/doc`.

### 3. Migrations

```bash
# Gerar nova migration (após alterar entidades)
bun run migration:generate

# Aplicar migrations
bun run migration:run

# Reverter última migration
bun run migration:revert
```

## Testes

```bash
# Testes unitários
bun run test

# Testes com cobertura
bun run test:cov
```

## Lint

```bash
# Verificar
bun run lint

# Corrigir automaticamente
bun run lint:fix
```

## CI/CD

O pipeline é executado automaticamente a cada push na branch `main`.

### Fluxo

```
validate (lint + testes) → build e push da imagem → atualiza repositório DevOps
```

### Secrets necessários no repositório

| Secret | Descrição |
|---|---|
| `DOCKER_USERNAME` | Usuário do Docker Hub |
| `DOCKER_PASSWORD` | Senha ou token de acesso do Docker Hub |
| `DEVOPS_REPO_TOKEN` | Personal Access Token do GitHub com permissão de escrita no repositório DevOps |

### Variáveis de ambiente do workflow

Configuradas diretamente no arquivo `.github/workflows/ci-cd.yml`:

| Variável | Valor atual | Descrição |
|---|---|---|
| `DOCKERHUB_REPOSITORY` | `sgi` | Nome da imagem no Docker Hub |
| `DEVOPS_GITHUB_REPO` | `andreycaetano/devops` | Repositório DevOps no GitHub |
| `DEVOPS_DIRECTORY` | `sgi` | Pasta dentro do repositório DevOps |

### Tag da imagem

Gerada automaticamente no formato `YYYYMMDD-HHMMSS-SHA`, por exemplo:

```
andreycaetano2102/sgi:20260510-143022-abc1234
```

## Estrutura do projeto

```
src/
├── config/                  # validação de variáveis de ambiente
├── database/                # configuração TypeORM e migrations
├── common/                  # filtros, interceptors e pipes globais
├── auth/                    # autenticação JWT + permissionamento RBAC/ABAC
├── organization/            # departamentos e setores
├── employees/               # colaboradores, afastamentos, deficiências e desligamentos
├── positions/               # cargos e tipos de cargo
└── catalogs/                # tabelas de referência
```

Para detalhes do schema do banco de dados consulte [DATABASE.md](./DATABASE.md).
