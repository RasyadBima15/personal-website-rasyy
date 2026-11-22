# Personal Portfolio & Relational CMS Platform

*   **Author:** Rasyad Bimasatya
*   **Status:** Approved
*   **Date:** 2026-11-22

--------------------------------------------------------------------------------

## Overview

A unified full-stack web platform coupling a high-performance, public-facing portfolio with an authenticated administrative Content Management System (CMS). Built specifically to support job applications for Backend and Artificial Intelligence (AI) Engineering positions, the application presents technical credentials, system architectures, production accomplishments, and interactive local AI evaluation to technical recruiters and engineering managers. The administrative portal provides comprehensive CRUD capabilities, relational entity bindings, zero-cost binary asset storage, and publishing controls across eight core professional domain models.

## The Problem

Software engineers seeking Backend and AI Engineering roles face two structural hurdles with personal websites:
1. **Weak Hiring Signal from Standard Templates:** Most portfolio sites are static frontend presentations that do not convey backend architecture, database modeling rigor, or production systems experience. Engineering managers evaluate candidates on their ability to structure relational data, enforce referential integrity, manage state mutations safely, and optimize latency. Furthermore, claiming AI Engineering capability without tangible, working AI artifacts undermines credibility.
2. **Maintenance Friction vs. Third-Party Dependency:** Static markdown portfolios require developer friction (Git commits, local image cropping, redeploys) for minor resume updates, while off-the-shelf headless CMS platforms (Contentful, Sanity, Strapi) scatter content across third-party silos, impose vendor pricing ceilings, and lack bespoke relational linking (e.g., automatically binding projects to skills, certifications, and employment periods).

The solution is a self-contained, unified web platform engineered from first principles: an edge-cached public interface demonstrating backend systems discipline and client-side local AI engineering, backed by an authenticated administrative panel for practical, real-time portfolio management.

## Goals

*   **G1 (Unified Monorepo Architecture):** Maintain public read pages and private administrative CMS routes within a single unified full-stack codebase.
*   **G2 (Relational Data Modeling):** Model and enforce referential integrity across 8 core domain entities (Work Experience, Education, Licenses & Certifications, Projects, Niche Skills, Honors & Awards, Languages, and Organizations & Volunteering) with explicit many-to-many junction bindings between projects, skills, certifications, and experiences.
*   **G3 (Code-Level Versioning & Instant Rollback):** Manage feature releases and application state versioning via Git semantic tags and zero-downtime deployment rollbacks, complemented by soft-delete and publication status flags in the CMS.
*   **G4 (Client-Side Local AI Engineering & Privacy Preservation):** Embed a local semantic search and skill projection engine running `all-MiniLM-L6-v2` via Transformers.js (ONNX/WASM) directly in the recruiter's browser. Hiring managers can paste job descriptions to evaluate cosine similarity against candidate projects with zero external API calls, zero token costs, and 100% data privacy.
*   **G5 (Zero-Cost Storage & Zero Egress):** Provide direct browser-to-object-storage uploads for binary assets (system diagrams, verification documents, images) using Cloudflare R2 presigned URLs with automated staging lifecycle cleanup.
*   **G6 (Sub-50ms Read Latency):** Deliver public portfolio views and project deep dives from edge CDN caches with Incremental Static Regeneration (ISR) and `generateStaticParams()`, bypassing database round-trips for visitors.
*   **G7 (Zero-Cost Infrastructure with VPS Portability):** Deploy to serverless free tiers (Vercel / Cloudflare Pages + Neon Postgres + Cloudflare R2) with zero monthly operating costs, while providing containerized Docker configurations for self-hosted VPS fallback.

## Non-Goals

