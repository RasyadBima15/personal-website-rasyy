# Goldfish Review Report: Critic Review

**Target:** `docs/designs/personal-portfolio-cms.md` (`Lines 1-356`)
**Reviewers:** `egm-design`, `egm-structural`, `egm-style`
**Status:** Completed

## Reviewer Status

| Reviewer | Status |
| --- | --- |
| `egm-design` | completed |
| `egm-structural` | completed |
| `egm-style` | completed |

## Severity Breakdown
- 🔴 **Blocker:** 1
- 🟡 **Major:** 3
- 🟢 **Nit:** 4

---

## Prioritized Findings (Blockers -> Major -> Nits)

### 1. Foreign Key Violation Risk in Historical Snapshot Rollback - Severity: Blocker
* **Reviewer Lens:** `egm-design`
* **Affected Scope:** `Lines 272-283` (Section 3: Snapshot Engine & Transactional Rollback Mechanics)
* **Discrepancy Description**: The rollback algorithm states: "Re-insert junction rows from snapshot `skill_ids`: `INSERT INTO project_skills (project_id, skill_id) VALUES ...`". If a skill or experience referenced in that snapshot has been deleted from `niche_skills` or `work_experiences` in the interim, PostgreSQL will throw a foreign key constraint violation (`23503: foreign_key_violation`), causing the entire rollback transaction to abort.
* **Rationale & Recommendation**: The rollback transaction must validate denormalized junction IDs against existing foreign keys prior to re-insertion (e.g., `WHERE id IN (SELECT id FROM niche_skills)`), discarding or soft-warning on pruned entities so that historical rollbacks remain resilient against subsequent entity deletions.

### 2. Snapshot Version Concurrency & Lack of Composite Unique Constraint - Severity: Major
* **Reviewer Lens:** `egm-design`
* **Affected Scope:** `Lines 239-250` (Section 2: Data Layer & Relational Schema, `entitySnapshots`)
* **Discrepancy Description**: The `entity_snapshots` table defines `entityLookupIdx` as a standard non-unique index across `(entityType, entityId, version)`. If concurrent Server Actions or race conditions trigger mutations on the same entity, both processes could read the same $V_{max}$ and insert identical version numbers, violating the monotonic audit guarantee.
* **Rationale & Recommendation**: Enforce an explicit composite unique constraint in the schema: `uniqueIndex('uq_entity_version').on(t.entityType, t.entityId, t.version)` to guarantee strictly monotonic, conflict-free version increments at the database engine level.

### 3. Missing `updatedAt` Timestamps Across Multiple Domain Tables - Severity: Major
* **Reviewer Lens:** `egm-structural`
* **Affected Scope:** `Lines 179-237` (Section 2: Data Layer & Relational Schema)
* **Discrepancy Description**: While `nicheSkills`, `workExperiences`, and `projects` include `createdAt` and `updatedAt`, the remaining domain tables (`education`, `certifications`, `honorsAwards`, `languages`, `organizations`) only define `createdAt`. This creates an inconsistent auditing model across the 8 core models.
* **Rationale & Recommendation**: Add `updatedAt: timestamp('updated_at').defaultNow().notNull()` to `education`, `certifications`, `honorsAwards`, `languages`, and `organizations` for uniform entity lifecycle tracking.

### 4. Omission of `GET /api/v1/resume.json` Technical Specification - Severity: Major
* **Reviewer Lens:** `egm-structural`
* **Affected Scope:** `Lines 31-36`, `Lines 301-307` (Sections: Non-Goals & Read Path Performance)
* **Discrepancy Description**: The `concepts_brief.md` (Analysis §4) identified `GET /api/v1/resume.json` as a foundational requirement to provide hiring managers and automated parsers with validated JSON-LD schema. However, the design doc only briefly mentions JSON endpoints in passing in Non-Goal 2 (Line 33), omitting route contracts, schema definitions, and caching behavior from the Technical Plan.
* **Rationale & Recommendation**: Add an explicit API endpoint specification for `GET /api/v1/resume.json` in the Technical Plan, detailing the JSON-LD schema structure, caching headers (`unstable_cache` with tag `portfolio`), and field mapping from the 8 domain tables.

### 5. Cloudflare Edge CDN vs. Next.js Data Cache Invalidation Ambiguity - Severity: Nit
* **Reviewer Lens:** `egm-design`
* **Affected Scope:** `Lines 102`, `Line 282`, `Line 305` (Section 1 Mermaid Diagram & Section 6 Caching)
* **Discrepancy Description**: The system diagram shows `ACTIONS -->|revalidateTag('portfolio')| CDN`. `revalidateTag` purges the Next.js internal data/ISR cache, but does not invalidate edge CDN caches (e.g., Cloudflare CDN proxy) unless Cloudflare Pages integration is active or an explicit Cloudflare Cache Purge API call is issued.
* **Rationale & Recommendation**: Clarify the edge invalidation mechanism: explicitly state whether Cloudflare Purge API is invoked via API tokens upon mutation, or clarify that edge CDN relies on short TTL `s-maxage` headers with stale-while-revalidate.

### 6. Snapshot Action Enum Discrepancy (`CREATE` vs `INSERT`) - Severity: Nit
* **Reviewer Lens:** `egm-style`
* **Affected Scope:** `Line 244` (`entitySnapshots` DDL comment)
* **Discrepancy Description**: The `concepts_brief.md` specified snapshot actions as `('INSERT', 'UPDATE', 'ROLLBACK', 'DELETE')`, while the DDL comment in `personal-portfolio-cms.md` uses `// 'CREATE', 'UPDATE', 'ROLLBACK', 'DELETE'`.
* **Rationale & Recommendation**: Standardize snapshot action naming across documents and code schemas (preferably `INSERT` to mirror standard relational CDC terminology).

### 7. Missing Drizzle ORM Core Module Imports in DDL Specification - Severity: Nit
* **Reviewer Lens:** `egm-style`
* **Affected Scope:** `Lines 109-120` (Section 2: Drizzle ORM DDL)
* **Discrepancy Description**: The TypeScript schema snippet begins directly at table declarations without including import statements for `pgTable`, `uuid`, `varchar`, `integer`, `timestamp`, `boolean`, `text`, `jsonb`, and `primaryKey`.
* **Rationale & Recommendation**: Add `import { pgTable, uuid, varchar, text, boolean, integer, timestamp, jsonb, primaryKey, index, uniqueIndex } from 'drizzle-orm/pg-core';` at the top of the snippet for copy-paste reproducibility.

### 8. Premature Document Header Status (`Approved` vs `Draft`) - Severity: Nit
* **Reviewer Lens:** `egm-structural`
* **Affected Scope:** `Line 4` (Document Header)
* **Discrepancy Description**: Line 4 lists `Status: Approved` while the document is actively undergoing RFC review and evaluation.
* **Rationale & Recommendation**: Update status to `Status: Under Review` or `Status: Proposed` until review findings are resolved and signed off.
