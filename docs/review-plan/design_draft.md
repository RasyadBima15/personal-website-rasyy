# Personal Portfolio & Relational CMS Platform

*   **Author:** Rasyad Bimasatya
*   **Status:** Draft
*   **Date:** 2026-11-22

--------------------------------------------------------------------------------

## Overview

A unified full-stack web platform coupling a high-performance, public-facing portfolio with an authenticated administrative Content Management System (CMS). Built specifically to support job applications for Backend and Artificial Intelligence (AI) Engineering positions, the application presents technical credentials, system architectures, and production accomplishments to technical recruiters and engineering managers. The administrative portal provides full CRUD capabilities, relational entity bindings, zero-cost binary asset storage, and an append-only audit trail with rollback functionality across eight core professional domain models.

## The Problem

Software engineers seeking Backend and AI Engineering roles face two structural hurdles with personal websites:
1. **Weak Hiring Signal from Standard Templates:** Most portfolio sites are static frontend presentations that do not convey backend architecture, database modeling rigor, or production systems experience. Engineering managers evaluate candidates on their ability to structure relational data, enforce referential integrity, manage state mutations safely, and optimize latency.
2. **Maintenance Friction vs. Third-Party Dependency:** Static markdown portfolios require developer friction (Git commits, local image cropping, redeploys) for minor resume updates, while off-the-shelf headless CMS platforms (Contentful, Sanity, Strapi) scatter content across third-party silos, impose vendor pricing ceilings, and lack bespoke relational linking (e.g., automatically binding projects to skills and employment periods).

The solution is a self-contained, unified web platform engineered from first principles: an edge-cached public interface that demonstrates backend systems discipline, backed by an authenticated administrative panel for practical, real-time portfolio management.

## Goals

*   **G1 (Unified Monorepo Architecture):** Maintain public read pages and private administrative CMS routes within a single unified full-stack codebase.
*   **G2 (Relational Data Modeling):** Model and enforce referential integrity across 8 core domain entities (Work Experience, Education, Licenses & Certifications, Projects, Niche Skills, Honors & Awards, Languages, and Organizations & Volunteering) with explicit many-to-many junction bindings.
*   **G3 (Forensic Auditability & Rollback):** Record all entity mutations as immutable JSONB state snapshots and support atomic, non-destructive forward rollbacks to previous states.
*   **G4 (Zero-Cost Storage & Zero Egress):** Provide direct browser-to-object-storage uploads for binary assets (system diagrams, verification documents, images) using Cloudflare R2 presigned URLs.
*   **G5 (Sub-50ms Read Latency):** Deliver public portfolio views from edge CDN caches with Incremental Static Regeneration (ISR), bypassing database round-trips for visitors.
*   **G6 (Zero-Cost Infrastructure with VPS Portability):** Deploy to serverless free tiers (Vercel / Cloudflare Pages + Neon Postgres + Cloudflare R2) with zero monthly operating costs, while providing containerized Docker configurations for self-hosted VPS fallback.

## Non-Goals

*   **NG1 (Interactive AI Chatbots in MVP):** An embedded conversational RAG agent or chat assistant over CV data is excluded from the initial release to prioritize core database and CMS stability.
*   **NG2 (Public Swagger/OpenAPI Execution Playground):** While machine-readable JSON endpoints are supported, an interactive public API test console is out of scope.
*   **NG3 (Multi-User RBAC):** Multi-tenant accounts and role delegation are excluded; authentication is strictly restricted to a single site owner.
*   **NG4 (Native Mobile Applications):** No mobile application builds (iOS/Android); responsive web layouts serve all client form factors.
*   **NG5 (In-Browser Dynamic PDF Generation):** Automated PDF resume compilation is deferred to future iterations; manual PDF downloads via static asset links are used.

## Open Questions