*   **NG1 (Third-Party Cloud LLM Chatbots in MVP):** An external commercial LLM chatbot (OpenAI/Anthropic) is excluded from the initial release to eliminate billing risks, API latency, and prompt injection vulnerabilities, replaced by deterministic client-side local semantic embeddings.
*   **NG2 (Public Swagger/OpenAPI Execution Playground):** While machine-readable JSON-LD endpoints (`/api/v1/resume.json`) are supported, an interactive public API test console is out of scope.
*   **NG3 (Multi-User RBAC):** Multi-tenant accounts and role delegation are excluded; authentication is strictly restricted to a single site owner.
*   **NG4 (Native Mobile Applications):** No mobile application builds (iOS/Android); responsive web layouts serve all client form factors.
*   **NG5 (In-Browser Dynamic PDF Generation):** Automated PDF resume compilation is deferred to future iterations; manual PDF downloads via static asset links are used.

## Open Questions

*   **Q1**: Should the administrative authentication leverage GitHub OAuth restricted by user ID/email allowlist, or a standalone username/password form backed by Argon2 password hashing?
    *   *Resolution:* GitHub OAuth with strict single-user identity allowlisting (`ADMIN_GITHUB_ID` / `ADMIN_EMAIL`) to prevent credential leakage and eliminate password maintenance.
*   **Q2**: For the public view, should projects support a full-page dedicated route (`/projects/[slug]`) for deep-dive technical case studies, or a modal/drawer overlay on the main single-page landing?
    *   *Resolution:* Hybrid approach—overview cards on the homepage with quick preview triggers, coupled with canonical `/projects/[slug]` routes for deep technical inspection and direct recruiter links.

## Critical User Journeys (CUJs)

### CUJ 1: Technical Hiring Manager Evaluates System & AI Competency
*   **Given**: A hiring manager or recruiter accesses the public URL from Rasyad's resume or job application.
*   **When**: The visitor pastes a job description snippet into the "AI Skill Matcher" or clicks a specific technical skill (e.g., "FastAPI", "PyTorch", "Docker").
*   **Then**: The interface instantly computes cosine similarity locally or isolates related projects, work experiences, and certifications with sub-50ms response latency, displaying architecture diagrams and measurable production impact without transmitting data to external servers.

### CUJ 2: Site Owner Updates Project and Rolls Back Application Versions
*   **Given**: Rasyad logs into `/admin` using authenticated credentials.
*   **When**: He edits an existing Project, uploads a revised architecture diagram, adjusts associated skills, and publishes changes. If an experimental feature or major site revision needs reversal, he invokes an instant rollback via deployment controls or Git tag.
*   **Then**: CMS mutations update database records atomically and purge the edge cache (`revalidateTag`); application rollbacks revert immediately via deployment pipelines with zero relational corruption.

--------------------------------------------------------------------------------

## Technical Plan (Architecture)

### 1. System Architecture Overview

```mermaid
flowchart TD
    subgraph Client ["Client Layer"]
        REC["Recruiter / Hiring Manager"]
        OWNER["Site Owner (Rasyad)"]
        LOCAL_AI["Browser ONNX Runtime\n(all-MiniLM-L6-v2)"]
    end

    subgraph EdgeLayer ["Edge & CDN Layer (Cloudflare / Vercel Edge)"]
        CDN["Edge Cache & Static ISR Asset Cache"]
        AUTH_GUARD["Edge Route Middleware (Encrypted JWT Session)"]
    end

    subgraph AppLayer ["Application Runtime (Next.js 14+ App Router)"]
        RSC["React Server Components (Public Views)"]
        MUTATIONS["Server Actions (src/actions/entities.ts)\n(Zod Validation & In-Action Session Guard)"]
        S3_CLIENT["Presigned S3 Upload Handler (src/lib/r2.ts)"]
    end

    subgraph StorageTier ["Data & Object Storage Tier"]
        DB[("PostgreSQL (Neon Serverless / Docker Local)\n(8 Domain Tables + 4 Junction Tables)")]
        R2["Cloudflare R2 Object Storage\n(Presigned PUT, Direct Streaming)"]
    end

    REC -->|Read Request| CDN
    CDN -->|Cache Hit ~15ms| REC
    CDN -.->|Cache Miss / Stale ISR| RSC
    RSC -->|Drizzle Compiled Query| DB
    REC -->|Local Semantic Search Query| LOCAL_AI
    LOCAL_AI -->|Cosine Similarity Calculation| REC

    OWNER -->|Admin Login / Actions| AUTH_GUARD
    AUTH_GUARD -->|Authenticated Route| MUTATIONS
    MUTATIONS -->|Request Upload URL| S3_CLIENT
    S3_CLIENT -->|Presigned PUT URL| OWNER
    OWNER -->|Direct Binary Stream| R2

    MUTATIONS -->|Atomic DB Transaction| DB
    MUTATIONS -->|revalidateTag('portfolio')| CDN
```

