# Personal Portfolio & Relational CMS Platform

* **Author:** Rasyad Bimasatya
* **Date:** 2026-11-22

## Overview

A unified full-stack web platform coupling a high-performance, public-facing portfolio with an authenticated administrative Content Management System (CMS). Built specifically to support job applications for Backend and Artificial Intelligence (AI) Engineering positions, the application presents technical credentials, system architectures, and production accomplishments to technical recruiters and engineering managers. The administrative portal provides full CRUD capabilities, relational entity bindings, zero-cost binary asset storage, and an append-only audit trail with rollback functionality across eight core professional domain models.

---

## Analysis

### 1. UX, Ergonomics & Information Architecture
* **Public Portfolio Scanability:** Technical recruiters and hiring managers spend an average of 15–30 seconds reviewing a portfolio. The landing interface must foreground concrete technical impact, system design artifacts, metrics, and repository links rather than decorative elements. Relational cross-filtering allows visitors clicking any niche skill (e.g., PyTorch, FastAPI, MySQL) to immediately filter and highlight all associated projects, experiences, and certifications without client navigation delay.
* **Administrative Controls:** Managing many-to-many relationships requires low-friction UI workflows, including searchable comboboxes with inline entity creation (e.g., registering a new skill directly inside the project creation modal). Direct-to-storage drag-and-drop file uploaders with local thumbnail previews streamline media attachment.
* **Visual Rollback Inspection:** Restoring historical states requires side-by-side visual diffing (showing added/modified/removed fields and relational bindings) before executing a snapshot restoration.

### 2. Relational Integrity & Domain Models
The data layer normalizes eight distinct entity models:
1. **Work Experience:** Organization, role title, employment type, location, start/end dates, current status, description, bullet highlights, and junction links.
2. **Education:** Academic institution, degree, field of study, start/end dates, cumulative GPA, and honors.
3. **Licenses & Certifications:** Credential title, issuing body, issue/expiry dates, credential identifier, verification URL, and uploaded asset reference.
4. **Projects:** Title, URL-friendly slug, role summary, completion date, deep-dive Markdown case study, architecture diagram asset URL, repository and live demo URLs, featured flag, and display ordering.
5. **Niche Skills:** Skill name, slug, classification category (Languages, Backend & Distributed Systems, AI & Machine Learning, Data Engineering, DevOps & Cloud), proficiency ranking, and priority sorting weight.
6. **Honors & Awards:** Award title, conferring body, issue date, and contextual narrative.
7. **Languages:** Language name and standardized proficiency classification (Native, Professional, Conversational).
8. **Organizations & Volunteering:** Organization name, functional role, duration, and community leadership contributions.

**Junction Models:** Explicit junction tables (`project_skills`, `experience_skills`, `project_experiences`) utilize composite primary keys and foreign key constraints with cascade rules to protect graph referential integrity.

### 3. Snapshot & Rollback Mechanics
* Entity mutations generate an append-only record in an `entity_snapshots` table containing:
  - `entity_type` (e.g., `projects`, `work_experiences`)
  - `entity_id` (UUID foreign key)
  - `version` (strictly monotonic integer per entity)
  - `action` (`INSERT`, `UPDATE`, `ROLLBACK`, `DELETE`)
  - `state` (`JSONB` snapshot capturing both scalar attributes and denormalized relational foreign key arrays, e.g., `skill_ids`, `experience_ids`)
  - `created_at` (timestamp with timezone)
* Rollback is implemented as a forward-moving transaction: restoring version $V_k$ creates version $V_{n+1}$ containing the exact state of $V_k$. Intermediate history is never deleted, maintaining an immutable audit log.

### 4. Career Signaling for Backend & AI Engineering
* **Engineering Transparency:** Standard personal websites often resemble static frontend templates and fail to provide actionable hiring signal for backend roles. The system addresses this by integrating a dedicated "System Architecture & Telemetry" inspector on the public portal, allowing technical evaluators to inspect live edge cache hit/miss statuses, server response latencies, database query plans, and clean REST API schemas.
* **Machine-Readable Profiles:** A public `GET /api/v1/resume.json` endpoint exposes structured, validated JSON-LD schema matching standard resume parsers, highlighting API design maturity.
* **AI Readiness:** Schema structures are designed to cleanly integrate vector embeddings (`pgvector`) in subsequent phases for semantic project search or conversational resume agents without requiring foundational schema migrations.