*   **Q1**: Should the administrative authentication leverage GitHub OAuth restricted by user ID/email allowlist, or a standalone username/password form backed by Argon2 password hashing?
*   **Q2**: For the public view, should projects support a full-page dedicated route (`/projects/[slug]`) for deep-dive technical case studies, or a modal/drawer overlay on the main single-page landing?

## Critical User Journeys (CUJs)

### CUJ 1: Technical Hiring Manager Evaluates System Competency
*   **Given**: A hiring manager or recruiter accesses the public URL from Rasyad's resume or job application.
*   **When**: The visitor navigates through projects and filters by a specific technical skill (e.g., "FastAPI", "PyTorch", "Docker").
*   **Then**: The interface instantly isolates related projects, work experiences, and certifications with sub-50ms response latency, displaying architecture diagrams and measurable production impact.

### CUJ 2: Site Owner Updates Project and Rolls Back an Unintended Edit
*   **Given**: Rasyad logs into `/admin` using authenticated credentials.
*   **When**: He edits an existing Project, uploads a revised architecture diagram, adjusts associated skills, and publishes changes, then later decides to revert the modification.
*   **Then**: The initial update writes an atomic snapshot to the database and invalidates the edge cache; selecting "Rollback" restores the prior version atomically without breaking foreign key junction bindings.


--------------------------------------------------------------------------------

## Technical Plan (Architecture)

### 1. System Architecture Overview

```mermaid
flowchart TD
    subgraph Client ["Client Layer"]
        REC["Recruiter / Hiring Manager"]
        OWNER["Site Owner (Rasyad)"]
    end

    subgraph EdgeLayer ["Edge & CDN Layer (Cloudflare / Vercel Edge)"]
        CDN["Edge Cache & Static ISR Asset Cache"]
        AUTH_GUARD["Edge Route Middleware (Encrypted JWT Session)"]
    end

    subgraph AppLayer ["Application Runtime (Next.js 14+ App Router)"]
        RSC["React Server Components (Public Views)"]
        ACTIONS["Server Actions with Zod Validation (Admin Mutations)"]
        DIFF_ENG["Snapshot & Forward Rollback Engine"]
        S3_CLIENT["Presigned S3 Upload Handler"]
    end

    subgraph StorageTier ["Data & Object Storage Tier"]
        DB[("Neon Postgres Serverless\n(8 Domain Tables + 3 Junction Tables)")]
        SNAP_LOG[("Entity Snapshots Table\n(Append-Only JSONB History)")]
        R2["Cloudflare R2 Object Storage\n(Presigned PUT, Direct Streaming)"]
    end

    REC -->|Read Request| CDN
    CDN -->|Cache Hit ~15ms| REC
    CDN -.->|Cache Miss / Stale ISR| RSC
    RSC -->|Drizzle Compiled Query| DB

    OWNER -->|Admin Login / Actions| AUTH_GUARD
    AUTH_GUARD -->|Authenticated| ACTIONS
    ACTIONS -->|Request Upload URL| S3_CLIENT
    S3_CLIENT -->|Presigned PUT URL| OWNER
    OWNER -->|Direct Binary Stream| R2

    ACTIONS -->|Atomic DB Transaction| DB
    ACTIONS -->|Record State & Junctions| DIFF_ENG
    DIFF_ENG -->|Append Versioned State| SNAP_LOG
    ACTIONS -->|revalidateTag('portfolio')| CDN
```

### 2. Data Layer & Relational Schema (Drizzle ORM DDL)

The data layer uses **Drizzle ORM** with PostgreSQL (Neon Serverless). Primary keys are UUIDs (`gen_random_uuid()`).

