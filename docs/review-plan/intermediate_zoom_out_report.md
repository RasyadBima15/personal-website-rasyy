# Goldfish Review Report: Intermediate Zoom Out Review

**Target:** `docs/designs/personal-portfolio-cms.md` (`Lines 1-472`)
**Reviewer:** `egm-zoom-out`
**Status:** Completed

## Reviewer Status

| Reviewer | Status |
| --- | --- |
| `egm-zoom-out` | completed |

## Severity Breakdown
* 🔴 **Blocker**: 3
* 🟡 **Major**: 5
* 🟢 **Nit**: 2
* **Total Prioritized Findings**: 10

---

## Prioritized Findings (Blockers -> Major -> Nits)

### 1. Strategic Dissonance & Complete AI Systems Void in AI Candidate Showcase - Severity: Blocker
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Lines 9-11`, `Lines 22-29`, `Lines 31-36` (Non-Goal NG1), `Lines 105-251` (DDL Schema), `Lines 357-438` (Implementation Plan)
* **Discrepancy Description**: The document establishes that the platform is engineered *"specifically to support job applications for Backend and Artificial Intelligence (AI) Engineering positions"*. However, the technical specification contains zero AI/ML architecture components, inference pipelines, embeddings, or evaluation artifacts. In fact, Non-Goal NG1 explicitly excludes AI chat agents without providing any substitute AI engineering artifact. For an engineering manager evaluating AI engineering qualifications, the platform appears purely as a standard CRUD web application, failing its foundational career signaling goal.
* **Rationale & Recommendation**: 
  * *Systemic Trade-Off*: An interactive conversational LLM agent incurs token costs, flaky cold-start latency, and prompt injection risks. However, omitting all AI engineering elements destroys candidate credibility for AI roles.
  * *Architectural Recommendation*: Resolve the trade-off by introducing a **Pre-Computed Semantic Similarity & Concept Projection Engine**:
    1. Pre-compute dense embeddings (e.g. 384-dimensional `all-MiniLM-L6-v2` or OpenAI `text-embedding-3-small`) offline for all projects, research papers, and niche skills.
    2. Store vector representations in `projects` (either via `pgvector` extension in Neon or as offline serialized float arrays in JSONB).
    3. Expose a zero-cost, deterministic recruiter interface on the public site where hiring managers can paste arbitrary job description text or technical keywords to instantly compute cosine similarity scores in-browser (<5ms, zero API cost, deterministic, 100% offline-ready).

### 2. Transactional Failure & Foreign Key Deadlock in Historical Snapshot Rollback - Severity: Blocker
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Lines 272-283` (Section 3: Atomic Forward Rollback Algorithm) & `Lines 156-177` (Junction Table Constraints)
* **Discrepancy Description**: The forward rollback algorithm specifies a destructive junction delete-and-reinsert sequence:
  1. `UPDATE projects SET ...`
  2. `DELETE FROM project_skills WHERE project_id = $id`
  3. `INSERT INTO project_skills (project_id, skill_id) VALUES ...`
  This logic introduces two fatal failure modes:
  a) **Resurrection of Deleted Entities Fails**: If an entity was deleted (`action = 'DELETE'`), its row no longer exists in `projects`. Running `UPDATE projects` updates 0 rows, silently failing to resurrect the deleted record.
  b) **Foreign Key Constraint Crash on Orphaned Relations**: If a skill or experience referenced in `snapshot.skill_ids` was deleted from `niche_skills` in the intervening period between snapshot capture and rollback, step 3 attempts to insert non-existent foreign keys, immediately triggering a PostgreSQL Foreign Key Violation (`23503`) and crashing the entire transaction.
* **Rationale & Recommendation**: 
  * *Systemic Simplicity & Safety*: Rollback operations must be resilient to schema and data evolution over time.
  * *Architectural Recommendation*:
    1. Replace `UPDATE root_table` with an idempotent upsert (`INSERT INTO ... ON CONFLICT (id) DO UPDATE ...`) to allow seamless resurrection of deleted entities.
    2. Before re-inserting junction rows, sanitize junction IDs against existing foreign keys via `WHERE skill_id IN (SELECT id FROM niche_skills)`, pruning dangling references and emitting a structured warning rather than crashing the transaction.

