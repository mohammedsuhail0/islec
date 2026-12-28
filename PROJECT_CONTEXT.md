# ISLEC Course File ERP — Project Context & Memory

> **Purpose:** Single persistent source-of-truth for new chats and after context compaction.
> Read this file + [`ARCHITECTURE.md`](./ARCHITECTURE.md) before making any changes.

---

## 1. Strict Rules (Always Follow)

1. **Repo isolation:** Work **only** inside `isl-portal/` → GitHub **`https://github.com/mohammedsuhail0/islec.git`** (`main`).
   - Do **NOT** touch, link, or push any ISLEC files to `KAIZEN2.o` / `mohammedsuhail0/rawrgym` (unrelated Gym app).
   - Always scope commands: `git -C isl-portal ...` and `--cwd isl-portal`.
2. **Browser rule:** **Never** open, launch, or control Chrome / browser subagent without the user's explicit permission.
3. **Design rule:** Responsive native web app (desktop → mobile). No fake 16:9 monitor/phone bezels.
4. **Communication style:** Plain English, concise, zero academic jargon (`OBE`/`PRD`/`CO-PO` explained simply when needed).
5. **College identity:**
   - **ISL Engineering College (ISLEC)**, Hyderabad — AICTE Approved, Affiliated to Osmania University, Autonomous, NAAC 'A' Grade.
   - Official Dean Academics: **Dr. Mohammed Abdul Bari** (*Dean Academics & Professor, Department of CSE*).
   - Logo: `islec-logo.png` (official ISLEC logo).
   - Brand tokens: Navy `#111A5A`, Copper `#C95E24`, Canvas `#F4F5F9`, Surface `#FFFFFF`, Border `#DFE3EE`, Font `Plus Jakarta Sans`.

---

## 2. Live Deployment & Repo

- **Live URL:** `https://islec-course-file-erp.vercel.app` (public, SSO protection disabled)
- **Vercel Project:** `islec-course-file-erp` (`prj_ixrqyohIcFCOiAd87ZKb1XkDVOZG`)
- **GitHub Repo:** `https://github.com/mohammedsuhail0/islec.git` (`main`)
- **Key commits:**
  - `df01e25` — Initial ISLEC Course File ERP portal
  - `64331c0` — All 7 PRD roles + shared live store + 22 user IDs + cross-branch routing
  - `470ad3c` — Added `ARCHITECTURE.md`
  - `7e93c8e` — Proof viewer filters (`All`, `Uploaded Proofs`, `Flagged / Comments`), inline preview review bar, threaded comments, Faculty replies
- **Note:** Static Vercel hosting (`vercel.json` has `cleanUrls: false`). Prototype uses `localStorage` + `IndexedDB` — live sync works across all 7 roles **within the same browser/device only** until production backend (Postgres + S3/R2 + server auth) is built.

---

## 3. Core Files in `isl-portal/`