```typescript
// 1. Niche Skills
export const nicheSkills = pgTable('niche_skills', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 100 }).notNull().unique(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  category: varchar('category', { length: 50 }).notNull(), // 'AI & ML', 'Backend', 'Data', 'DevOps', 'Languages'
  proficiencyLevel: varchar('proficiency_level', { length: 30 }).notNull(), // 'Expert', 'Proficient', 'Familiar'
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 2. Work Experience
export const workExperiences = pgTable('work_experiences', {
  id: uuid('id').defaultRandom().primaryKey(),
  company: varchar('company', { length: 150 }).notNull(),
  role: varchar('role', { length: 150 }).notNull(),
  employmentType: varchar('employment_type', { length: 50 }).notNull(), // 'Full-time', 'Internship', 'Contract'
  location: varchar('location', { length: 100 }).notNull(),
  startDate: date('start_date').notNull(),
  endDate: date('end_date'),
  isCurrent: boolean('is_current').default(false).notNull(),
  description: text('description').notNull(),
  highlights: jsonb('highlights').$type<string[]>().default([]).notNull(),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 3. Projects
export const projects = pgTable('projects', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 200 }).notNull(),
  slug: varchar('slug', { length: 200 }).notNull().unique(),
  tagline: varchar('tagline', { length: 300 }).notNull(),
  deepDiveMarkdown: text('deep_dive_markdown').notNull(),
  architectureImageUrl: varchar('architecture_image_url', { length: 500 }),
  repoUrl: varchar('repo_url', { length: 500 }),
  demoUrl: varchar('demo_url', { length: 500 }),
  isFeatured: boolean('is_featured').default(false).notNull(),
  completionDate: date('completion_date'),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Relational Junction Tables (M:N)
export const projectSkills = pgTable('project_skills', {
  projectId: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
  skillId: uuid('skill_id').references(() => nicheSkills.id, { onDelete: 'cascade' }).notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.projectId, t.skillId] }),
}));

export const experienceSkills = pgTable('experience_skills', {
  experienceId: uuid('experience_id').references(() => workExperiences.id, { onDelete: 'cascade' }).notNull(),
  skillId: uuid('skill_id').references(() => nicheSkills.id, { onDelete: 'cascade' }).notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.experienceId, t.skillId] }),
}));

export const projectExperiences = pgTable('project_experiences', {
  projectId: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
  experienceId: uuid('experience_id').references(() => workExperiences.id, { onDelete: 'cascade' }).notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.projectId, t.experienceId] }),
}));

// 4. Education
export const education = pgTable('education', {
  id: uuid('id').defaultRandom().primaryKey(),
  institution: varchar('institution', { length: 200 }).notNull(),
  degree: varchar('degree', { length: 150 }).notNull(),
  fieldOfStudy: varchar('field_of_study', { length: 150 }).notNull(),
  startDate: date('start_date').notNull(),
  endDate: date('end_date'),
  gpa: varchar('gpa', { length: 20 }),
  activities: text('activities'),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 5. Licenses & Certifications
export const certifications = pgTable('certifications', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 200 }).notNull(),
  issuer: varchar('issuer', { length: 150 }).notNull(),
  issueDate: date('issue_date').notNull(),
  expiryDate: date('expiry_date'),
  credentialId: varchar('credential_id', { length: 150 }),
  credentialUrl: varchar('credential_url', { length: 500 }),
  certificateImageUrl: varchar('certificate_image_url', { length: 500 }),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 6. Honors & Awards
export const honorsAwards = pgTable('honors_awards', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 200 }).notNull(),
  issuer: varchar('issuer', { length: 150 }).notNull(),
  dateAwarded: date('date_awarded').notNull(),
  description: text('description'),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 7. Languages
export const languages = pgTable('languages', {
  id: uuid('id').defaultRandom().primaryKey(),
  language: varchar('language', { length: 100 }).notNull(),
  proficiency: varchar('proficiency', { length: 50 }).notNull(), // 'Native', 'Intermediate', 'Conversational'
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 8. Organizations & Volunteering
export const organizations = pgTable('organizations', {
  id: uuid('id').defaultRandom().primaryKey(),
  organization: varchar('organization', { length: 200 }).notNull(),
  role: varchar('role', { length: 150 }).notNull(),
  startDate: date('start_date').notNull(),
  endDate: date('end_date'),
  description: text('description'),
  displayOrder: integer('display_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 9. Snapshot & Audit Log Table
export const entitySnapshots = pgTable('entity_snapshots', {
  id: uuid('id').defaultRandom().primaryKey(),
  entityType: varchar('entity_type', { length: 50 }).notNull(), // e.g., 'projects', 'work_experiences'
  entityId: uuid('entity_id').notNull(),
  version: integer('version').notNull(),
  action: varchar('action', { length: 20 }).notNull(), // 'CREATE', 'UPDATE', 'ROLLBACK', 'DELETE'
  state: jsonb('state').notNull(), // Full entity attributes + junction FK ID arrays
  restoredFromVersion: integer('restored_from_version'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => ({
  entityLookupIdx: index('idx_snapshots_lookup').on(t.entityType, t.entityId, t.version),
}));
```