### 3. Authorization Vulnerability: Server Actions Bypass Edge Middleware Path Guarding - Severity: Blocker
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Lines 72-74`, `Lines 93-94` (Mermaid Architecture), `Lines 299-300` (Auth Guarding), `Lines 396-397` (`src/middleware.ts`)
* **Discrepancy Description**: The architecture relies on `src/middleware.ts` running at the edge to protect `/admin/*` routes (`AUTH_GUARD`). However, in Next.js App Router, Server Actions are exposed as standalone POST entry points that can be invoked directly by HTTP clients without navigating to `/admin/*`. If Server Actions (`src/actions/*`) rely solely on edge middleware path matching (`matcher: ['/admin/:path*']`) rather than asserting session identity inside every action body, an unauthenticated attacker can invoke administrative mutations and rollback endpoints directly by posting action IDs.
* **Rationale & Recommendation**: 
  * *Security Architecture Integrity*: Edge middleware is a route-level UX redirect helper, not an authoritative security boundary for Next.js Server Actions.
  * *Architectural Recommendation*: Explicitly document and enforce defense-in-depth authorization:
    1. Implement an `authenticatedAction` wrapper utility using `next-auth/auth` that verifies `session?.user?.id === process.env.ADMIN_GITHUB_ID` inside every Server Action before executing database mutations.
    2. Maintain middleware route matching as an auxiliary layer for fast page-level redirects.

### 4. Cache Synchronization Disconnect Between Next.js `revalidateTag` and Cloudflare CDN - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Lines 70-73`, `Lines 102` (System Diagram), `Lines 282`, `Lines 304-306` (Caching Strategy)
* **Discrepancy Description**: The system diagram illustrates `ACTIONS -->|revalidateTag('portfolio')| CDN`. However, `revalidateTag('portfolio')` is an internal Next.js server-side cache invalidation primitive. It purges Vercel/Node Data Caches, but does NOT invalidate external Cloudflare CDN edge caches unless an explicit Cloudflare Cache Purge API call is made. If public cached HTML/JSON responses are served with long edge TTLs (`s-maxage`), updates made by the admin in the CMS will not appear on the public site until the CDN TTL expires, directly breaking the instant publication promise.
* **Rationale & Recommendation**: 
  * *Systemic Coherence*: The caching tier must clearly define where edge TTLs terminate.
  * *Architectural Recommendation*: 
    1. Clarify the CDN caching contract: configure public responses with `Cache-Control: public, s-maxage=60, stale-while-revalidate=3600` so Cloudflare automatically revalidates with origin on a 60-second window; OR
    2. Introduce a Cloudflare API client helper in Server Actions that calls `POST https://api.cloudflare.com/client/v4/zones/{zone_id}/purge_cache` with tags/URLs upon publishing.

### 5. Dual-Deployment Incompatibility: Serverless Neon Driver vs. Standalone Container PostgreSQL Driver - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Lines 28` (Goal G6), `Lines 83`, `Lines 353`, `Lines 362-363`, `Lines 374-375` (`Dockerfile` & `docker-compose.yml`), `Lines 378-380` (`src/db/index.ts`)
* **Discrepancy Description**: Goal G6 and Section 3 specify seamless dual deployment across serverless free tiers (Neon + Vercel) and standalone containerized VPS (`docker-compose.yml` with local Postgres). However, `src/db/index.ts` is scoped with `@neondatabase/serverless`. Neon's serverless driver communicates over WebSockets and custom HTTP proxy endpoints designed specifically for Neon's infrastructure; it fails when connected directly to a standard `postgres:16-alpine` container running inside Docker Compose.
* **Rationale & Recommendation**: 
  * *Systemic Simplicity & Portability*: Dual-target architecture must not require code refactoring to toggle environments.
  * *Architectural Recommendation*: Abstract the database connection in `src/db/index.ts` to inspect the connection protocol:
    ```typescript
    import { drizzle } from 'drizzle-orm/postgres-js';
    import postgres from 'postgres';
    import { Pool } from '@neondatabase/serverless';
    import { drizzle as drizzleNeon } from 'drizzle-orm/neon-serverless';

    export const db = process.env.DATABASE_URL?.includes('neon.tech')
      ? drizzleNeon(new Pool({ connectionString: process.env.DATABASE_URL }))
      : drizzle(postgres(process.env.DATABASE_URL!));
    ```
    This guarantees zero runtime friction when running `docker compose up` locally or on a VPS.

### 6. Audit Ledger Immutability Violation via Destructive Snapshot Pruning - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Line 25` (Goal G3), `Line 246`, `Line 281` (Rollback Algorithm step 2.8), `Line 435`
* **Discrepancy Description**: Goal G3 asserts "Forensic Auditability & Rollback" with "immutable JSONB state snapshots", yet step 2.8 of the rollback algorithm dictates: *"if snapshot count for entity_id > 20, prune oldest snapshot versions"*. Destructively deleting historical snapshots violates audit immutability, breaks cryptographic provenance, and leaves `restoredFromVersion` pointing to deleted snapshot IDs.
* **Rationale & Recommendation**: 
  * *Architectural Integrity*: Free-tier storage constraints (Neon 0.5 GB) must not be solved by destroying audit compliance.
  * *Architectural Recommendation*: Implement **Tiered Snapshot Cold Archival**:
    1. Maintain the 20 most recent operational snapshots in Neon Postgres for instant sub-second UI diffing and quick rollbacks.
    2. When snapshot count exceeds 20, export older snapshots to Cloudflare R2 as compressed NDJSON objects (`archives/snapshots/{entityType}/{entityId}.ndjson.gz`).
    3. This maintains 100% forensic ledger immutability in zero-cost R2 while keeping PostgreSQL database footprint well under free-tier limits.

### 7. Direct-to-R2 Upload Vulnerabilities: Stored XSS, Missing CORS, and Orphaned Storage Leaks - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Lines 284-294` (Section 4: Direct Binary Asset Upload Pipeline)
* **Discrepancy Description**: The presigned URL upload pipeline presents three systemic flaws:
  1. **Stored XSS Risk via Media Domain**: Browsers streaming directly to R2 bypass server-side byte/magic-number inspection. If an attacker or compromised session uploads an SVG/HTML file masquerading as `image/webp` or `application/pdf`, serving it from `assets.domain.com` without forced download headers (`Content-Disposition: attachment` or strict CSP) creates Stored XSS risks.
  2. **Missing CORS Configuration**: Direct browser-to-R2 `fetch(signedUrl, { method: 'PUT', body: file })` fails unless R2 CORS rules (`AllowedOrigins`, `AllowedHeaders: ["*"]`, `AllowedMethods: ["PUT"]`) are explicitly configured.
  3. **Orphaned Storage Accumulation**: If a user uploads an asset but cancels the form, or updates an image later, abandoned objects remain indefinitely in R2 with no garbage collection.
* **Rationale & Recommendation**: 
  * *Systemic Cleanliness*: Cloud storage must have lifecycle hygiene and defense-in-depth asset guarding.
  * *Architectural Recommendation*: 
    1. Define Cloudflare R2 bucket CORS policies explicitly in `docs/designs/personal-portfolio-cms.md`.
    2. Configure Cloudflare custom domain transform rules to attach `Content-Security-Policy: default-src 'none'; sandbox` and `X-Content-Type-Options: nosniff` on asset delivery.
    3. Adopt a staging prefix workflow (`uploads/staging/`) with an automated R2 lifecycle policy purging unpromoted objects after 24 hours.

### 8. Unmitigated Serverless Compute Suspension (Cold Starts) Violates Sub-50ms Read SLA - Severity: Major
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Line 27` (Goal G5), `Lines 88-92`, `Lines 347-349` (Performance Requirements)
* **Discrepancy Description**: Goal G5 promises sub-50ms read latency across the platform. While the root homepage `/` is cached via ISR, uncached deep paths (such as direct recruiter links to newly published `/projects/[slug]` or dynamic `/api/v1/resume.json`) will query Neon Postgres. Neon Serverless suspends compute after 5 minutes of inactivity; resuming compute introduces a cold start of 500ms–1500ms, immediately breaching the sub-50ms SLA during live recruiter visits.
* **Rationale & Recommendation**: 
  * *Recruiter Evaluation Reality*: Technical hiring managers test direct URLs from CVs and inspect real-time network tabs.
  * *Architectural Recommendation*: 
    1. In `src/app/projects/[slug]/page.tsx`, mandate `generateStaticParams()` to pre-render all project slugs at build time, ensuring 100% edge cache hits.
    2. Add a scheduled GitHub Action cron job (`*/5 * * * *`) during active job application phases to execute a light health check ping against Neon, keeping compute warm with zero developer effort.

### 9. Multi-Environment GitHub OAuth Callback Domain Limitation - Severity: Nit
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Lines 295-300`, `Lines 384-385`
* **Discrepancy Description**: Standard GitHub OAuth applications only support a single authorization callback URL. Vercel and Cloudflare Pages generate unique preview URLs for every pull request branch (`*-preview.vercel.app`), preventing the site owner from logging into `/admin` to verify CMS functionality on staging/preview builds.
* **Rationale & Recommendation**: 
  * *Developer Ergonomics*: Support `ADMIN_DEV_BYPASS_TOKEN` strictly enabled in non-production environments (`NODE_ENV !== 'production'`) or provide guidance on configuring a secondary staging GitHub OAuth App.

### 10. Bidirectional Junction Inconsistency in Work Experience Rollback Engine - Severity: Nit
* **Reviewer Lens:** `egm-zoom-out`
* **Affected Scope:** `Lines 156-176` (Junction Tables) & `Lines 272-282` (Rollback Algorithm)
* **Discrepancy Description**: The rollback algorithm in Section 3 details the restoration flow exclusively for `projects` (`project_skills`, `project_experiences`). It leaves undefined how `work_experiences` restorations synchronize their associated junction tables (`experience_skills` and reverse `project_experiences`), creating ambiguity for developers implementing the generic `restoreSnapshot` function.
* **Rationale & Recommendation**: 
  * *Clarity & Consistency*: Explicitly document the junction dispatch table in `src/lib/snapshots.ts`:
    - `projects` -> synchronizes `project_skills` and `project_experiences`.
    - `work_experiences` -> synchronizes `experience_skills` and `project_experiences`.