### 2. Data Layer & Relational Schema (Drizzle ORM DDL)

The data layer uses **Drizzle ORM** with PostgreSQL. Primary keys are UUIDs (`gen_random_uuid()`).

```typescript
import { pgTable, uuid, varchar, text, boolean, integer, timestamp, date, jsonb, primaryKey, index, uniqueIndex } from 'drizzle-orm/pg-core';

// 1. Niche Skills
export const nicheSkills = pgTable('niche_skills', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 100 }).notNull().unique(),
  slug: varchar('slug', { length: 100 }).notNull().unique(),
  category: varchar('category', { length: 50 }).notNull(), // 'AI & ML', 'Backend', 'Data', 'DevOps', 'Languages'
  proficiencyLevel: varchar('proficiency_level', { length: 30 }).notNull(), // 'Expert', 'Proficient', 'Familiar'
  embedding: jsonb('embedding').$type<number[]>(), // 384-dimensional vector representation
  displayOrder: integer('display_order').default(0).notNull(),
  isPublished: boolean('is_published').default(true).notNull(),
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
  isPublished: boolean('is_published').default(true).notNull(),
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
  embedding: jsonb('embedding').$type<number[]>(), // 384-dimensional vector representation
  isFeatured: boolean('is_featured').default(false).notNull(),
  isPublished: boolean('is_published').default(true).notNull(),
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
  isPublished: boolean('is_published').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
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
  isPublished: boolean('is_published').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const certificationSkills = pgTable('certification_skills', {
  certificationId: uuid('certification_id').references(() => certifications.id, { onDelete: 'cascade' }).notNull(),
  skillId: uuid('skill_id').references(() => nicheSkills.id, { onDelete: 'cascade' }).notNull(),
}, (t) => ({
  pk: primaryKey({ columns: [t.certificationId, t.skillId] }),
}));

// 6. Honors & Awards
export const honorsAwards = pgTable('honors_awards', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 200 }).notNull(),
  issuer: varchar('issuer', { length: 150 }).notNull(),
  dateAwarded: date('date_awarded').notNull(),
  description: text('description'),
  displayOrder: integer('display_order').default(0).notNull(),
  isPublished: boolean('is_published').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 7. Languages
export const languages = pgTable('languages', {
  id: uuid('id').defaultRandom().primaryKey(),
  language: varchar('language', { length: 100 }).notNull(),
  proficiency: varchar('proficiency', { length: 50 }).notNull(), // 'Native', 'Intermediate', 'Conversational'
  displayOrder: integer('display_order').default(0).notNull(),
  isPublished: boolean('is_published').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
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
  isPublished: boolean('is_published').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
```

### 3. Client-Side Local AI Semantic Matcher (Privacy-First Architecture)

To prove AI engineering capabilities without recurring API expenses, latency overhead, or third-party data transmission:

*   **Model:** `all-MiniLM-L6-v2` (quantized ONNX model, ~23 MB).
*   **Runtime:** Transformers.js (`@xenova/transformers`) running in a Web Worker via WebAssembly.
*   **Lazy Loading & IndexedDB Caching:** The 23 MB model binary is never fetched on initial page load. It is dynamically fetched only when the user opens the "AI Matcher" component and cached permanently in IndexedDB. Subsequent visits incur 0 bytes transfer.
*   **Execution Flow:**
    1. The recruiter pastes job requirements or keywords into the UI.
    2. The local Web Worker extracts feature embeddings from the input text in ~50ms.
    3. The client computes cosine similarity against pre-computed project and skill vectors stored in the page payload.
    4. Projects are re-ordered dynamically based on matching relevance scores.
