# Goldfish Review Report: Comprehension Test

**Target:** `docs/designs/personal-portfolio-cms.md` (`Lines 1-472`)
**Reviewer:** `egm-comprehension`
**Status:** Completed

---

### What this proposes
The document proposes a unified, full-stack web platform built with Next.js 14+ App Router, Drizzle ORM, Neon Serverless PostgreSQL, and Cloudflare R2 that couples an edge-cached public portfolio with an authenticated single-tenant Content Management System (CMS). The platform models eight core professional domain entities with relational junction bindings across projects, work experiences, and skills, serving public visitors with sub-50ms latency using Incremental Static Regeneration (ISR). For the administrator, it provides single-user GitHub OAuth gating, direct-to-R2 presigned binary asset uploads, and an append-only JSONB snapshot audit ledger that supports atomic, non-destructive forward rollbacks.

### How the existing system works, per this document
According to the document, the author currently lacks a unified custom CMS and relies on common industry paradigms: static markdown portfolios or third-party headless CMS platforms (such as Contentful, Sanity, or Strapi). The static markdown approach creates high developer friction by requiring manual Git commits, local image cropping, and site redeployments for routine resume updates, while static presentations fail to showcase backend systems discipline to hiring managers. Third-party headless CMS tools scatter content across external vendor silos, introduce subscription pricing ceilings, and lack bespoke relational linking between projects, skills, and employment timelines; therefore, this document proposes a greenfield architecture to replace those workflows.

---

### Comprehension & Self-Containment Findings

#### Finding 1 - Severity: Major
* **Affected Scope:** Critical User Journeys (CUJ 1, `Lines 49-50`) vs. Data Layer Schema (`Lines 192-204`)
* **Discrepancy Description & Rationale:**
  CUJ 1 specifies that when a visitor filters by a specific technical skill (e.g., "FastAPI", "PyTorch"), the interface *"instantly isolates related projects, work experiences, and certifications"*. However, in Section 2, the `certifications` table contains only scalar fields (`name`, `issuer`, `issueDate`, etc.) with no foreign keys or junction table linking it to `niche_skills` (the only junction tables defined are `project_skills`, `experience_skills`, and `project_experiences`). Without an explicit schema link or an explanation of how certifications are associated with skills, a naive reader cannot determine how certifications can be filtered by skill. Furthermore, the Verification Plan for CUJ 1 (`Line 463`) only validates filtering project and experience cards, omitting certifications.

#### Finding 2 - Severity: Major
* **Affected Scope:** Goals (G2, `Lines 23-25`) vs. Section 2 Schema (`Lines 156-176`, `Lines 178-236`)
* **Discrepancy Description & Rationale:**
  Goal G2 states that the platform will *"Model and enforce referential integrity across 8 core domain entities (Work Experience, Education, Licenses & Certifications, Projects, Niche Skills, Honors & Awards, Languages, and Organizations & Volunteering) with explicit many-to-many junction bindings."* However, the schema defines junction tables for only 3 entities (`projects`, `niche_skills`, and `work_experiences`). The other 5 entities (`education`, `certifications`, `honors_awards`, `languages`, and `organizations`) are flat, isolated tables with no foreign keys or junction bindings. Stating that M:N junction bindings exist across all 8 entities creates false architectural expectations for an uninitiated reader.

#### Finding 3 - Severity: Major
* **Affected Scope:** Detailed Implementation Plan / Target Files to Create/Modify (`Lines 357-438`) & Architecture Overview (`Lines 77`, `Lines 94-103`)
* **Discrepancy Description & Rationale:**
  The Architecture Overview and sequence diagrams prominently feature Next.js Server Actions (`ACTIONS`) as the mutation layer responsible for Zod validation, database transactions, snapshot writes, and cache invalidation (`revalidateTag`). However, the Detailed Implementation Plan's file manifest lists no file or folder location where these Server Actions reside (e.g., neither `src/actions/` nor entity-specific action files are declared). While API route handlers are explicitly declared for asset signing and resume JSON exports, the administrative mutation actions are omitted from the target files list, leaving a developer without clear guidance on where to locate mutation business logic.

#### Finding 4 - Severity: Nit
* **Affected Scope:** Snapshot Rollback Mechanics (`Lines 272-282`) & Relational Junctions (`Lines 164-169`)
* **Discrepancy Description & Rationale:**
  Section 3 illustrates the atomic forward rollback algorithm specifically with the `projects` table, showing deletion and insertion into `project_skills` and `project_experiences`. While `projects` is used as an example payload, the algorithm does not explain how the generic `restoreSnapshot(entityType, entityId, targetVersion)` engine identifies and handles junction updates for other relational models, such as `work_experiences` (which binds to `niche_skills` via `experience_skills`). A brief clarification that the engine maps junction synchronization based on `entityType` would remove ambiguity.

#### Finding 5 - Severity: Nit
* **Affected Scope:** Configuration Files Scope (`Lines 362-364`, `Line 448`, `Line 452`)
* **Discrepancy Description & Rationale:**
  In `package.json`'s declared scope, essential CLI tooling dependencies referenced in the Verification Plan and configuration files—specifically `drizzle-kit` (invoked via `npx drizzle-kit` and used by `drizzle.config.ts`) and the unit test framework (`vitest` or `jest` for `npm test`)—are missing from the dependencies/devDependencies list.

#### Finding 6 - Severity: Nit
* **Affected Scope:** Admin Dynamic Route Segments (`Lines 428-429`) vs. Schema Table Identifiers (`Line 111`, `Line 123`, `Line 207`)
* **Discrepancy Description & Rationale:**
  Line 429 lists the admin CRUD view dynamic segments as `projects`, `experiences`, `skills`, `education`, `certifications`, `awards`, `languages`, `organizations`. In the schema, the corresponding tables are named `work_experiences`, `niche_skills`, and `honors_awards`. The design assumes an unstated internal mapping between route slugs (e.g. `awards`, `skills`, `experiences`) and schema table definitions.
