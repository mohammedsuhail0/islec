# ISLEC Digital Course File Management System (DCFMS) — Architecture & Logic

> **Scope:** Target production architecture and core business logic (separate from UI polish and real college data import, which come later).
> **Current live prototype:** `https://islec-course-file-erp.vercel.app` (static HTML + `localStorage` + `IndexedDB` demo — single browser only).
> **College:** ISL Engineering College (ISLEC), Hyderabad — AICTE Approved, Affiliated to Osmania University, Autonomous, NAAC 'A'.

---

## 1. High-Level System Architecture

```text
[Browser / Mobile Web — Next.js or Static Portal]
   ├── 7 Role Views: Chairman, Dean, Principal, IQAC, Auditor, HoD (7 depts), Faculty
   └── Auth Client (HTTPS + HttpOnly Session Cookie / JWT)
           │
           ▼
[API Backend — REST (Django DRF or Next.js Route Handlers / FastAPI)]
   ├── Auth & RBAC Guard (server-enforced role + branch scoping)
   ├── Course File Engine (46 items, state machine, completion math)
   ├── Cross-Branch Router (subject.dept → target HoD, NOT faculty.home_dept)
   ├── Master Data Resolver (#1–3 auto, #4/#14 institute, #5–8/#13/#15 dept)
   ├── Audit Logger (immutable append-only trail)
   └── File Service (presigned upload/download URLs, MIME/size/AV validation)
           │
     ┌─────┴──────────────────────────┐
     ▼                                ▼
[PostgreSQL]                 [Private Object Storage (S3 / R2)]
 Users, Roles, Depts,         Raw files (PDF, DOCX, XLSX, PPTX, JPG/PNG)
 Courses, 46 Items,           Versioned keys:
 Versions, Master Docs,        /{ay}/{dept}/{course_code}/item-{sno}/v{n}.{ext}
 Structured Tables,                   │
 Audit Log (append-only)              ▼
                            [Background Worker Queue]
                             ├── LibreOffice headless (DOCX/XLSX/PPTX → PDF)
                             ├── PDF Binder Merger (Cover + TOC w/ live Page Nos + PDFs)
                             └── Email / Notification dispatcher
```

**Why this separation matters:**
- **Zero trust in client:** Roles, branch scope, locks, and status transitions are enforced on the API server, never hidden buttons alone.
- **No public file links:** Every uploaded answer script, attendance sheet, and attainment Excel stays private in S3/R2 and is served via short-lived signed URLs after RBAC checks.
- **Single source of truth:** Master docs (`#4–8`, `#13–15`) are stored once and referenced by every course file — updating Vision/Mission updates all files instantly without re-uploading.

---

## 2. Role-Based Access Control (RBAC) Matrix — 7 Roles

| Action | Chairman (SA1) | Dean (SA2) | Principal | IQAC / NBA | Auditor | HoD (Dept Admin) | Faculty |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Scope | All 7 depts | All 7 depts | All 7 depts | All 7 depts | All 7 depts | **Own dept only** | **Assigned courses** |
| View course files & files | ✅ | ✅ | ✅ | ✅ | ✅ Read-only | ✅ Target dept | ✅ Own only |
| Create / edit course items & upload | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ Unless locked |
| Add/manage Institute master (`#4`, `#14`) | ✅ | ✅ | 👁️ | 👁️ | 👁️ | 👁️ | 👁️ |
| Add/manage Dept master (`#5–8`, `#13`, `#15`) | 👁️ | ✅ | 👁️ | 👁️ | 👁️ | ✅ Own dept | 👁️ |
| Submit file to target HoD | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Flag item / add DQAC remark | ❌ | ✅ | 👁️ | ✅ Quality flag | ❌ | ✅ Own dept | ❌ |
| Approve / reject N/A request | ❌ | ✅ | ❌ | ❌ | ❌ | ✅ Own dept | Request only |
| Verify & forward to Dean | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ Own dept | ❌ |
| Final Dean Approve | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Lock / Unlock file or Semester | ✅ | Lock file | ❌ | ❌ | ❌ | ❌ | ❌ |
| Manage users, roles & dept mapping | ✅ | Read | ❌ | ❌ | ❌ | Dept faculty | ❌ |
| Export CSV / PDF Binder | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ Own dept | ✅ Own only |
| Send HoD reminders | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| View Audit Log | ✅ | ✅ | ✅ | ✅ | ✅ Immutable | Dept events | Own file events |

---

## 3. Core Business Logic