*   **Privacy Transparency Badge:** The UI displays an explicit indicator: *"100% Client-Side Local AI: Evaluated completely inside your browser using WebAssembly. No resume or job data is ever sent to external cloud servers."*

### 4. Software Release Versioning & Rollback Strategy

Application and feature evolution is managed using established software engineering practices:

*   **Semantic Git Tags:** Every major portfolio iteration or experimental feature addition is tagged in Git (`git tag -a v1.0.0 -m "Initial Launch"`, `git tag -a v2.0.0 -m "Added Local AI Matcher"`).
*   **Deployment Rollback:** Hosting platforms (Vercel / Docker Compose) provide instant, single-click zero-downtime rollback to any prior release image or deployment artifact without database schema corruption.
*   **Content Publishing Controls:** CMS entities include an `isPublished` boolean flag, allowing the site owner to stage, unpublish, or archive projects without deleting historical data.

### 5. Direct Binary Asset Upload Pipeline (Cloudflare R2)

To avoid taxing serverless CPU and memory execution limits with large image transfers:

1. **Client Request:** The admin browser sends asset metadata (`filename`, `mimeType`, `fileSize`) to Server Action `/api/admin/assets/sign-upload`.
2. **Presigned URL Generation:** The server verifies session auth and generates an S3 `PutObjectCommand` signed URL valid for 5 minutes pointing to `uploads/staging/{uploadId}-{cleanFilename}`.
3. **CORS Policy:** Cloudflare R2 bucket is configured with:
   ```json
   [
     {
       "AllowedOrigins": ["https://rasyad.dev", "http://localhost:3000"],
       "AllowedMethods": ["PUT", "GET"],
       "AllowedHeaders": ["*"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```
4. **Staging Promotion & Lifecycle Cleanup:**
   - When the entity form is submitted, the Server Action copies the asset from `uploads/staging/` to `uploads/permanent/{entityType}/{id}-{cleanFilename}`.
   - An automated Cloudflare R2 lifecycle rule purges all objects inside `uploads/staging/` older than 24 hours, preventing orphaned storage accumulation.
5. **Zero Egress CDN Delivery:** Assets are accessed publicly via a custom subdomain routed through Cloudflare CDN with HTTP cache headers set to 1 year immutable.

### 6. Authentication & In-Action Route Guarding

*   **Provider:** Auth.js v5 (NextAuth) configured with GitHub OAuth.
*   **Access Control:** Strict identity allowlisting via environment variable `ADMIN_GITHUB_ID` / `ADMIN_EMAIL`. Any GitHub login not matching this specific identifier is immediately rejected with HTTP 403 Forbidden.
*   **Session Guard Wrapper (`authenticatedAction`):** Server Actions enforce defense-in-depth authorization:
    ```typescript
    export async function authenticatedAction<TInput, TOutput>(
      schema: z.ZodSchema<TInput>,
      input: TInput,
      handler: (data: TInput) => Promise<TOutput>
    ): Promise<TOutput> {
      const session = await auth();
      if (!session?.user?.id || session.user.id !== process.env.ADMIN_GITHUB_ID) {
        throw new Error('Unauthorized');
      }
      const validated = schema.parse(input);
      return handler(validated);
    }
    ```
*   **Edge Middleware:** `src/middleware.ts` guards all `/admin/*` pages to redirect unauthenticated users to login.

### 7. Read Path Performance, Caching & Machine-Readable API

