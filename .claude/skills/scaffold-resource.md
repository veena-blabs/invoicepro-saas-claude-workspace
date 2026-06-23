---
name: scaffold-resource
description: |
  Scaffolds a complete new API resource: route file, service file, Drizzle schema
  additions, Zod schemas, and a test file skeleton — all following InvoicePro conventions.
  Run this instead of hand-writing boilerplate for every new resource.
context: fork
allowed-tools:
  - Read
  - Write
  - Bash
arguments:
  - name: resource
    description: "The resource name in singular camelCase, e.g. 'creditNote', 'paymentMethod'"
    required: true
  - name: operations
    description: "Comma-separated CRUD operations to scaffold: list,get,create,update,delete (default: all)"
    required: false
    default: "list,get,create,update,delete"
---

# Skill: scaffold-resource

You are scaffolding a new API resource for the InvoicePro SaaS codebase.
The resource name is: **{{ resource }}**
Operations to scaffold: **{{ operations }}**

Follow ALL conventions from CLAUDE.md exactly. Do not skip steps.

## Steps to execute

### 1. Derive naming variants
From the resource name `{{ resource }}`, compute:
- `ResourceName` → PascalCase singular (e.g. `CreditNote`)
- `resourceName` → camelCase singular (e.g. `creditNote`)
- `resource-name` → kebab-case singular (e.g. `credit-note`)
- `resource_name` → snake_case singular (e.g. `credit_note`)
- `resourceNames` → camelCase plural (e.g. `creditNotes`)
- `resource_names` → snake_case plural (e.g. `credit_notes`)

### 2. Create the Drizzle schema addition
Append to `src/db/schema.ts`:
- Table `resource_names` with: id (uuid pk), organizationId (uuid fk), standard audit fields
- At minimum 3 domain-specific columns appropriate to the resource name
- Soft delete column `deletedAt`
- Indexes: foreign key index + composite `(organizationId, createdAt)` index

### 3. Create the Zod validation schemas
Create `src/api/schemas/resource-name.schema.ts` with:
- `CreateResourceNameSchema`
- `UpdateResourceNameSchema` (all fields optional via `.partial()`)
- `ResourceNameParamsSchema` for `{ id: z.string().uuid() }`

### 4. Create the service file
Create `src/api/services/resource-name-service.ts` with functions for each requested operation:
- Each function accepts `{ organizationId: string, ... }` as its first argument
- Uses the DB query pattern from db-conventions (no SELECT *, scope by org)
- Throws typed `AppError` for not-found cases

### 5. Create the route file
Create `src/api/routes/resource-names.ts` with:
- Express Router
- Routes only for the requested operations
- Auth middleware on all routes
- Billing middleware if the resource name relates to payments or subscriptions
- Response envelope `{ data, meta: { requestId } }`

### 6. Register the route
Append to `src/api/router.ts`:
```typescript
import resourceNamesRouter from './routes/resource-names';
router.use('/resource-names', resourceNamesRouter);
```

### 7. Create the test skeleton
Create `src/api/routes/resource-names.test.ts` with:
- One `describe` block
- Skeleton `it('should ...')` test cases (not yet implemented) for:
  - Happy path for each operation
  - Validation failure (400)
  - Auth failure (401)
  - Not found (404, for get/update/delete)

### 8. Print a summary
After creating all files, print a markdown table:
| File | Action |
|------|--------|
| src/db/schema.ts | Appended table definition |
| ... | ... |

Then print: "Run `pnpm db:generate` to create the migration file."