| File | Purpose |
|---|---|
| `index.html` | Minimal ID + Password login (`Show`/`Hide`), routes by role |
| `erp-store.js` | Single source of truth: constants, 7 depts, 46 items, 22 users, 16 courses, `localStorage` + `IndexedDB`, auth, comments, print/HTML export, CSV |
| `erp-ui.js` | Shared proof preview modal + inline comment/flag bar, 46-item inspector with 3 filter pills, threaded comments UI |
| `erp.css` | Shared responsive navy/copper design system |
| `faculty.html` | Multi-branch teaching (`Home` vs `Other Branch`), `+ Add Subject`, versioned real uploads (`v1, v2...`, max 20 MB), inline preview, editors (`#10, #11, #17, #37, #40`), feedback thread + Reply, HTML export + `Download Full PDF Binder` (`pdf-lib`) |
| `hod.html` | Scoped strictly to `course.dept === s.dept` (includes visiting cross-branch faculty), proof viewer, comment/flag, N/A approval, DQAC remark, Dept Master Docs (`#5–8, #13, #15`), verify/return, CSV |
| `dean.html` | Dr. Mohammed Abdul Bari (`SA2`): Sign-off queue across all 7 depts, proof viewer, comment/flag, N/A decisions, approve/return, Institute Master Docs (`#4, #14`), CSV |
| `chairman.html` | `SA1`: 7-dept overview, proof viewer, comment/flag, N/A decisions, lock/unlock file, global semester lock, Users & Role IDs (`+ Add User`, suspend/activate), Vision & Mission, Audit Log, CSV, Reset Demo Data |
| `principal.html` | 7-dept overview, Delayed/Flagged escalations, HoD performance table, proof viewer, comment/flag, HoD reminder, CSV |
| `iqac.html` | NAAC/NBA readiness, 6-module & missing-item heatmap, CO–PO coverage, proof viewer, comment/flag, CSV |
| `auditor.html` | Strict read-only inspection, proof viewer, read threads, immutable Audit Log, Vision & Master docs, CSV |
| `ARCHITECTURE.md` | Target production blueprint (RBAC matrix, state machine, 9-table Postgres schema, REST API contract, open decisions) |
| `vercel.json` | Static config (`cleanUrls: false`, security headers) |

**Browser Storage Keys (`erp-store.js`):**
- `DB_KEY = "islec_erp_db_v1"` — **bump to `islec_erp_db_v2` when replacing demo data with real college data** so browsers load fresh data automatically.
- `SESSION_KEY = "islec_portal_session"`
- `IDB_NAME = "islec_erp_files_v1"` (object store: `"files"`) — real uploaded file bytes (`Blob`, MIME, size, version).

---

## 4. Roles, Departments & Demo Login IDs

- **Default demo password (all 22 accounts):** `ISLEC@2026` (email aliases also work; full display name does **not** match login ID).
- **7 Departments:** `IT`, `CSE`, `AI & DS`, `ECE`, `ME`, `CIVIL`, `MBA`.
- **Cross-branch rule:** `course.ownerId` = Faculty edit ownership; `course.dept` = target HoD approval route (never `faculty.home_dept`).

| ID | Role | Portal | Dept | Name (placeholder except Dean) | Email |
|---|---|---|---|---|---|
| `chairman` | Chairman (SA1) | `chairman.html` | ALL | Chairman | `chairman@islec.edu.in` |
| `dean` | Dean Academics (SA2) | `dean.html` | ALL | **Dr. Mohammed Abdul Bari** | `dean.academics@islec.edu.in` |
| `principal` | Principal | `principal.html` | ALL | Dr. Masood Ahmed | `principal@islec.edu.in` |
| `iqac` | IQAC / NBA | `iqac.html` | ALL | Dr. Farhana Begum | `iqac@islec.edu.in` |
| `auditor` | Auditor (Read-Only) | `auditor.html` | ALL | External NBA Auditor | `auditor@islec.edu.in` |
| `hod.it` | HoD | `hod.html` | IT | Dr. S. Prakash Rao | `hod.it@islec.edu.in` |
| `hod.cse` | HoD | `hod.html` | CSE | Dr. K. Anitha Reddy | `hod.cse@islec.edu.in` |
| `hod.aids` | HoD | `hod.html` | AI & DS | Dr. M. A. Rasheed | `hod.aids@islec.edu.in` |
| `hod.ece` | HoD | `hod.html` | ECE | Dr. R. Venkatesh | `hod.ece@islec.edu.in` |
| `hod.me` | HoD | `hod.html` | ME | Dr. S. K. Mahmood | `hod.me@islec.edu.in` |
| `hod.civil` | HoD | `hod.html` | CIVIL | Dr. N. Srinivas | `hod.civil@islec.edu.in` |
| `hod.mba` | HoD | `hod.html` | MBA | Dr. Z. Fatima | `hod.mba@islec.edu.in` |
| `ahad.it` | Faculty | `faculty.html` | IT | Dr. Abdul Ahad Afroz | `ahad@islec.edu.in` |
| `javeed.it` | Faculty | `faculty.html` | IT | Mr. Mohammed Javeed | `javeed@islec.edu.in` |
| `anita.it` | Faculty | `faculty.html` | IT | T Anita | `anita@islec.edu.in` |
| `imran.cse` | Faculty | `faculty.html` | CSE | Dr. Syed Imran | `syed.imran@islec.edu.in` |
| `arvind.cse` | Faculty | `faculty.html` | CSE | Mr. Arvind Kumar | `arvind@islec.edu.in` |
| `ravi.ece` | Faculty | `faculty.html` | ECE | Mr. Ravi Kumar G | `ravi@islec.edu.in` |
| `ayesha.aids` | Faculty | `faculty.html` | AI & DS | Ms. Ayesha Siddiqua | `ayesha@islec.edu.in` |
| `irfan.me` | Faculty | `faculty.html` | ME | Mr. Irfan Khan | `irfan@islec.edu.in` |
| `ramesh.civil` | Faculty | `faculty.html` | CIVIL | Mr. Ramesh Babu | `ramesh@islec.edu.in` |
| `sana.mba` | Faculty | `faculty.html` | MBA | Ms. Sana Parveen | `sana@islec.edu.in` |

