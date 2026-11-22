# Goldfish Annotated Review Report

**Target:** `docs/designs/personal-portfolio-cms.md` (`Lines 1-472`)
**Status:** resolved

## Prioritized Findings & AI Suggestions

### 1. Complete Omission of Mutation Server Actions from File Manifest [`egm-implementation-readiness`] - Severity: Blocker
*   **Affected Scope:** [Lines 357-438](docs/designs/personal-portfolio-cms.md#L357-L438) (Section: Target Files to Create/Modify)
*   **Discrepancy Description:** The architecture diagram and workflows establish Next.js Server Actions as the mutation layer, but no action files or folders are declared in the implementation file manifest.
*   **Rationale:** Developers require an explicit file blueprint defining where CRUD mutations, snapshot recordings, and cache invalidation logic are implemented.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:** Adding dedicated Server Action files clarifies code organization and aligns the implementation plan with the architecture specification.
*   ***Proposed Edit:***
    *   Location: `docs/designs/personal-portfolio-cms.md` under `Target Files to Create/Modify`
    *   Change: Add a new section `#### 3. Mutation Layer (Server Actions: src/actions/)` declaring:
        - `src/actions/entities.ts` (CRUD Server Actions with Zod validation, transactional snapshots, and `revalidateTag`)
        - `src/actions/snapshots.ts` (Rollback trigger action and historical inspection)

---

### 2. Server Actions Edge Middleware Authorization Bypass & Missing In-Action Session Guard [`egm-implementation-readiness`] - Severity: Blocker
*   **Affected Scope:** [Lines 384-385](docs/designs/personal-portfolio-cms.md#L384-L385) (`src/lib/auth.ts`) & [Lines 396-397](docs/designs/personal-portfolio-cms.md#L396-L397) (`src/middleware.ts`)
*   **Discrepancy Description:** Edge middleware path matching does not protect Next.js Server Actions when invoked directly via HTTP POST entry points without navigating to `/admin/*`.
*   **Rationale:** Security boundaries must be enforced inside Server Action handlers via session identity verification.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:** Exporting an `authenticatedAction` wrapper in `src/lib/auth.ts` provides authoritative defense-in-depth protection.
*   ***Proposed Edit:***
    *   Location: `docs/designs/personal-portfolio-cms.md` under `src/lib/auth.ts`
    *   Change: Specify export of `authenticatedAction<TInput, TOutput>(schema, handler)` that verifies `session?.user?.id === process.env.ADMIN_GITHUB_ID` before executing action logic.

---

### 3. Total Absence of AI Engineering Artifacts in Implementation & Verification Plans [`egm-implementation-readiness`] - Severity: Blocker
*   **Affected Scope:** [Lines 9-11](docs/designs/personal-portfolio-cms.md#L9-L11), [Lines 357-438](docs/designs/personal-portfolio-cms.md#L357-L438), [Lines 441-469](docs/designs/personal-portfolio-cms.md#L441-L469)
*   **Discrepancy Description:** The platform claims to showcase AI Engineering competencies, yet contains zero vector schemas, embedding pipelines, or model evaluation features in its plan.
*   **Rationale:** Concrete AI engineering artifacts are essential to substantiate career claims for AI Engineering positions.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:** A Pre-Computed Semantic Similarity & Concept Projection Engine solves this without runtime API costs, prompt injection risks, or flaky latencies.
*   ***Proposed Edit:***
    *   Location: `docs/designs/personal-portfolio-cms.md` in Data Layer, Target Files, and Verification Plan
    *   Change:
        - Add `src/lib/embeddings.ts` for computing dense vector representations.
        - Add embedding float array storage in `src/db/schema.ts` (`projects` and `niche_skills`).
        - Add `src/components/public/semantic-search.tsx` allowing recruiters to paste job description criteria to compute instant in-browser cosine similarity rankings.
        - Add `tests/unit/embeddings.test.ts` to verify embedding similarity calculations.

---

### 4. Dual-Deployment Driver Incompatibility Between Serverless Neon and Standalone VPS Docker [`egm-codebase-details`] - Severity: Major
*   **Affected Scope:** [Lines 378-380](docs/designs/personal-portfolio-cms.md#L378-L380) (`src/db/index.ts`)
*   **Discrepancy Description:** The driver `@neondatabase/serverless` fails when connected directly to standard PostgreSQL running in Docker Compose.
*   **Rationale:** The database connection must adapt to the deployment target without requiring code modifications.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:** Inspecting the `DATABASE_URL` protocol string allows seamless automatic switching between Neon WebSockets and `postgres-js`.
*   ***Proposed Edit:***
    *   Location: `docs/designs/personal-portfolio-cms.md` under `src/db/index.ts`
    *   Change: Specify conditional initialization using `postgres` for Docker Compose / standard Postgres and `@neondatabase/serverless` when `DATABASE_URL` contains `neon.tech`.

---

### 5. Foreign Key Deadlock & Deleted Entity Failure in Snapshot Rollback Engine [`egm-design`] - Severity: Major
*   **Affected Scope:** [Lines 272-283](docs/designs/personal-portfolio-cms.md#L272-L283) (Section 3: Rollback Algorithm) & [Lines 389-393](docs/designs/personal-portfolio-cms.md#L389-L393) (`src/lib/snapshots.ts`)
*   **Discrepancy Description:** Executing `UPDATE` fails to restore deleted entities, and inserting junction IDs crashes with FK constraint violations if referenced skills were deleted.
*   **Rationale:** Rollbacks must be idempotent, atomic, and resilient against historical data pruning.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:** Idempotent upsert (`ON CONFLICT (id) DO UPDATE`) restores deleted rows, and filtering IDs against active foreign keys prevents constraint crashes.
*   ***Proposed Edit:***
    *   Location: `docs/designs/personal-portfolio-cms.md` in Section 3 and `src/lib/snapshots.ts`
    *   Change: Document upsert restoration and junction ID sanitization (`WHERE id IN (SELECT id FROM niche_skills)`).

---

### 6. CUJ 1 Cross-Filtering Alignment Across Schema and Components [`egm-comprehension`] - Severity: Major
*   **Affected Scope:** [Lines 49-50](docs/designs/personal-portfolio-cms.md#L49-L50) (CUJ 1), [Lines 193-204](docs/designs/personal-portfolio-cms.md#L193-L204) (Certifications DDL), [Lines 412-413](docs/designs/personal-portfolio-cms.md#L412-L413) (`skill-filter.tsx`)
*   **Discrepancy Description:** CUJ 1 states filtering isolates certifications, but `certifications` has no junction binding to `niche_skills`.
*   **Rationale:** The data schema must reflect the filtering capabilities promised in the critical user journeys.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:** Adding `certification_skills` junction table formalizes credential skill verification and satisfies CUJ 1.
*   ***Proposed Edit:***
    *   Location: `docs/designs/personal-portfolio-cms.md` under Section 2 Junction Models and Target Files
    *   Change: Add `certificationSkills` junction table binding `certifications.id` and `niche_skills.id`.

---

### 7. Missing `generateStaticParams` for `/projects/[slug]` Violates Sub-50ms SLA [`egm-codebase-details`] - Severity: Major
*   **Affected Scope:** [Lines 402-403](docs/designs/personal-portfolio-cms.md#L402-L403) (`src/app/projects/[slug]/page.tsx`)
*   **Discrepancy Description:** Omitting `generateStaticParams()` triggers on-demand server rendering and incurs Neon cold-start delays (up to 1.5s) on initial recruiter visits.
*   **Rationale:** Deep-dive case studies must be pre-rendered at build time for sub-50ms global edge cache delivery.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:** Mandating `generateStaticParams()` guarantees pre-rendered static HTML/JSON across all project slugs.
*   ***Proposed Edit:***
    *   Location: `docs/designs/personal-portfolio-cms.md` under `src/app/projects/[slug]/page.tsx`
    *   Change: Add requirement for `generateStaticParams()` pre-rendering.

---

### 8. Cloudflare R2 CORS Configuration & Staging Lifecycle Policy [`egm-implementation-readiness`] - Severity: Major
*   **Affected Scope:** [Lines 284-294](docs/designs/personal-portfolio-cms.md#L284-L294), [Lines 386-387](docs/designs/personal-portfolio-cms.md#L386-L387)
*   **Discrepancy Description:** Direct browser PUT requests fail without explicit CORS rules on R2, and cancelled uploads leave orphaned binary assets permanently in storage.
*   **Rationale:** Object storage requires CORS enablement and automated staging cleanup.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:** Documenting CORS headers and a 24-hour staging bucket lifecycle policy resolves browser transfer blocks and storage leaks.
*   ***Proposed Edit:***
    *   Location: `docs/designs/personal-portfolio-cms.md` under Section 4 and `src/lib/r2.ts`
    *   Change: Add explicit CORS specification and two-phase staging promotion workflow (`uploads/staging/` -> `uploads/permanent/`).

---

### 9. Missing Target Files for Entity Mapping Config, Loading & Error Boundaries [`egm-codebase-details`] - Severity: Major
*   **Affected Scope:** [Lines 395-432](docs/designs/personal-portfolio-cms.md#L395-L432)
*   **Discrepancy Description:** Admin dynamic routes require typed mapping configuration between URL slugs and Drizzle schemas, and Next.js applications need error/loading boundaries.
*   **Rationale:** Route dispatchers require typed mapping contracts to prevent unhandled runtime errors.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:** Adding `src/config/entities.ts`, `src/app/error.tsx`, and `src/app/loading.tsx` ensures predictable UI state handling.
*   ***Proposed Edit:***
    *   Location: `docs/designs/personal-portfolio-cms.md` under Target Files
    *   Change: Add `src/config/entities.ts`, `src/app/error.tsx`, and `src/app/loading.tsx`.

---

### 10. Missing Tooling, Dependencies, and Environment Variables [`egm-codebase-details`] - Severity: Nit
*   **Affected Scope:** [Lines 362-373](docs/designs/personal-portfolio-cms.md#L362-L373) (`package.json`, `.env.example`)
*   **Discrepancy Description:** `drizzle-kit`, `vitest`, `eslint`, and `ADMIN_DEV_BYPASS_SECRET` are referenced in testing and configuration plans but omitted from manifests.
*   **Rationale:** Developer onboarding and CI/CD pipelines require complete manifests.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:** Declaring all dependencies and environment variables ensures seamless build and test execution.
*   ***Proposed Edit:***
    *   Location: `docs/designs/personal-portfolio-cms.md` under `package.json` and `.env.example`
    *   Change: Add `drizzle-kit`, `vitest`, `eslint`, and `ADMIN_DEV_BYPASS_SECRET`.
