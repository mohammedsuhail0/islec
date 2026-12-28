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
  - `630c67d` — Added `PROJECT_CONTEXT.md`
  - `2dd85d2` — Loaded real Even Sem 2026–27 timetables (`DB_KEY v2`), 54 users, 148 courses, 36 cross-branch assignments, 15 overlap alerts, 7 data gaps
  - *(next)* — Added `erp-timetable.js` (14 live Mon–Sat sections, automatic clash checker catching +3 extra `Mr. Ahmed` overlaps = 18 total), 6 clean PDFs in `docs/timetables/` (`225 KB`), replaced fake faculty timetable with real personal cross-branch grid
- **Note:** Static Vercel hosting (`vercel.json` has `cleanUrls: false`). Prototype uses `localStorage` + `IndexedDB` — live sync works across all 7 roles **within the same browser/device only** until production backend (Postgres + S3/R2 + server auth) is built.

---

## 3. Core Files in `isl-portal/`

| File | Purpose |
|---|---|
| `index.html` | Minimal ID + Password login (`Show`/`Hide`), routes by role |
| `erp-store.js` | Single source of truth: constants, 7 depts, 46 items, 54 users (12 admin/HoD + 42 real faculty), 148 courses (144 Even Sem 2026–27 + 4 AY 2024–25 IT `.docx`), 23 overlap alerts (15 from PDF Page 7 + 8 auto-caught across `Mr. Ahmed`, `Abrar Ali`, `Samreen Sultana`), 7 data gaps, `localStorage` + `IndexedDB`, auth, comments, print/HTML export, CSV |
| `erp-timetable.js` | Static read-only Mon–Sat `P1–P6` (`09:30–16:20`) timetable grid for **all 17 sections** (612 slots incl. CSE II-A/B/D), automatic cross-branch overlap checker, per-faculty personal schedule view, and PDF links |
| `docs/timetables/*.pdf` | 6 clean typed timetable PDFs (`225 KB` total): `master-2026-27.pdf` (7 pp.), `it.pdf`, `cse-iii.pdf`, `aids.pdf`, `ece.pdf`, `civil.pdf` |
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
- `DB_KEY = "islec_erp_db_v2"` (~902.8 KB serialized; bumped from `v1` when real 2026–27 Even Sem timetable data was loaded).
- `SESSION_KEY = "islec_portal_session"`
- `IDB_NAME = "islec_erp_files_v1"` (object store: `"files"`) — real uploaded file bytes (`Blob`, MIME, size, version).

---

## 4. Roles, Departments & Login IDs (54 Users)

- **Default demo password (all 54 accounts):** `ISLEC@2026` (email aliases also work; full display name does **not** match login ID).
- **7 Departments:** `IT` (22), `CSE` (57), `AI & DS` (36), `ECE` (18), `CIVIL` (15), `ME` (0 — pending), `MBA` (0 — pending). **Total = 148 courses** (`144` Even Sem 2026–27 w.e.f. `28-12-2026` + `4` legacy AY 2024–25 IT `.docx`), including **36 cross-branch assignments**.
- **Cross-branch rule:** `course.ownerId` = Faculty edit ownership; `course.dept` = target HoD approval route (never `faculty.home_dept`).
- **Admin / HoD IDs (12):** `chairman`, `dean` (**Dr. Mohammed Abdul Bari**), `principal` *(name pending)*, `iqac` *(name pending)*, `auditor`, `hod.it`, `hod.cse`, `hod.aids`, `hod.ece`, `hod.me`, `hod.civil`, `hod.mba`.
- **Real Faculty IDs (42 — full directory live in Chairman → Users & Role IDs):**
  - `IT`: `ahad.it`, `mujeeb.it`, `sufia.it`, `sarmast.it`, `suryamukhi.it`, `asadullah.it`, `shoaib.it`, `javeed.it` *(2024–25 docs)*
  - `CSE`: `anita.it`, `zainlabuddin.cse`, `nikath.cse`, `jameel.cse`, `rahmath.cse`, `wahab.cse`, `rehan.cse`, `nausheen.cse`, `heena.cse`, `harindar.cse`, `ijteba.cse`, `abrar.cse`, `ayesha.cse`, `mahmood.cse`, `rana.mt`
  - `AI & DS`: `abbad.aids`, `diwakar.aids`, `huma.aids`, `shagufta.aids`, `shahnoor.aids`, `safiuddin.aids`
  - `ECE`: `ahsan.ece`, `azeem.ece`, `narjis.ece`, `suresh.ece`, `samreen.ece`, `abdullah.ece`, `juveria.ece`, `zafar.ece`
  - `CIVIL`: `shakeeb.civil`, `ishaq.civil`, `nanchari.civil`, `ahmed.civil`
  - `MBA/H&S`: `abbas.mba` *(kept strictly separate from `abbad.aids`!)*

*(All placeholder fake faculty names removed. Unverified Principal/IQAC/HoD names marked `Name Pending` until official list arrives.)*

---

## 5. Course File Template (46 Items — March 2026 PDF)

- **Numbers:** `1–38, 40–47` (`#39` skipped in March 2026 PDF; real `Course FIle format IT Anitha.docx` uses clean `1–46` where `#39 = Remedial`). **Awaiting Dean confirmation.**
- **Counts:** `auto: 3` (`#1–3`), `master: 8` (`#4–8, #13–15`), `file: 18`, `form: 12`, `link: 5` = **46 total**.
- **Modules:** 1. Basic Info (`1–8`), 2. Course Planning & OBE (`9–17`), 3. Teaching & Learning (`18–26`), 4. Continuous Internal Evaluation (`27–36`), 5. Student Performance Improvement (`37–42`), 6. Attainment & CQI (`43–47`).
- **Source files (local reference, outside this repo):** `isl-deliverable-1/` holds 4 real IT `.docx` course files (`PC501IT`, `PE732IT`, `PC502IT`, `PC505IT`).

---

## 6. Pending Data & Open Decisions

### Real College Data Still Pending
- [x] Even Sem 2026–27 timetables loaded for IT, CSE (II-A/B/D, III-A/B/C), AI & DS (II-A/B, III-A/B), ECE (II/III/IV), Civil (II-A/III-A)
- [ ] **ME & MBA** department timetables + **CSE II-C** + **IV Year** for IT/CSE/AI&DS/Civil
- [ ] Official names, emails & designations for Chairman, Principal, IQAC Coordinator, and all 7 HoDs
- [ ] Official faculty email IDs & confirmed home departments (plus `Mr. Abbas` vs `Mr. Abbad Mohiuddin` confirmation)
- [ ] Missing course codes: AI & DS (all), Civil (all), IT `DMTG`, CSE `DM`, and verify duplicate `ISL24PC2201EC` on ECE II Sem (EMTL vs AEC)
- [ ] Confirm `#39` numbering (`1–46` vs `1–47` matching March 2026 PDF)
- [ ] Dept master docs (`#5–8`, `#13` roll lists) and `#14` Academic Calendar / Almanac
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