### 3. Snapshot Engine & Transactional Rollback Mechanics

To prevent relational corruption when restoring historical versions, snapshots encapsulate both scalar fields and relational junction IDs:

*   **Snapshot State Payload Example (`Project`):**
    ```json
    {
      "title": "Jetlytics Media Analytics",
      "slug": "jetlytics",
      "tagline": "Media monitoring & scraping engine with FastAPI & Celery",
      "deepDiveMarkdown": "...",
      "architectureImageUrl": "https://cdn.domain.com/jetlytics-arch.webp",
      "repoUrl": "https://github.com/...",
      "demoUrl": null,
      "isFeatured": true,
      "skill_ids": ["550e8400-e29b-41d4-a716-446655440001", "550e8400-e29b-41d4-a716-446655440002"],
      "experience_ids": ["550e8400-e29b-41d4-a716-446655440003"]
    }
    ```
*   **Atomic Forward Rollback Algorithm:**
    1. Query snapshot matching `(entityType, entityId, targetVersion)`.
    2. Open a PostgreSQL transaction:
       - Update root entity columns (`projects` table).
       - Delete existing junction rows: `DELETE FROM project_skills WHERE project_id = $id`.
       - Re-insert junction rows from snapshot `skill_ids`: `INSERT INTO project_skills (project_id, skill_id) VALUES ...`.
       - Delete and re-insert `project_experiences` junction rows.
       - Increment max version $V_{max}$ to generate version $V_{next} = V_{max} + 1$.
       - Insert a new snapshot record into `entity_snapshots` with `action = 'ROLLBACK'` and `restoredFromVersion = targetVersion`.
       - Enforce rolling retention: if snapshot count for `entity_id` > 20, prune oldest snapshot versions.
    3. Commit transaction and invoke `revalidateTag('portfolio')`.

### 4. Direct Binary Asset Upload Pipeline (Cloudflare R2)

To avoid taxing serverless CPU and memory execution limits with large image transfers:

1. **Client Request:** The admin browser sends asset metadata (`filename`, `mimeType`, `fileSize`) to Server Action `/api/admin/assets/sign-upload`.
2. **Presigned URL Generation:** The server verifies session auth and uses the AWS S3 SDK with Cloudflare R2 credentials to generate an S3 `PutObjectCommand` signed URL valid for 5 minutes:
   - S3 Key structure: `uploads/{entityType}/{timestamp}-{cleanFilename}`.
   - Enforce content-type header constraint (restricting uploads to `image/webp`, `image/png`, `image/jpeg`, `application/pdf`).
3. **Direct Upload:** Browser streams the binary file directly to Cloudflare R2 using standard `fetch(signedUrl, { method: 'PUT', body: file })`.
4. **Zero Egress CDN Delivery:** Assets are accessed publicly via a custom subdomain routed through Cloudflare CDN (e.g., `https://assets.domain.com/...`) with HTTP cache headers set to 1 year immutable.

### 5. Authentication & Administrative Route Guarding