*   **Public Views:** Server-rendered via React Server Components using Next.js Incremental Static Regeneration (ISR).
*   **Static Pre-rendering:** `src/app/projects/[slug]/page.tsx` exports `generateStaticParams()` to pre-render all project case studies at build time, guaranteeing sub-50ms global edge cache hits on first visit.
*   **On-Demand Invalidation:** Every admin creation, update, or deletion executes `revalidateTag('portfolio')`.
*   **Machine-Readable Endpoint (`GET /api/v1/resume.json`):**
    - Exposes structured JSON-LD data matching standard JSON Resume specifications.
    - Cached with `Cache-Control: public, s-maxage=3600, stale-while-revalidate=86400`.
*   **Telemetry Inspector:** Public bottom-right status pill ("⚡ Edge Telemetry: 14ms HIT") expanding into a drawer detailing cache status, database query plan, and architecture specifications.

--------------------------------------------------------------------------------

## Alternatives Considered

### Alternative 1: Commercial LLM Cloud API (OpenAI / Anthropic / Gemini API)

*   **Pros:** High linguistic expressiveness for conversational prompts.
*   **Cons:** Incurs ongoing per-token API costs; introduces cold-start latency; exposes the site to prompt injection attacks; transmits recruiter query data to external commercial cloud servers.
*   **Reason for Rejection:** *Rejected by author:* Replaced with client-side local `all-MiniLM-L6-v2` via Transformers.js. It operates with 100% data privacy, zero API costs, deterministic sub-50ms execution, and showcases modern edge/browser ML engineering.

### Alternative 2: In-Database JSONB Snapshot & Rollback Ledger

*   **Pros:** Granular field-level auditing inside PostgreSQL.
*   **Cons:** High architectural complexity, foreign key deadlocks upon restoring deleted relations, and storage bloat on free-tier database limits.
*   **Reason for Rejection:** *Rejected by author:* Code-level versioning and instant rollbacks are naturally handled by Git semantic release tags and Vercel/Docker deployment rollback controls, while CMS data uses standard soft-deletion and publishing flags.

### Alternative 3: Prisma ORM

*   **Pros:** Mature ecosystem; automated schema generation.
*   **Cons:** Bundles a heavy Rust query engine binary introducing cold-start latency (300ms–1s) in serverless Lambda environments.
*   **Reason for Rejection:** *Rejected by author:* Drizzle ORM provides near-zero runtime overhead, lightning-fast serverless cold starts, and explicit TypeScript SQL syntax.

### Alternative 4: Local Ephemeral Filesystem Storage

*   **Pros:** Simple local file saving.
*   **Cons:** Incompatible with stateless serverless runtimes where local disks are ephemeral and wiped between executions.
*   **Reason for Rejection:** *Rejected by author:* Cloudflare R2 provides zero-egress, S3-compatible, persistent object storage with generous free-tier capacity.

--------------------------------------------------------------------------------

## Non-Functional Requirements

### 1. Security & Privacy
*   **Single-Admin Authentication:** Gated by Auth.js v5 using GitHub OAuth with explicit environment allowlists (`ADMIN_GITHUB_ID` / `ADMIN_EMAIL`).
*   **In-Action Defense-in-Depth:** Every Server Action independently asserts admin identity via `authenticatedAction` before executing database mutations.
*   **Upload Validation:** Presigned URL generation whitelists permitted MIME types (`image/webp`, `image/png`, `image/jpeg`, `application/pdf`) and caps file size at 10 MB.
*   **Input Sanitization:** Rich-text case study Markdown is sanitized using `rehype-sanitize` to strip arbitrary HTML tags and guard against Cross-Site Scripting (XSS).
*   **Local AI Privacy:** No user queries or recruiter input are ever transmitted outside the browser.

### 2. Performance & Latency
*   **Public Edge Latency:** First Contentful Paint (FCP) < 500ms and TTFB < 50ms for public cached routes served globally via Cloudflare CDN / Vercel Edge.
*   **Database Cold-Start Mitigation:** Zero database round-trips for public visitors under steady-state operation due to Incremental Static Regeneration (ISR) and `generateStaticParams()`.
*   **Client Bundle Efficiency:** Public landing pages utilize React Server Components (< 80 KB initial client bundle). The 23 MB AI model is lazy-loaded strictly on demand.

