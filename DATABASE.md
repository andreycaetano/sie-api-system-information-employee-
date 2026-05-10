# SIE API — Diagrama do Banco de Dados

## Autenticação e Permissionamento

```dbml
Table users {
    id uuid [primary key]
    name varchar(255) [not null]
    email varchar(255) [not null, unique]
    password_hash varchar(255) [not null]
    profile_id uuid [ref: > profiles.id]
    is_active boolean [not null, default: true]
    created_at timestamp
    updated_at timestamp
}

Table profiles {
    id uuid [primary key]
    name varchar(255) [not null]
    description text
    created_at timestamp
    updated_at timestamp
}

Table permissions {
    id uuid [primary key]
    resource varchar(255) [not null]
    action varchar(255) [not null]
    description text

    indexes {
        (resource, action) [unique]
    }
}

Table profile_permissions {
    profile_id uuid [ref: > profiles.id, not null]
    permission_id uuid [ref: > permissions.id, not null]

    indexes {
        (profile_id, permission_id) [unique]
    }
}

Table user_scope_restrictions {
    id uuid [primary key]
    user_id uuid [ref: > users.id, not null]
    scope_type scope_type [not null]
    scope_id uuid [not null]
}

Enum scope_type {
    sector
    department
}
```

> **resource** — recurso protegido (ex: `employees`, `departments`, `sectors`)
> **action** — ação permitida (ex: `read`, `create`, `update`, `delete`)
> **scope_id** — UUID do setor ou departamento, dependendo do `scope_type`

---

## Colaboradores

```dbml
Table employees {
    id uuid [primary key]
    name varchar(255) [not null]
    birth_date date [not null]
    martial_status marital_status [not null]
    cpf varchar(255) [not null]
    rg varchar(255) [not null]
    issuing_authority varchar(255) [not null]
    address varchar(255) [not null]
    district varchar(255) [not null]
    city varchar(255) [not null]
    state varchar(255) [not null]
    cep varchar(255) [not null]
    place_of_birth varchar(255) [not null]
    pis varchar(255) [not null]
    ctps varchar(255) [not null]
    email_personal varchar(255) [not null]
    phone_personal varchar(255) [not null]
    educational_level varchar(255) [not null]
    father_name varchar(255)
    mother_name varchar(255) [not null]
    phone_work varchar(255)
    email_work varchar(255) [not null]
    phone_emergency varchar(255) [not null]
    contact_emergency varchar(255) [not null]
    employment_start_date date [not null]
    registration_number varchar(255) [not null]
    last_aso_date date [not null]
    valid_aso_date date [not null]
    sector_id uuid [ref: > sectors.id, not null]
    job_title_id uuid [ref: > job_title.id, not null]
    contract_type_id uuid [ref: > contract_type.id, not null]
    employment_status_id uuid [ref: > employment_status.id]
    ethnicity_id uuid [ref: > ethnicity.id]
    gender_id uuid [ref: > gender.id]
    self_identified_gender_id uuid [ref: > self_identified_gender.id]
    sexual_orientation_id uuid [ref: > sexual_orientation.id]
}

Enum marital_status {
    single
    married
    divorced
    domestic_partnership
    widowed
    prefer_not_to_say
}

Table employee_leave {
    id uuid [primary key]
    is_active boolean [not null]
    start_date date [not null]
    end_date date
    notes text
    created_at timestamp
    updated_at timestamp
    employee_id uuid [ref: > employees.id, not null]
}

Table employee_disability {
    employee_id uuid [ref: > employees.id, not null]
    disability_type_id uuid [ref: > disability_type.id, not null]

    indexes {
        (employee_id, disability_type_id) [unique]
    }
}

Table employee_termination {
    id uuid [primary key]
    employee_id uuid [ref: > employees.id]
    contract_termination_type_id uuid [ref: > contract_termination_type.id]
    termination_date date
    notes text
}
```

---

## Organização

```dbml
Table departments {
    id uuid [primary key]
    name varchar(255) [not null]
    code varchar(255) [not null]
    manager_id uuid [ref: > employees.id]
}

Table sectors {
    id uuid [primary key]
    name varchar(255) [not null]
    code varchar(255) [not null]
    department_id uuid [ref: > departments.id, not null]
    manager_id uuid [ref: > employees.id]
}
```

---

## Cargos

```dbml
Table job_title {
    id uuid [primary key]
    name varchar(255) [not null]
    type_job_id uuid [ref: > type_job.id, not null]
    department_id uuid [ref: > departments.id, not null]
    summary text [not null]
    description text [not null]
    academic_level varchar(255) [not null]
    language varchar(255) [not null]
    language_proficiency varchar(255) [not null]
    legal_requirements varchar(255) [not null]
    experience varchar(255) [not null]
    technical_knowledge varchar(255) [not null]
    competencies varchar(255) [not null]
    internal_trainings varchar(255) [not null]
    risks text [not null]
    epis_mandatory text [not null]
    epis_situational text [not null]
}

Table type_job {
    id uuid [primary key]
    name varchar(255) [not null]
}
```

---

## Catálogos

```dbml
Table contract_type {
    id uuid [primary key]
    name varchar(255) [not null]
}

Table employment_status {
    id uuid [primary key]
    name varchar(255) [not null]
}

Table contract_termination_type {
    id uuid [primary key]
    name varchar(255) [not null]
}

Table disability_type {
    id uuid [primary key]
    name varchar(255) [not null]
}

Table ethnicity {
    id uuid [primary key]
    name varchar(255) [not null]
}

Table gender {
    id uuid [primary key]
    name varchar(255) [not null]
}

Table self_identified_gender {
    id uuid [primary key]
    name varchar(255) [not null]
}

Table sexual_orientation {
    id uuid [primary key]
    name varchar(255) [not null]
}
```

---

## Resumo de Relacionamentos

| Tabela | Depende de |
|---|---|
| `users` | `profiles` |
| `profile_permissions` | `profiles`, `permissions` |
| `user_scope_restrictions` | `users` → `sectors` ou `departments` (via scope_id) |
| `employees` | `sectors`, `job_title`, `contract_type`, `employment_status`, `ethnicity`, `gender`, `self_identified_gender`, `sexual_orientation` |
| `employee_leave` | `employees` |
| `employee_disability` | `employees`, `disability_type` |
| `employee_termination` | `employees`, `contract_termination_type` |
| `sectors` | `departments` |
| `job_title` | `type_job`, `departments` |
| `departments` | `employees` (manager — ref circular, nullable) |