*   **Provider:** Auth.js v5 (NextAuth) configured with GitHub OAuth.
*   **Access Control:** Strict identity allowlisting via environment variable `ADMIN_GITHUB_ID` / `ADMIN_EMAIL`. Any GitHub login not matching this specific identifier is immediately rejected with HTTP 403 Forbidden.
*   **Session Management:** Encrypted HTTP-only, SameSite=Lax JWT cookie. Edge middleware (`middleware.ts`) protects all `/admin/*` routes and mutation endpoints.

### 6. Read Path Performance & Caching Strategy

*   **Public Views:** Server-rendered via React Server Components using Next.js Incremental Static Regeneration (ISR).
*   **Cache Tagging:** All public read queries wrap Drizzle calls with `unstable_cache(..., ['portfolio'], { tags: ['portfolio'] })`.
*   **On-Demand Invalidation:** Every admin creation, update, rollback, or deletion executes `revalidateTag('portfolio')`.
*   **Telemetry Inspector:** Public drawer component exposes cache status (header `X-Edge-Cache: HIT/MISS`) and server response timing, providing visible proof of production engineering rigor to recruiters.


--------------------------------------------------------------------------------

## Alternatives Considered

### Alternative 1: Off-the-Shelf Headless CMS / BaaS Studio (Sanity, Strapi, Supabase Studio)

*   **Pros:** Zero frontend admin code to write; immediate out-of-the-box data tables and authentication.
*   **Cons:** Disconnects the administrative interface from the main codebase; lacks native audit trail snapshot reversion with relational junction synchronization; does not showcase full-stack relational modeling in candidate's GitHub repository.
*   **Reason for Rejection:** *Rejected by author:* The author requires a bespoke, unified monorepo platform capable of managing custom relational bindings, tailored Markdown writing ergonomics, and forward-mutation snapshot rollbacks in a single consolidated environment.

### Alternative 2: Prisma ORM

*   **Pros:** Mature ecosystem; automated schema generation; high developer familiarity.
*   **Cons:** Bundles a heavy Rust query engine binary that introduces noticeable cold-start latency (300ms–1s) in serverless Lambda/Edge environments; query abstraction hides underlying SQL execution from engineering evaluators.
*   **Reason for Rejection:** *Rejected by author:* Drizzle ORM was selected for its near-zero runtime overhead, lightning-fast serverless cold starts, and explicit TypeScript SQL syntax that directly exhibits relational database competency to engineering hiring managers.

### Alternative 3: Local Ephemeral Filesystem Storage

*   **Pros:** Simplest possible upload implementation (saving files directly to a `/public/uploads` directory).
*   **Cons:** Strictly incompatible with modern serverless platforms (Vercel, Cloudflare Pages) where local container disks are stateless and wiped between requests; requires complex volume mounts and disk scaling when running on VPS.
*   **Reason for Rejection:** *Rejected by author:* Ephemeral filesystems cause instant data loss in serverless deployments. Cloudflare R2 provides zero-egress, S3-compatible, persistent object storage with generous free-tier capacity.

### Alternative 4: Destructive History Reversion (Deleting Intervening Records)

*   **Pros:** Simpler conceptual mental model where history is rolled back by deleting records after the rollback target.
*   **Cons:** Destroys forensic auditability; makes it impossible to undo a mistaken rollback; creates orphaned foreign key states in junction tables.
*   **Reason for Rejection:** *Rejected by author:* Destructive rollbacks violate data engineering best practices. The forward-mutation snapshot pattern preserves an immutable historical ledger while safely restoring prior entity and relational states.

--------------------------------------------------------------------------------

## Non-Functional Requirements

### 1. Security & Privacy
*   **Single-Admin Authentication:** Administrative access is gated by Auth.js v5 using GitHub OAuth with explicit environment allowlists (`ADMIN_GITHUB_ID` / `ADMIN_EMAIL`). Unauthorized visitors receive HTTP 403 Forbidden.
*   **Session Security:** Session tokens are stored in encrypted, HTTP-only, SameSite=Lax cookies with the `Secure` flag enforced in production.
*   **Upload Validation:** Presigned URL generation strictly whitelists permitted MIME types (`image/webp`, `image/png`, `image/jpeg`, `application/pdf`) and enforces a maximum file size cap of 10 MB per binary asset.
*   **Input Sanitization:** Rich-text case study Markdown is sanitized using `rehype-sanitize` to strip arbitrary HTML tags and guard against Cross-Site Scripting (XSS).