### 3.1 Cross-Branch Routing Rule (Critical)
A faculty member has **one `home_dept`**, but can teach subjects in **multiple branches**:
- Course File ownership = **`course.owner_id`** (the Faculty login ID).
- Course File approval route = **`course.dept`** (the **subject's branch**, NOT `faculty.home_dept`).
- **Rule:**
  - `faculty.html` queries `WHERE course.owner_id = current_user.id` → shows all subjects across every branch.
  - `hod.html` queries `WHERE course.dept = current_user.dept` → sees **all** subjects belonging to that branch, including visiting faculty from other departments.
  - Example: `ahad.it` (Home: `IT`) teaching `CS405PC` (`CSE`) → edits inside `ahad.it`, **routes to `hod.cse`** (NOT `hod.it`).

### 3.2 Course File Lifecycle (State Machine)

```text
Not Started
    │  (Faculty edits / uploads 1st item)
    ▼
In Progress ◄──────────────────────────────┐
    │  (Faculty clicks "Submit to Dept HoD")│
    ▼                                       │
Submitted                                   │
    ├──► Correction Required ───────────────┤  (HoD / IQAC / Dean flags item + note;
    │       (Faculty uploads v2, resubmits) │   only flagged items need rework)
    │  (Target-branch HoD verifies)         │
    ▼                                       │
HoD Verified ───────────────────────────────┘  (Dean returns for correction)
    │  (Dean Academics approves)
    ▼
Dean Approved  (Locked for Faculty edits)
    │  (Chairman archives / locks semester)
    ▼
Locked / Archived  (Immutable — Audit read-only)
```

**Guard rules:**
- Cannot transition `In Progress → HoD Verified` or `Submitted → Dean Approved` directly (must pass each stage in order).
- Cannot mutate any item when `course.status IN ('Dean Approved', 'Locked')` OR `semester.locked = true` (only Chairman can unlock).
- Flagging an item automatically sets `item.status = 'flagged'` and `course.status = 'Correction Required'`.
- Uploading a new version (`v+1`) to a flagged item clears `item.note` and sets `item.status = 'done'`, while **preserving `v1`..`v(n)`** in history.

### 3.3 The 46-Item Template & Ownership Logic
*(March 2026 ISLEC PDF lists `1–38, 40–47` = 46 items; `#39` omitted. IT template numbers `1–46` cleanly with `#39 = Remedial`. Lock choice with Dean before prod migration.)*

| Category | Count | Items | Source / Rule |
|---|:---:|---|---|
| **Auto-generated** | 3 | `#1` Cover Page, `#2` Certificate, `#3` Table of Contents | Built automatically from course + faculty + live page numbers |
| **Institute Master** | 2 | `#4` Vision/Mission, `#14` Academic Calendar | Uploaded once by Dean/Chairman; inherited read-only by all files |
| **Dept Master** | 6 | `#5` Dept Vision/Mission, `#6` PEOs, `#7` PSOs, `#8` POs, `#13` Roll List, `#15` Timetables | Uploaded once per branch by HoD; inherited read-only by that branch's courses |
| **Faculty File Upload** | 18 | `#9, #17, #22, #23, #27–29, #31–36, #40–42, #44–45` | Required file (`.pdf/.docx/.xlsx/.pptx/.jpg/.png`, ≤ 20 MB, versioned) |
| **Faculty Form / Table** | 12 | `#10–12, #16, #18–21, #37–38, #46–47` | Structured table/text entry; optional supporting attachment |
| **Faculty Link / Survey** | 5 | `#24–26, #30, #43` | Validated `https://` URL + optional screenshot/analysis file |

### 3.4 Completion % Formula (PRD §3.1)
```text
total_applicable = count(items WHERE status != 'na_approved')
completed_applicable = count(items WHERE status == 'done' AND applicable)

if total_applicable == 0:
    completion_pct = "Not calculated"
else:
    completion_pct = round((completed_applicable / total_applicable) * 100)
```
- **N/A rule:** Faculty can only set `na_pending` with a written `na_reason`. An item stays counted as *incomplete* until **HoD or Dean** sets `na_approved`. Rejected N/A reverts to `pending`.

### 3.5 File Upload & Final PDF Binder Pipeline
1. **Request upload:** Client calls `POST /api/courses/:id/items/:sno/upload-url` with `{ fileName, mimeType, size }`.
2. **Validate:** Reject disallowed extensions, `size > 20 MB`, locked course/semester, or wrong owner.
3. **Upload directly:** Browser `PUT`s bytes to private S3/R2 presigned URL (key includes version `v{n}`).
4. **Confirm & convert:** API records `item_versions` row (`v = max(v) + 1`), writes audit log, and queues worker job to convert `.docx/.xlsx/.pptx` → PDF (LibreOffice headless).
5. **Assemble binder:** On `Generate Full PDF Binder`:
   - Render Pages 1–2 (ISLEC Cover Page + Certificate + 46-item TOC)
   - Merge every approved item's PDF in exact order (`#1 → #47`)
   - Calculate **real starting page number** for each item and write it back into the Page 1–2 TOC
   - Stamp Faculty / Target HoD / Dean Academics signature block
   - Save final archived PDF to S3/R2 with SHA-256 checksum.

---

## 4. Relational Database Schema (Core Tables)

| Table | Key Columns | Purpose |
|---|---|---|
| `departments` | `code (PK)`, `name`, `hod_user_id (FK)` | All 7 branches (`IT`, `CSE`, `AI & DS`, `ECE`, `ME`, `CIVIL`, `MBA`) |
| `users` | `id (PK)`, `login_id (UQ)`, `email (UQ)`, `password_hash`, `role`, `name`, `designation`, `home_dept (FK)`, `status` | All 7 roles; passwords stored as Argon2/bcrypt hash |
| `academic_terms` | `id (PK)`, `label`, `is_active`, `is_locked`, `locked_by`, `locked_at` | Semester lock switch (Chairman) |
| `courses` | `id (PK)`, `term_id (FK)`, `dept_code (FK)`, `owner_id (FK)`, `code`, `name`, `year_sem`, `section`, `status`, `dqac_remark`, `submitted_at`, `approved_at`, `locked_at` | One row per subject section; `dept_code` drives HoD routing |
| `course_items` | `id (PK)`, `course_id (FK)`, `sno`, `status`, `value_text`, `url`, `na_reason`, `flag_note`, `current_version`, `updated_at` | Unique `(course_id, sno)` — 46 rows per course |
| `item_versions` | `id (PK)`, `item_id (FK)`, `version_no`, `file_name`, `mime_type`, `size_bytes`, `storage_key`, `converted_pdf_key`, `sha256`, `uploaded_by`, `uploaded_at` | Full immutable file version history (`v1, v2, v3…`) |
| `master_docs` | `id (PK)`, `scope ('institute'\|'dept')`, `dept_code (nullable)`, `sno`, `title`, `storage_key`, `updated_by`, `updated_at` | Single-upload `#4, #14` and `#5–8, #13, #15` |
| `structured_rows` | `id (PK)`, `course_id (FK)`, `sno`, `row_json`, `sort_order` | Flexible rows for `#10 COs`, `#11 CO-PO`, `#17 Lesson Plan`, `#37 Learners`, `#40 Remedial` |
| `audit_logs` | `id (PK)`, `actor_id`, `actor_role`, `course_id (nullable)`, `action`, `details_json`, `created_at` | Append-only (no UPDATE/DELETE allowed) |

---

## 5. REST API Contract (Minimal Core)

| Method & Path | Role | Action |
|---|---|---|
| `POST /api/auth/login` · `POST /api/auth/logout` | Public / Auth | Verify password hash, issue HttpOnly cookie |
| `GET /api/courses` | All (scoped server-side) | Faculty=own, HoD=dept, others=all |
| `POST /api/courses` | Faculty / HoD / Admin | Create 46-item course file (any branch) |
| `POST /api/courses/:id/items/:sno` | Faculty (owner) | Save form text / URL / structured rows |
| `POST /api/courses/:id/items/:sno/upload-url` | Faculty (owner) | Validate & return presigned S3/R2 PUT URL |
| `POST /api/courses/:id/items/:sno/confirm-upload` | Faculty (owner) | Record `v+1`, clear flag, queue PDF conversion |
| `POST /api/courses/:id/items/:sno/na-request` | Faculty (owner) | Request N/A with justification |
| `POST /api/courses/:id/items/:sno/na-decision` | Target HoD / Dean | Approve or reject N/A |
| `POST /api/courses/:id/items/:sno/flag` | Target HoD / IQAC / Dean | Flag item + note → `Correction Required` |
| `POST /api/courses/:id/submit` | Faculty (owner) | `In Progress/Correction → Submitted` |
| `POST /api/courses/:id/verify` | Target HoD | `Submitted → HoD Verified` (+ DQAC remark) |
| `POST /api/courses/:id/approve` | Dean | `HoD Verified → Dean Approved` |
| `POST /api/courses/:id/return` | Target HoD / Dean | Send back → `Correction Required` |
| `POST /api/courses/:id/lock` | Chairman / Dean | Toggle `Locked` |
| `POST /api/terms/:id/lock` | Chairman | Toggle global semester lock |
| `GET /api/courses/:id/binder.pdf` | Scoped Auth | Stream merged Course File PDF binder |
| `GET/PUT /api/master-docs` | Dean (`#4,#14`) / HoD (`#5–8,#13,#15`) | Manage inherited master documents |
| `GET/POST/PATCH /api/users` | Chairman | Create users, assign roles, suspend/activate |
| `GET /api/audit-logs` | Chairman / Dean / Principal / IQAC / Auditor | Read-only immutable log |

---

## 6. Decisions to Lock Later (When College Data Arrives)
1. **Item numbering:** `1–46` (with `#39` Remedial) vs `1–47` (`#39` skipped to match printed March 2026 PDF).
2. **Backend stack:** Next.js + Postgres + R2/S3 vs Django DRF + Postgres + S3 + LibreOffice worker.
3. **CO attainment formula:** Exact weights for CIE vs SEE vs indirect Course End Survey (from college `.xlsx`).
4. **Who can create courses:** Faculty self-add vs HoD/Admin-assigned only (production usually restricts to HoD/Admin).
5. **Auth method:** College email/password vs Google Workspace SSO (`@islec.edu.in`).