### 3. Reliability, Rollout & Rollback
*   **Atomic Database Migrations:** Schema migrations are strictly managed through Drizzle Kit migration files (`drizzle/migrations/`).
*   **Dual Deployment Target:** Adaptive database pool in `src/db/index.ts` allows immediate execution on both serverless infrastructure (Vercel + Neon) and a containerized standalone VPS (`Dockerfile` + `docker-compose.yml` with local Postgres).

--------------------------------------------------------------------------------

## Detailed Implementation Plan

### Target Files to Create/Modify

#### 1. Configuration & Tooling Files
*   **`package.json`** (*Create*)
    *   **Scope:** Project manifest defining:
        - `dependencies`: `next`, `react`, `react-dom`, `drizzle-orm`, `postgres`, `@neondatabase/serverless`, `next-auth`, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `zod`, `tailwind-merge`, `clsx`, `lucide-react`, `rehype-sanitize`, `react-markdown`, `@xenova/transformers`.
        - `devDependencies`: `typescript`, `@types/node`, `@types/react`, `drizzle-kit`, `vitest`, `eslint`, `tailwindcss`, `postcss`.
*   **`tsconfig.json`** (*Create*)
    *   **Scope:** TypeScript configuration with strict mode enabled and path alias `@/*` mapped to `./src/*`.
*   **`next.config.mjs`** (*Create*)
    *   **Scope:** Next.js configuration enabling remote image patterns for Cloudflare R2, standalone output mode for Docker, and security headers.
*   **`tailwind.config.ts` & `postcss.config.mjs`** (*Create*)
    *   **Scope:** Styling configuration with high-contrast dark theme presets and typography plugins.
*   **`drizzle.config.ts`** (*Create*)
    *   **Scope:** Drizzle Kit configuration defining schema path (`src/db/schema.ts`), output migrations folder (`drizzle/migrations/`), and PostgreSQL dialect.