### 2. Performance & Latency
*   **Public Edge Latency:** First Contentful Paint (FCP) < 500ms and TTFB < 50ms for public cached routes served globally via Cloudflare CDN / Vercel Edge.
*   **Database Cold-Start Mitigation:** Zero database round-trips for public visitors under steady-state operation due to Incremental Static Regeneration (ISR).
*   **Bundle Efficiency:** Public landing pages utilize React Server Components with minimal client-side JavaScript (< 80 KB gzipped client bundle).

### 3. Reliability, Rollout & Rollback
*   **Atomic Database Migrations:** Schema migrations are strictly managed through Drizzle Kit migration files (`drizzle/migrations/`) executed during the build step or via migration scripts.
*   **Dual Deployment Target:** The application is architected to run seamlessly on both serverless infrastructure (Vercel/Cloudflare Pages + Neon) and a containerized standalone VPS (`Dockerfile` + `docker-compose.yml` with Caddy SSL).


--------------------------------------------------------------------------------

## Detailed Implementation Plan

### Target Files to Create/Modify

#### 1. Configuration & Tooling Files
*   **`package.json`** (*Create*)
    *   **Scope:** Project manifest, script declarations (`dev`, `build`, `start`, `db:push`, `db:migrate`, `db:seed`, `test`), and dependencies (`next`, `react`, `react-dom`, `drizzle-orm`, `postgres`, `@neondatabase/serverless`, `next-auth`, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `zod`, `tailwind-merge`, `clsx`, `lucide-react`, `rehype-sanitize`, `react-markdown`).
*   **`tsconfig.json`** (*Create*)
    *   **Scope:** TypeScript configuration with strict mode enabled and path alias `@/*` mapped to `./src/*`.
*   **`next.config.mjs`** (*Create*)
    *   **Scope:** Next.js runtime configuration, enabling remote image patterns for the Cloudflare R2 custom asset domain, standalone output mode for Docker, and security headers (CSP, HSTS, X-Content-Type-Options).
*   **`tailwind.config.ts` & `postcss.config.mjs`** (*Create*)
    *   **Scope:** Styling configuration with high-contrast dark theme presets, typography plugins for Markdown rendering, and custom animation utilities for UI transitions.
*   **`drizzle.config.ts`** (*Create*)
    *   **Scope:** Drizzle Kit configuration defining the schema path (`src/db/schema.ts`), output migrations folder (`drizzle/migrations/`), and database credentials dialect for PostgreSQL.