### 5. Infrastructure, Storage & Cost Boundaries
* **Compute & Hosting:** Next.js deployed on free serverless platforms (Vercel or Cloudflare Pages) coupled with Neon Serverless Postgres or Supabase Free Tier.
* **Object Storage:** Cloudflare R2 provides S3-compatible binary asset storage with zero egress fees and a generous 10 GB free tier. Uploads bypass application servers: an authenticated admin route issues presigned S3 PUT URLs, enabling the browser to stream binary files directly to R2.
* **Fallback Self-Hosting:** The codebase maintains full Docker and Docker Compose definitions (Next.js standalone runtime + Caddy reverse proxy with automatic TLS + local PostgreSQL) to ensure portable migration to any VPS (such as Oracle Cloud Free Tier or low-cost Linux VPS) without vendor lock-in.

### 6. Caching & Security Boundaries
* **Read Path Performance:** Public routes utilize Incremental Static Regeneration (ISR) and tagged data caching (`revalidateTag`). Visitor page views hit edge CDN caches in ~15ms with zero database queries under steady state.
* **Cache Invalidation:** Administrative mutations trigger atomic cache invalidations (`revalidateTag('portfolio')`), propagating updates globally within seconds.
* **Security Controls:** Admin endpoints are protected by encrypted HTTP-only session cookies and role verification middleware. Media uploads enforce strict MIME type whitelisting and file size caps. Markdown outputs pass through sanitization pipelines (`rehype-sanitize`) to prevent Cross-Site Scripting (XSS).

---

## Goals vs. Non-Goals

### In-Scope Goals
* Unified codebase containing both public presentation and authenticated CMS administration.
* Complete relational schema and CRUD interfaces for 8 domain models.
* Many-to-many relationship linking (Projects to Skills, Projects to Experiences, Experiences to Skills).
* Immutable JSONB snapshot audit trail with forward-mutation rollback capability.
* Zero-cost binary asset storage via Cloudflare R2 presigned URLs.
* High-performance edge-cached public pages with sub-second page loads.
* Multi-stage Dockerized deployment pipeline for VPS fallback.

### Out-of-Scope Non-Goals
* Public interactive AI chat agent / RAG assistant (deferred past MVP).
* Public interactive Swagger/OpenAPI execution playground (deferred past MVP).
* Multi-tenant or multi-user role-based access control (RBAC); single authenticated site owner only.
* Native mobile application clients.
* Automatic PDF resume compilation engine inside the browser (deferred to Phase 2).

---

## Alternatives Weighed

* **Headless CMS / BaaS Dashboards (Sanity, Strapi, Supabase Studio):**
  * *Reason for Rejection:* Rejected by author. The author requires a unified, custom platform where content schema, asset management, and audit log history can be modeled and managed in one bespoke environment without dependency on external third-party administrative dashboards.
* **Prisma ORM vs. Drizzle ORM:**
  * *Reason for Rejection:* Prisma rejected in favor of Drizzle ORM. Prisma's binary engine overhead incurs noticeable cold start latency in serverless environments. Drizzle generates lean SQL queries, has zero engine cold start overhead, and demonstrates explicit SQL relational competency for backend evaluations.
* **Local Filesystem Media Storage:**
  * *Reason for Rejection:* Incompatible with serverless deployment environments with ephemeral filesystems. Cloudflare R2 was selected for zero egress costs and S3 compatibility.
* **Destructive History Reversion (Truncating History):**
  * *Reason for Rejection:* Destructive rollbacks break forensic auditability. An append-only forward snapshot mechanism was chosen to preserve data integrity.

---

## Key Decisions & Staging for Next Steps

1. **Framework:** Next.js (App Router, React Server Components for public static reads, Server Actions for administrative mutations).
2. **Database & Migrations:** PostgreSQL (Neon / Supabase) with Drizzle ORM and Drizzle Kit migrations.
3. **Authentication:** Auth.js / NextAuth v5 configured with single-user GitHub OAuth allowlisting.
4. **Storage:** Cloudflare R2 bucket with presigned URL upload flow.
5. **Snapshot Integrity & Storage Retention:**
   - Snapshots persist denormalized relation arrays (`skill_ids`, `experience_ids`). Rollbacks execute inside a database transaction that atomically synchronizes root entity records and corresponding junction rows.
   - A rolling retention cap of 20 snapshots per entity is enforced to prevent free-tier storage exhaustion.
6. **Read Path Latency Optimization:** Next.js Incremental Static Regeneration (ISR) with tagged on-demand revalidation (`revalidateTag`) ensures global ~15ms response times without incurring serverless database cold starts during visitor traffic.
7. **Execution Staging for `/egm-draft`:**
   - Formal Design Document structure to specify table DDL, Zod validation schemas, API contracts, snapshot JSONB formats, and caching invalidation mechanics.