*   **`.env.example`** (*Create*)
    *   **Scope:** Template environment variable documentation specifying `DATABASE_URL`, `AUTH_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `ADMIN_GITHUB_ID`, `ADMIN_EMAIL`, `ADMIN_DEV_BYPASS_SECRET`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, and `NEXT_PUBLIC_R2_PUBLIC_URL`.
*   **`Dockerfile` & `docker-compose.yml`** (*Create*)
    *   **Scope:** Multi-stage production container build (Next.js standalone server) paired with local PostgreSQL and Caddy reverse proxy for automatic TLS certificates on self-hosted VPS deployments.

#### 2. Data Access Layer & Business Logic (`src/db/` & `src/lib/`)
*   **`src/db/index.ts`** (*Create*)
    *   **Scope:** Adaptive database connection pool inspecting `DATABASE_URL`: initializing `@neondatabase/serverless` for Neon cloud deployment, and automatically using `postgres-js` when running locally or in Docker Compose.
*   **`src/db/schema.ts`** (*Create*)
    *   **Scope:** Complete DDL schema defining 8 domain tables (`niche_skills`, `work_experiences`, `projects`, `education`, `certifications`, `honors_awards`, `languages`, `organizations`) and 4 junction tables (`project_skills`, `experience_skills`, `project_experiences`, `certification_skills`). Includes `updatedAt`, `isPublished`, and `embedding` fields.
*   **`src/db/seed.ts`** (*Create*)
    *   **Scope:** Automated database seeder pre-populating Rasyad Bimasatya's historical CV data with pre-computed 384-dimensional vector embeddings for all projects and skills.
*   **`src/lib/auth.ts`** (*Create*)
    *   **Scope:** Auth.js v5 initialization with GitHub OAuth provider, allowlist identity check, and export of the `authenticatedAction` wrapper for Server Actions.
*   **`src/lib/r2.ts`** (*Create*)
    *   **Scope:** Cloudflare R2 S3 client wrapper exposing `generatePresignedUploadUrl(filename, mimeType)` with MIME validation, staging prefix generation, and promotion helper `promoteStagingAsset(stagingKey, permanentKey)`.
*   **`src/lib/embeddings.ts`** (*Create*)
    *   **Scope:** Vector math utilities for normalizing float arrays and calculating in-browser cosine similarity.
*   **`src/lib/validations.ts`** (*Create*)
    *   **Scope:** Zod schemas for all 8 entities, validating required string lengths, date ranges, URL patterns, and junction foreign key arrays.
*   **`src/config/entities.ts`** (*Create*)
    *   **Scope:** Central typed configuration mapping admin route slugs (`projects`, `experiences`, `skills`, etc.) to Drizzle schemas, display labels, and validation rules.

#### 3. Mutation Layer (Server Actions: `src/actions/`)
*   **`src/actions/entities.ts`** (*Create*)
    *   **Scope:** Authenticated Server Actions for CRUD operations across all 8 domain models, asserting session identity via `authenticatedAction`, managing relational junction inserts/deletions atomically, and purging edge caches via `revalidateTag('portfolio')`.

#### 4. Application Routing & Middleware (`src/app/` & `src/middleware.ts`)
*   **`src/middleware.ts`** (*Create*)
    *   **Scope:** Edge middleware verifying active session token cookies on all `/admin/*` routes, redirecting unauthenticated requests to login.
*   **`src/app/layout.tsx`** (*Create*)
    *   **Scope:** Root layout containing global styles, fonts, metadata tags (OpenGraph, Twitter card, canonical URL), and viewport settings.
*   **`src/app/page.tsx`** (*Create*)
    *   **Scope:** Public portfolio view rendered via React Server Components with ISR; orchestrates Hero, AI Semantic Matcher, Skills filter, Experience timeline, Project showcase, and Certification grids.
*   **`src/app/projects/[slug]/page.tsx`** (*Create*)
    *   **Scope:** Dedicated deep-dive project case study page with `generateStaticParams()` pre-rendering, rendering sanitized Markdown, architecture blueprints, live metrics, and associated skills/experiences.
*   **`src/app/api/v1/resume.json/route.ts`** (*Create*)
    *   **Scope:** Public machine-readable JSON-LD endpoint serving structured CV data matching standard resume JSON schemas with HTTP edge caching headers.
*   **`src/app/api/admin/assets/sign-upload/route.ts`** (*Create*)
    *   **Scope:** Authenticated POST route generating Cloudflare R2 presigned PUT URLs for staging client-side uploads.
*   **`src/app/error.tsx`, `src/app/loading.tsx`, `src/app/not-found.tsx`** (*Create*)
    *   **Scope:** UI boundary fallback screens for error catching, route loading, and 404 handling.

#### 5. UI Components (`src/components/`)
*   **`src/components/public/hero.tsx`** (*Create*)
    *   **Scope:** Executive summary presentation, direct resume download CTA, LinkedIn/GitHub links, and status badge.
*   **`src/components/public/semantic-search.tsx`** (*Create*)
    *   **Scope:** Local AI Matcher component with dynamic Transformers.js ONNX WebAssembly loading, input textarea for job description matching, instant cosine similarity ranking, and privacy transparency badge.
*   **`src/components/public/skill-filter.tsx`** (*Create*)
    *   **Scope:** Client component allowing instantaneous cross-filtering of displayed projects, experiences, and certifications when skills are clicked.
*   **`src/components/public/telemetry-drawer.tsx`** (*Create*)
    *   **Scope:** System architecture drawer showing edge cache status (`HIT`/`MISS`), server response latency, database engine details, and schema overview for technical hiring managers.
*   **`src/components/admin/file-uploader.tsx`** (*Create*)
    *   **Scope:** Accessible drag-and-drop file upload UI with direct streaming to Cloudflare R2 and upload progress bar.
*   **`src/components/admin/relational-combobox.tsx`** (*Create*)
    *   **Scope:** Searchable asynchronous multi-select combobox for binding M:N relations (e.g. linking skills to a project) with inline entity creation.

#### 6. Admin CMS Pages (`src/app/admin/`)
*   **`src/app/admin/layout.tsx`** (*Create*)
    *   **Scope:** Admin portal layout with responsive sidebar navigation across all 8 modules and publishing controls.
*   **`src/app/admin/page.tsx`** (*Create*)
    *   **Scope:** CMS dashboard home showing total entity counts, recent updates, and storage health.
*   **`src/app/admin/[entity]/page.tsx`** (*Create*)
    *   **Scope:** Dedicated CRUD management views for each of the 8 domain models (`projects`, `experiences`, `skills`, `education`, `certifications`, `awards`, `languages`, `organizations`).

#### 7. Automated Testing Suite (`tests/`)
*   **`tests/unit/embeddings.test.ts`** (*Create*)
    *   **Scope:** Unit test suite validating vector normalization and cosine similarity calculation accuracy against known embedding vectors.
*   **`tests/unit/validations.test.ts`** (*Create*)
    *   **Scope:** Zod schema validation tests verifying that malformed payloads, invalid URLs, and corrupt date ranges are safely rejected before hitting the database.
*   **`tests/unit/auth.test.ts`** (*Create*)
    *   **Scope:** Unit test validating that `authenticatedAction` rejects unauthenticated invocations with an explicit Unauthorized error.

--------------------------------------------------------------------------------

## Verification Plan

### 1. Build & Static Analysis
*   **TypeScript Compilation:** Execute `npm run build` or `npx tsc --noEmit` ensuring zero type errors across Server Actions, Drizzle schemas, and React components.
*   **Linting & Formatting:** Execute `npm run lint` with ESLint verifying no unused imports, strict accessibility checks, and hook rule compliance.

### 2. Database & Migration Validation
*   **Migration Generation & Push:** Run `npx drizzle-kit generate` followed by `npx drizzle-kit migrate` (or push) against a local/test Postgres instance to confirm error-free DDL application.
*   **Seeding Verification:** Execute `npm run db:seed` and verify that all 8 models and 4 junction tables are correctly populated with Rasyad's profile data and pre-computed embeddings.

### 3. Automated Unit Testing
*   **Test Command:** Execute `npm test` using Vitest.
*   **Test Cases Verified:**
    - `test_cosine_similarity`: Verifies that cosine similarity between identical vectors yields 1.0, and orthogonal vectors yield 0.0.
    - `test_authenticated_action`: Verifies that unauthorized invocations of Server Actions throw an explicit authorization error.
    - `test_zod_validations`: Verifies that malformed slugs, missing titles, and invalid date ranges throw actionable validation errors.

### 4. End-to-End Workflow Verification
*   **CUJ 1 Verification (Public Performance, Filtering & Local AI):**
    - Deploy to preview environment (Vercel / Cloudflare).
    - Measure public route with Google Lighthouse: Target Performance score >= 98, FCP < 500ms, and LCP < 1.0s.
    - Click skill badges ("FastAPI", "PyTorch") and verify that project, experience, and certification cards filter instantaneously.
    - Open the Local AI Matcher, paste a sample job description, and verify that relevant AI/backend projects are ranked to the top with matching similarity scores without network calls to external APIs.
*   **CUJ 2 Verification (Admin Upload & Deployment Rollback):**
    - Authenticate via GitHub OAuth on `/admin`. Verify non-whitelisted GitHub accounts receive HTTP 403.
    - In `/admin/projects`, edit a project, upload an architecture image via Cloudflare R2 presigned URL, attach 3 skills, and save.
    - Verify image renders on public project page and cache updates via `revalidateTag`.
    - Verify Git release tags (`git tag v1.0.0`) and instant deployment rollback functionality.

--------------------------------------------------------------------------------

*Drafted with EGM*