*   **`.env.example`** (*Create*)
    *   **Scope:** Template environment variable documentation specifying `DATABASE_URL`, `AUTH_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `ADMIN_GITHUB_ID`, `ADMIN_EMAIL`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, and `NEXT_PUBLIC_R2_PUBLIC_URL`.
*   **`Dockerfile` & `docker-compose.yml`** (*Create*)
    *   **Scope:** Multi-stage production container build (Next.js standalone server) paired with local PostgreSQL and Caddy reverse proxy for automatic TLS certificates on self-hosted VPS deployments.

#### 2. Data Access Layer & Business Logic (`src/db/` & `src/lib/`)
*   **`src/db/index.ts`** (*Create*)
    *   **Scope:** Database connection pool initialization with serverless Neon connection pooling support and Drizzle instance export.
*   **`src/db/schema.ts`** (*Create*)
    *   **Scope:** Complete DDL schema defining 8 domain tables (`niche_skills`, `work_experiences`, `projects`, `education`, `certifications`, `honors_awards`, `languages`, `organizations`), 3 junction tables (`project_skills`, `experience_skills`, `project_experiences`), and `entity_snapshots` audit table.
*   **`src/db/seed.ts`** (*Create*)
    *   **Scope:** Automated database seeder pre-populating Rasyad Bimasatya's complete historical profile from his curriculum vitae (experiences at Jetsmax Studio, Pertamina Hospital, Kalla Group, Diskominfo; research on multimodal LLM grading; awards at COMPFEST and IT Festival; verified skills and certifications).
*   **`src/lib/auth.ts`** (*Create*)
    *   **Scope:** Auth.js v5 initialization with GitHub OAuth provider and `signIn` callback verifying that `profile.id` or `profile.email` strictly matches `ADMIN_GITHUB_ID` / `ADMIN_EMAIL`.
*   **`src/lib/r2.ts`** (*Create*)
    *   **Scope:** Cloudflare R2 S3 client wrapper exposing `generatePresignedUploadUrl(filename, mimeType)` with MIME validation, randomized prefix generation, and 5-minute expiry.
*   **`src/lib/snapshots.ts`** (*Create*)
    *   **Scope:** Transactional snapshot engine exposing:
        - `recordSnapshot(tx, entityType, entityId, action, statePayload)`
        - `restoreSnapshot(entityType, entityId, targetVersion)` (atomic rollback restoring root fields, synchronizing junction tables, and enforcing 20-version retention limits).
*   **`src/lib/validations.ts`** (*Create*)
    *   **Scope:** Zod schemas for all 8 entities, validating dates, URL patterns, required string lengths, and junction foreign key arrays before database insertion.

#### 3. Application Routing & Middleware (`src/app/` & `src/middleware.ts`)
*   **`src/middleware.ts`** (*Create*)
    *   **Scope:** Edge middleware verifying active session token cookies on all `/admin/*` and administrative API routes, redirecting unauthenticated requests to login.
*   **`src/app/layout.tsx`** (*Create*)
    *   **Scope:** Root layout containing global styles, metadata tags (OpenGraph, Twitter card, canonical URL), and viewport settings.
*   **`src/app/page.tsx`** (*Create*)
    *   **Scope:** Public portfolio view rendered via React Server Components with ISR; orchestrates Hero, Skills filter, Experience timeline, Project showcase, and Certification grids.
*   **`src/app/projects/[slug]/page.tsx`** (*Create*)
    *   **Scope:** Dedicated deep-dive project case study page rendering sanitized Markdown, architecture blueprints, live metrics, and associated skills/experiences.
*   **`src/app/api/v1/resume.json/route.ts`** (*Create*)
    *   **Scope:** Public machine-readable JSON endpoint serving structured CV data matching standard resume JSON schemas with HTTP edge caching headers.
*   **`src/app/api/admin/assets/sign-upload/route.ts`** (*Create*)
    *   **Scope:** Authenticated POST route generating Cloudflare R2 presigned PUT URLs for client-side uploads.

#### 4. UI Components (`src/components/`)
*   **`src/components/public/hero.tsx`** (*Create*)
    *   **Scope:** Executive summary presentation, direct resume download CTA, LinkedIn/GitHub links, and status badge.
*   **`src/components/public/skill-filter.tsx`** (*Create*)
    *   **Scope:** Client component allowing instantaneous cross-filtering of displayed projects and experiences when skills are clicked.
*   **`src/components/public/telemetry-drawer.tsx`** (*Create*)
    *   **Scope:** System architecture drawer showing edge cache status (`HIT`/`MISS`), server response latency, database engine details, and schema overview for technical hiring managers.
*   **`src/components/admin/file-uploader.tsx`** (*Create*)
    *   **Scope:** Accessible drag-and-drop file upload UI with direct streaming to Cloudflare R2 and upload progress bar.
*   **`src/components/admin/relational-combobox.tsx`** (*Create*)
    *   **Scope:** Searchable asynchronous multi-select combobox for binding M:N relations (e.g. linking skills to a project) with inline entity creation.
*   **`src/components/admin/diff-viewer.tsx`** (*Create*)
    *   **Scope:** Unified red/green visual difference comparison UI displaying exact changes before executing an entity snapshot rollback.

#### 5. Admin CMS Pages (`src/app/admin/`)
*   **`src/app/admin/layout.tsx`** (*Create*)
    *   **Scope:** Admin portal layout with responsive sidebar navigation across all 8 modules and audit history.
*   **`src/app/admin/page.tsx`** (*Create*)
    *   **Scope:** CMS dashboard home showing total entity counts, recent snapshot history, and storage health.
*   **`src/app/admin/[entity]/page.tsx`** (*Create*)
    *   **Scope:** Dedicated CRUD management views for each of the 8 domain models (`projects`, `experiences`, `skills`, `education`, `certifications`, `awards`, `languages`, `organizations`).
*   **`src/app/admin/history/page.tsx`** (*Create*)
    *   **Scope:** Global audit log viewer with entity filter, version inspection modal, diff viewer, and one-click rollback trigger.

#### 6. Automated Testing Suite (`tests/`)
*   **`tests/unit/snapshots.test.ts`** (*Create*)
    *   **Scope:** Unit test suite validating snapshot creation, forward rollback transactions, junction array synchronization, and 20-record rolling retention pruning.
*   **`tests/unit/validations.test.ts`** (*Create*)
    *   **Scope:** Zod schema validation tests verifying that malformed payloads, invalid URLs, and corrupt date ranges are safely rejected before hitting the database.

--------------------------------------------------------------------------------

## Verification Plan

### 1. Build & Static Analysis
*   **TypeScript Compilation:** Execute `npm run build` or `npx tsc --noEmit` ensuring zero type errors across Server Actions, Drizzle schemas, and React components.
*   **Linting & Formatting:** Execute `npm run lint` with ESLint verifying no unused imports, strict accessibility checks, and hook rule compliance.

### 2. Database & Migration Validation
*   **Migration Generation & Push:** Run `npx drizzle-kit generate` followed by `npx drizzle-kit migrate` (or push) against a local/test Postgres instance to confirm error-free DDL application.
*   **Seeding Verification:** Execute `npm run db:seed` and verify that all 8 models are correctly populated with Rasyad's profile data without referential integrity errors.

### 3. Automated Unit Testing
*   **Test Command:** Execute `npm test` (using Vitest or Jest).
*   **Test Cases Verified:**
    - `test_snapshot_creation`: Verifies that updating a Project creates a versioned snapshot with correct denormalized `skill_ids`.
    - `test_atomic_rollback`: Verifies that rolling back to version 1 restores scalar attributes and synchronizes `project_skills` junction rows in a single atomic SQL transaction.
    - `test_snapshot_retention`: Verifies that generating 25 updates on an entity automatically prunes the oldest 5 snapshots, capping storage at 20.
    - `test_zod_validations`: Verifies that malformed slugs, missing titles, and invalid date ranges throw actionable validation errors.

### 4. End-to-End Workflow Verification
*   **CUJ 1 Verification (Public Performance & Filtering):**
    - Deploy to preview environment (Vercel / Cloudflare).
    - Measure public route with Google Lighthouse: Target Performance score >= 98, FCP < 500ms, and LCP < 1.0s.
    - Click skill badges ("FastAPI", "PyTorch") and verify that project and experience cards filter instantaneously with zero page reloads.
*   **CUJ 2 Verification (Admin Upload & Rollback):**
    - Authenticate via GitHub OAuth on `/admin`. Verify non-whitelisted GitHub accounts receive HTTP 403.
    - In `/admin/projects`, edit a project, upload an architecture image via Cloudflare R2 presigned URL, attach 3 skills, and save.
    - Verify image renders on public project page and cache updates via `revalidateTag`.
    - In `/admin/history`, select the previous version, inspect the visual diff, and click "Rollback". Verify the project page immediately reverts to its original state including restored skill tags.

--------------------------------------------------------------------------------

*Drafted with EGM*