*(Seeded with 16 demo courses across all 7 branches, including cross-branch assignments such as `ahad.it` → `CS405PC` (`CSE`), `AD503PE` (`AI & DS`); `javeed.it` → `EC604OE` (`ECE`); `imran.cse` → `MB205OE` (`MBA`).)*

---

## 5. Course File Template (46 Items — March 2026 PDF)

- **Numbers:** `1–38, 40–47` (`#39` skipped in March 2026 PDF; real `Course FIle format IT Anitha.docx` uses clean `1–46` where `#39 = Remedial`). **Awaiting Dean confirmation.**
- **Counts:** `auto: 3` (`#1–3`), `master: 8` (`#4–8, #13–15`), `file: 18`, `form: 12`, `link: 5` = **46 total**.
- **Modules:** 1. Basic Info (`1–8`), 2. Course Planning & OBE (`9–17`), 3. Teaching & Learning (`18–26`), 4. Continuous Internal Evaluation (`27–36`), 5. Student Performance Improvement (`37–42`), 6. Attainment & CQI (`43–47`).
- **Source files (local reference, outside this repo):** `isl-deliverable-1/` holds 4 real IT `.docx` course files (`PC501IT`, `PE732IT`, `PC502IT`, `PC505IT`).

---

## 6. Pending Data & Open Decisions

### Real College Data to Load Next
- [ ] Official names, IDs, emails, and designations for Principal, IQAC Coordinator, 7 HoDs, and Faculty
- [ ] Real subject assignments (including cross-branch teaching)
- [ ] Confirm `#39` numbering (`1–46` vs `1–47` matching March 2026 PDF)
- [ ] Dept master docs (`#5–8`, `#13` roll lists, `#15` timetables) and `#14` Academic Calendar / Almanac
- [ ] Real CO attainment `.xlsx` formula sheet (if automating calculations)

### Production Architecture Decisions (from `ARCHITECTURE.md §6`)
- [ ] Backend stack: Next.js + Postgres + R2/Vercel Blob vs Django DRF + Postgres + S3 + LibreOffice worker
- [ ] Auth method: hashed ID/password vs Google Workspace SSO (`@islec.edu.in`)
- [ ] Course creation rule: Faculty self-add vs HoD/Admin-assigned only
- [ ] Exact CO attainment weights (CIE vs SEE vs Course End Survey)

### Optional Polish / Maintenance
- [ ] Visual click-through QA in Chrome (only after user grants permission)
- [ ] Bulk CSV/Excel user & course import, password reset UI
- [ ] `Download Full PDF Binder` on reviewer portals, editable timetable slots, remaining structured editors (`#12, #16, #18–21, #38, #46, #47`)
- [ ] Revoke unused Vercel Protection Bypass secret if desired
- [ ] Move `isl-portal/` out of `KAIZEN2.o/` into its own standalone workspace folder
