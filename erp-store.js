/* ISLEC Course File ERP — Shared Data Store, Auth, Roles, IndexedDB & Print Helpers */
(function (global) {
  "use strict";

  const SESSION_KEY = "islec_portal_session";
  const DB_KEY = "islec_erp_db_v1";
  const IDB_NAME = "islec_erp_files_v1";
  const IDB_STORE = "files";
  const DEFAULT_PW = "ISLEC@2026";

  const INSTITUTE_VISION =
    "Strive continuously for excellence in professional education through Quality, Innovation, Team Work and Value creation, to emerge as a premier Institute in the State and the Nation.";
  const INSTITUTE_MISSION = [
    "To impart quality professional education that meets the needs of present and emerging technological world.",
    "To strive for student achievement and success, while preparing them for life, career and leadership.",
    "To produce graduates with professional ethics and responsibility towards the development of industry and the society and for sustainable development.",
    "To ensure abilities in the graduates to lead technical and management teams for conception, development and management of projects for industrial and national development.",
    "To forge mutually beneficial relationships with government organizations, industries, society and the alumni."
  ];

  const DEPTS = [
    { code: "IT", name: "Information Technology", hodId: "hod.it", hodName: "Dr. S. Prakash Rao" },
    { code: "CSE", name: "Computer Science & Engineering", hodId: "hod.cse", hodName: "Dr. K. Anitha Reddy" },
    { code: "AI & DS", name: "Artificial Intelligence & Data Science", hodId: "hod.aids", hodName: "Dr. M. A. Rasheed" },
    { code: "ECE", name: "Electronics & Communication Engg.", hodId: "hod.ece", hodName: "Dr. R. Venkatesh" },
    { code: "ME", name: "Mechanical Engineering", hodId: "hod.me", hodName: "Dr. S. K. Mahmood" },
    { code: "CIVIL", name: "Civil Engineering", hodId: "hod.civil", hodName: "Dr. N. Srinivas" },
    { code: "MBA", name: "Master of Business Administration", hodId: "hod.mba", hodName: "Dr. Z. Fatima" }
  ];
  const DEPT_CODES = DEPTS.map((d) => d.code);
  const PO_COLS = ["PO1","PO2","PO3","PO4","PO5","PO6","PO7","PO8","PO9","PO10","PO11","PO12","PSO1","PSO2"];

  // Exact March 2026 ISLEC PDF (46 items: 1-38, 40-47; #39 omitted in PDF)
  const ITEMS = [
    [1, 1, "Cover Page", "auto"],
    [2, 1, "Certificate", "auto"],
    [3, 1, "Table of Contents", "auto"],
    [4, 1, "Vision and Mission of the Institute", "master"],
    [5, 1, "Vision and Mission of the Program (Department)", "master"],
    [6, 1, "Program Educational Objectives (PEOs)", "master"],
    [7, 1, "Program Specific Outcomes (PSOs)", "master"],
    [8, 1, "Program Outcomes (POs)", "master"],
    [9, 2, "Course Syllabus", "file"],
    [10, 2, "Course Outcomes (COs)", "form"],
    [11, 2, "Course Outcomes Mapping with POs and PSOs", "form"],
    [12, 2, "Justification for CO-PO and CO-PSO mapping", "form"],
    [13, 2, "Class roll list", "master"],
    [14, 2, "Academic Calendar / Almanac", "master"],
    [15, 2, "Class time table and Individual time table", "master"],
    [16, 2, "Course delivery program", "form"],
    [17, 2, "Detailed Lesson Plan", "file"],
    [18, 3, "List of Gaps Identified (if Any)", "form"],
    [19, 3, "Mode of delivering the Identified gaps (if Any)", "form"],
    [20, 3, "Topic Beyond Syllabus Identified (if Any)", "form"],
    [21, 3, "Mode of delivering the Topics beyond syllabus (if Any)", "form"],
    [22, 3, "Daily log of topics covered", "file"],
    [23, 3, "Complete Lecture Notes/ Handouts - Unit wise", "file"],
    [24, 3, "Website related to the course", "link"],
    [25, 3, "Faculty Blogs", "link"],
    [26, 3, "Youtube channel related to the course", "link"],
    [27, 4, "Unit wise quiz, short and long answer question bank", "file"],
    [28, 4, "Activity for part A (Quizzes,class room participation/quality circle etc..)", "file"],
    [29, 4, "Quality Circle with related proof", "file"],
    [30, 4, "Social Media (Google Form ) with related proof", "link"],
    [31, 4, "Activity for part B (Assignment/Tutorial Questions etc..)", "file"],
    [32, 4, "Assignment Questions", "file"],
    [33, 4, "Tutorial classes -Proof", "file"],
    [34, 4, "Part C- Internal (CIE) Question Papers", "file"],
    [35, 4, "Samples (Best, Average, Worst) of both CIE-I, and CIE-II Exams", "file"],
    [36, 4, "University Previous year Question Papers", "file"],
    [37, 5, "List of weak and advanced learners", "form"],
    [38, 5, "Action plan for both weak and advanced learners", "form"],
    [40, 5, "Activities for weak learners, remedial classes, etc.. with proper documentation", "file"],
    [41, 5, "Activities for advanced learners, filed work, projects, NPTEL Courses etc..with proper documentation", "file"],
    [42, 5, "Attendance register", "file"],
    [43, 6, "Course end survey form, analysis and sample filled forms", "link"],
    [44, 6, "Course Attainment – EXCEL Sheet", "file"],
    [45, 6, "Course attainments sheets for CO, PO", "file"],
    [46, 6, "Result Analysis", "form"],
    [47, 6, "Action Plan to improve CO attainment next time", "form"]
  ];

  const GROUPS = [
    [1, "1. Basic Course Information (1–8)"],
    [2, "2. Course Planning & OBE (9–17)"],
    [3, "3. Teaching & Learning (18–26)"],
    [4, "4. Continuous Internal Evaluation (27–36)"],
    [5, "5. Student Performance Improvement (37–42)"],
    [6, "6. Attainment & CQI (43–47)"]
  ];

  const UPLOAD_HINTS = {
    9: "Official university/autonomous syllabus PDF for this subject.",
    10: "List of Course Outcomes (CO1–CO5) with action verbs and BTL level.",
    11: "CO–PO (PO1–PO12) and CO–PSO (PSO1–PSO2) mapping table (scale 1–3).",
    12: "Short justification explaining why each CO maps to those POs/PSOs.",
    16: "Semester course delivery plan / schedule showing lectures and assessments.",
    17: "Unit-wise detailed lesson plan (topic, date, teaching method, BTL, CO).",
    18: "Any gaps identified between university syllabus and industry/GATE needs.",
    19: "How you addressed those gaps (guest lecture, demo, lab exercise, etc.).",
    20: "Extra topics taught beyond the syllabus (if any).",
    21: "Proof/mode used to deliver topics beyond syllabus (PPT, seminar, video).",
    22: "Daily/date-wise log of topics actually covered in class (Excel or scanned PDF).",
    23: "Complete unit-wise lecture notes, handouts, or PPTs (PDF/PPTX/DOCX).",
    24: "Reference website links related to the course (NPTEL, docs, tutorials).",
    25: "Faculty blog or online article links written for students.",
    26: "YouTube playlist or lecture video links for the course topics.",
    27: "Unit-wise quiz, short-answer, and long-answer question bank PDF/DOCX.",
    28: "Part A activity proof (quiz sheet, classroom participation, score sheet).",
    29: "Quality Circle activity document and student participation proof/photos.",
    30: "Google Form quiz/poll link plus screenshot/response proof.",
    31: "Part B activity proof (assignment/tutorial problem sheet and evaluation).",
    32: "Issued assignment questions for all units (PDF/DOCX).",
    33: "Tutorial class sheet, attendance, or solved work proof.",
    34: "Internal exam (CIE-I & CIE-II) question papers with CO/BTL tags.",
    35: "Scanned Best, Average, and Worst answer scripts for BOTH CIE-I & CIE-II.",
    36: "Previous year Osmania University / Autonomous end-sem question papers.",
    37: "List of weak and advanced learners (Roll No, Name, Marks).",
    38: "Action plan explaining support for weak learners and challenges for advanced learners.",
    40: "Remedial class log, attendance, extra tests, and proof for weak learners.",
    41: "Proof of NPTEL certificates, mini-projects, workshops, or field work for advanced learners.",
    42: "Final scanned/exported subject attendance register PDF or Excel.",
    43: "Course end survey Google Form link, summary analysis, and sample filled responses.",
    44: "CO attainment calculation Excel workbook (.xlsx) with formulas.",
    45: "Final CO, PO, and PSO attainment summary sheets (PDF/XLSX).",
    46: "End-semester result analysis (pass %, grade split, toppers, failures).",
    47: "Continuous improvement (CQI) action plan to raise CO attainment next semester."
  };

  const ROLE_PAGE = {
    chairman: "chairman.html",
    dean: "dean.html",
    principal: "principal.html",
    iqac: "iqac.html",
    auditor: "auditor.html",
    hod: "hod.html",
    faculty: "faculty.html"
  };
  const ROLE_LABEL = {
    chairman: "Chairman (Super Admin 1)",
    dean: "Dean Academics (Super Admin 2)",
    principal: "Principal",
    iqac: "IQAC / NBA Coordinator",
    auditor: "Auditor (Read-Only)",
    hod: "Head of Department (Admin)",
    faculty: "Faculty"
  };

  function defaultUsers() {
    return [
      { id: "chairman", email: "chairman@islec.edu.in", pw: DEFAULT_PW, role: "chairman", name: "Chairman", designation: "Management", dept: "ALL", init: "CH", status: "Active" },
      { id: "dean", email: "dean.academics@islec.edu.in", pw: DEFAULT_PW, role: "dean", name: "Dr. Mohammed Abdul Bari", designation: "Dean Academics & Professor", dept: "ALL", init: "AB", status: "Active" },
      { id: "principal", email: "principal@islec.edu.in", pw: DEFAULT_PW, role: "principal", name: "Dr. Masood Ahmed", designation: "Principal", dept: "ALL", init: "PR", status: "Active" },
      { id: "iqac", email: "iqac@islec.edu.in", pw: DEFAULT_PW, role: "iqac", name: "Dr. Farhana Begum", designation: "IQAC / NBA Coordinator", dept: "ALL", init: "IQ", status: "Active" },
      { id: "auditor", email: "auditor@islec.edu.in", pw: DEFAULT_PW, role: "auditor", name: "External NBA Auditor", designation: "Peer Review Auditor", dept: "ALL", init: "AU", status: "Active" },

      { id: "hod.it", email: "hod.it@islec.edu.in", pw: DEFAULT_PW, role: "hod", name: "Dr. S. Prakash Rao", designation: "HoD & Professor", dept: "IT", init: "SP", status: "Active" },
      { id: "hod.cse", email: "hod.cse@islec.edu.in", pw: DEFAULT_PW, role: "hod", name: "Dr. K. Anitha Reddy", designation: "HoD & Professor", dept: "CSE", init: "KA", status: "Active" },
      { id: "hod.aids", email: "hod.aids@islec.edu.in", pw: DEFAULT_PW, role: "hod", name: "Dr. M. A. Rasheed", designation: "HoD & Professor", dept: "AI & DS", init: "MR", status: "Active" },
      { id: "hod.ece", email: "hod.ece@islec.edu.in", pw: DEFAULT_PW, role: "hod", name: "Dr. R. Venkatesh", designation: "HoD & Professor", dept: "ECE", init: "RV", status: "Active" },
      { id: "hod.me", email: "hod.me@islec.edu.in", pw: DEFAULT_PW, role: "hod", name: "Dr. S. K. Mahmood", designation: "HoD & Professor", dept: "ME", init: "SM", status: "Active" },
      { id: "hod.civil", email: "hod.civil@islec.edu.in", pw: DEFAULT_PW, role: "hod", name: "Dr. N. Srinivas", designation: "HoD & Professor", dept: "CIVIL", init: "NS", status: "Active" },
      { id: "hod.mba", email: "hod.mba@islec.edu.in", pw: DEFAULT_PW, role: "hod", name: "Dr. Z. Fatima", designation: "HoD & Professor", dept: "MBA", init: "ZF", status: "Active" },

      { id: "ahad.it", email: "ahad@islec.edu.in", pw: DEFAULT_PW, role: "faculty", name: "Dr. Abdul Ahad Afroz", designation: "Assistant Professor", dept: "IT", init: "AA", status: "Active" },
      { id: "javeed.it", email: "javeed@islec.edu.in", pw: DEFAULT_PW, role: "faculty", name: "Mr. Mohammed Javeed", designation: "Assistant Professor", dept: "IT", init: "MJ", status: "Active" },
      { id: "anita.it", email: "anita@islec.edu.in", pw: DEFAULT_PW, role: "faculty", name: "T Anita", designation: "Assistant Professor", dept: "IT", init: "TA", status: "Active" },
      { id: "imran.cse", email: "syed.imran@islec.edu.in", pw: DEFAULT_PW, role: "faculty", name: "Dr. Syed Imran", designation: "Associate Professor", dept: "CSE", init: "SI", status: "Active" },
      { id: "arvind.cse", email: "arvind@islec.edu.in", pw: DEFAULT_PW, role: "faculty", name: "Mr. Arvind Kumar", designation: "Assistant Professor", dept: "CSE", init: "AK", status: "Active" },
      { id: "ravi.ece", email: "ravi@islec.edu.in", pw: DEFAULT_PW, role: "faculty", name: "Mr. Ravi Kumar G", designation: "Assistant Professor", dept: "ECE", init: "RG", status: "Active" },
      { id: "ayesha.aids", email: "ayesha@islec.edu.in", pw: DEFAULT_PW, role: "faculty", name: "Ms. Ayesha Siddiqua", designation: "Assistant Professor", dept: "AI & DS", init: "AS", status: "Active" },
      { id: "irfan.me", email: "irfan@islec.edu.in", pw: DEFAULT_PW, role: "faculty", name: "Mr. Irfan Khan", designation: "Assistant Professor", dept: "ME", init: "IK", status: "Active" },
      { id: "ramesh.civil", email: "ramesh@islec.edu.in", pw: DEFAULT_PW, role: "faculty", name: "Mr. Ramesh Babu", designation: "Assistant Professor", dept: "CIVIL", init: "RB", status: "Active" },
      { id: "sana.mba", email: "sana@islec.edu.in", pw: DEFAULT_PW, role: "faculty", name: "Ms. Sana Parveen", designation: "Assistant Professor", dept: "MBA", init: "SP", status: "Active" }
    ];
  }

  function buildItemState(fillCount, notes) {
    notes = notes || {};
    const map = {};
    let c = 0;
    ITEMS.forEach(([sno, , , type]) => {
      if (type === "auto") {
        map[sno] = { status: "done", val: "Auto-generated from course metadata.", fileName: "", versions: [], note: "", naReason: "", v: 1 };
      } else if (type === "master") {
        map[sno] = { status: "done", val: sno === 4 ? INSTITUTE_VISION : "Inherited from approved College / Department master data.", fileName: "", versions: [], note: "", naReason: "", v: 1 };
      } else if (notes[sno]) {
        const sn = sno === 35 ? "CIE1_Scanned_Samples.pdf" : sno === 44 ? "CO_Attainment_Draft.xlsx" : sno === 23 ? "Unit1_2_Notes.pdf" : "";
        const sz = sno === 35 ? "1.8 MB" : sno === 44 ? "420 KB" : "2.4 MB";
        map[sno] = {
          status: "flagged", val: "", fileName: sn ? `${sn} (${sz})` : "",
          versions: sn ? [{ v: 1, name: sn, sizeLabel: sz, key: "", demo: true, at: "Sample" }] : [],
          note: notes[sno], naReason: "", v: 1
        };
      } else if (c < fillCount) {
        c++;
        const fname = type === "file" ? `ISLEC_Item_${sno}.pdf` : "";
        map[sno] = {
          status: "done",
          val: type === "link" ? `https://islec.edu.in/resources/${sno}` : type === "form" ? "Saved entry verified." : "",
          fileName: fname ? `${fname} (1.2 MB)` : "",
          versions: fname ? [{ v: 1, name: fname, sizeLabel: "1.2 MB", key: "", demo: true, at: "Sample" }] : [],
          note: "", naReason: "", v: 1
        };
      } else {
        map[sno] = { status: "pending", val: "", fileName: "", versions: [], note: "", naReason: "", v: 1 };
      }
    });
    return map;
  }

  function defaultStructured(code) {
    return {
      cos: [
        { co: "CO1", stmt: `Understand core concepts and formal models of ${code}.`, btl: "BTL2" },
        { co: "CO2", stmt: "Apply theoretical principles to solve standard engineering problems.", btl: "BTL3" },
        { co: "CO3", stmt: "Analyze algorithms, designs, or proofs for correctness and efficiency.", btl: "BTL4" }
      ],
      copo: {
        CO1: { PO1: 3, PO2: 2, PO3: 1, PSO1: 2 },
        CO2: { PO1: 3, PO2: 3, PO3: 2, PSO1: 3, PSO2: 1 },
        CO3: { PO1: 2, PO2: 3, PO3: 2, PO4: 2, PSO1: 2, PSO2: 2 }
      },
      lessonPlan: [
        { unit: "Unit 1", topic: "Introduction & Course Overview", date: "", method: "Chalk & Talk / PPT", btl: "BTL1", co: "CO1" }
      ],
      learners: [
        { roll: "160522737001", name: "Sample Student A", marks: "42", cat: "Weak" },
        { roll: "160522737002", name: "Sample Student B", marks: "91", cat: "Advanced" }
      ],
      remedial: [
        { date: "", day: "Tue", period: "14:20–15:20", attended: "0", mode: "Theory" }
      ]
    };
  }

  function defaultMasterDocs() {
    const deptDocs = {};
    DEPTS.forEach((d) => {
      deptDocs[d.code] = [
        { sno: 5, title: "Vision & Mission of Program", file: `${d.code}_Vision_Mission.pdf`, updated: "04 Feb 2026" },
        { sno: 6, title: "PEOs", file: `${d.code}_PEOs_R22.pdf`, updated: "04 Feb 2026" },
        { sno: 7, title: "PSOs", file: `${d.code}_PSOs_R22.pdf`, updated: "04 Feb 2026" },
        { sno: 8, title: "Program Outcomes (POs)", file: "NBA_POs_12.pdf", updated: "02 Feb 2026" },
        { sno: 13, title: "Class Roll Lists", file: `${d.code}_RollLists_2026.xlsx`, updated: "10 Feb 2026" },
        { sno: 15, title: "Class & Individual Timetables", file: `${d.code}_Timetables_2026.pdf`, updated: "11 Feb 2026" }
      ];
    });
    return {
      institute: [
        { sno: 4, title: "Vision and Mission of the Institute", file: "ISLEC_Vision_Mission_2026.pdf", updated: "02 Feb 2026" },
        { sno: 14, title: "Academic Calendar / Almanac", file: "ISLEC_Almanac_2025_26_Even.pdf", updated: "05 Feb 2026" }
      ],
      dept: deptDocs
    };
  }

  function seedCourse(id, ownerId, code, name, dept, yearSem, section, ay, status, fillCount, notes, dqac, source) {
    return {
      id, ownerId, code, name, dept, yearSem, section, ay, status,
      dqac: dqac || "",
      source: source || "Portal Entry",
      items: buildItemState(fillCount, notes),
      structured: defaultStructured(code),
      log: []
    };
  }

  function seedDb() {
    const courses = [
      seedCourse("c1", "ahad.it", "PC501IT", "Automata Theory", "IT", "III Year / V Sem", "3rd IT", "2024–25", "Dean Approved", 35, {}, "All 30 tables & 37 proofs verified.", "COURSE FILE_IT_2024_ahad pdated.docx"),
      seedCourse("c2", "ahad.it", "CS405PC", "Formal Languages & Automata", "CSE", "II Year / IV Sem", "Sec B", "2025–26", "In Progress", 10, {}, "Cross-branch subject — routes to CSE HoD.", "Portal"),
      seedCourse("c3", "ahad.it", "AD503PE", "Computational Theory for AI", "AI & DS", "III Year / V Sem", "Sec A", "2025–26", "Correction Required", 18, { 23: "Upload complete Unit 3–5 lecture notes PDF before submitting to AI & DS HoD." }, "Unit 3–5 notes pending.", "Portal"),
      seedCourse("c4", "javeed.it", "PC502IT", "Operating System", "IT", "III Year / V Sem", "IT", "2024–25", "Submitted", 31, { 44: "Pending final CO attainment Excel formula totals." }, "Check CO attainment sheet (#44).", "OS-IT COURSE FILE 24-25 (4).docx"),
      seedCourse("c5", "javeed.it", "PE732IT", "Cyber Security", "IT", "IV Year / VII Sem", "IT", "2024–25", "HoD Verified", 32, {}, "28 proofs attached. Ready for Dean sign-off.", "cyber security course file 4th year (2).docx"),
      seedCourse("c6", "javeed.it", "EC604OE", "Network Security Basics", "ECE", "III Year / VI Sem", "Sec A", "2025–26", "In Progress", 8, {}, "Cross-branch open elective — routes to ECE HoD.", "Portal"),
      seedCourse("c7", "anita.it", "PC505IT", "Software Engineering", "IT", "III Year / V Sem", "IT", "2024–25", "In Progress", 14, {}, "Template initialized (clean 1–46 numbering).", "Course FIle format IT Anitha.docx"),
      seedCourse("c8", "imran.cse", "CS401", "Database Management Systems", "CSE", "II Year / IV Sem", "Sec A", "2025–26", "Correction Required", 20, { 35: "Upload Best, Average, and Worst scanned scripts for CIE-II as well.", 44: "Missing Sheet2 CO-PO direct attainment formula totals." }, "Missing CIE-II samples & Sheet2 totals.", "Portal"),
      seedCourse("c9", "imran.cse", "CS602", "Machine Learning", "CSE", "III Year / VI Sem", "Sec B", "2025–26", "In Progress", 15, {}, "Mid-semester progress OK.", "Portal"),
      seedCourse("c10", "imran.cse", "MB205OE", "Business Analytics", "MBA", "I Year / II Sem", "Sec A", "2025–26", "Submitted", 28, {}, "Cross-branch elective submitted to MBA HoD.", "Portal"),
      seedCourse("c11", "arvind.cse", "CS801", "Cloud Computing", "CSE", "IV Year / VIII Sem", "Sec A", "2025–26", "HoD Verified", 35, {}, "All 46 items complete — ready for Dean.", "Portal"),
      seedCourse("c12", "ravi.ece", "EC402", "Digital Signal Processing", "ECE", "II Year / IV Sem", "Sec A", "2025–26", "Dean Approved", 35, {}, "Approved cleanly.", "Portal"),
      seedCourse("c13", "ayesha.aids", "AD401", "Deep Learning Foundations", "AI & DS", "II Year / IV Sem", "Sec A", "2025–26", "HoD Verified", 33, {}, "Verified by AI & DS HoD.", "Portal"),
      seedCourse("c14", "irfan.me", "ME302", "Thermodynamics", "ME", "II Year / III Sem", "Sec A", "2025–26", "In Progress", 22, {}, "Awaiting CIE-II samples (#35).", "Portal"),
      seedCourse("c15", "ramesh.civil", "CE501", "Structural Analysis", "CIVIL", "III Year / V Sem", "Sec A", "2025–26", "Submitted", 30, {}, "Submitted to CIVIL HoD for check.", "Portal"),
      seedCourse("c16", "sana.mba", "MB104", "Financial Management", "MBA", "I Year / I Sem", "Sec A", "2025–26", "Dean Approved", 35, {}, "Verified & archived.", "Portal")
    ];
    return {
      academicYear: "AY 2025–26 · Even Semester",
      semesterLocked: false,
      users: defaultUsers(),
      masterDocs: defaultMasterDocs(),
      courses,
      audit: [
        { actor: "Dr. Mohammed Abdul Bari", role: "Dean", text: "Approved PC501IT (Automata Theory), EC402 (DSP), MB104 (FM).", time: "Today, 10:15 AM" },
        { actor: "Dr. S. Prakash Rao", role: "HoD IT", text: "Verified PE732IT (Cyber Security) and sent to Dean Academics.", time: "Today, 09:42 AM" },
        { actor: "Dr. K. Anitha Reddy", role: "HoD CSE", text: "Verified CS801 (Cloud Computing); flagged CS401 (#35, #44).", time: "Yesterday, 04:18 PM" },
        { actor: "Dr. M. A. Rasheed", role: "HoD AI & DS", text: "Flagged AD503PE (#23 lecture notes) for Dr. Abdul Ahad Afroz.", time: "Yesterday, 02:05 PM" },
        { actor: "Dr. Farhana Begum", role: "IQAC", text: "Synced March 2026 ISLEC Course File Format (46 items) across 7 depts.", time: "18 Dec 2026" }
      ]
    };
  }

  function loadDb() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.courses)) {
          if (!parsed.masterDocs) parsed.masterDocs = defaultMasterDocs();
          if (!parsed.audit) parsed.audit = [];
          parsed.courses.forEach(ensureCourse);
          return parsed;
        }
      }
    } catch {}
    const fresh = seedDb();
    saveDb(fresh);
    return fresh;
  }

  function saveDb(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }

  function ensureCourse(c) {
    if (!c.structured) c.structured = defaultStructured(c.code);
    if (!c.log) c.log = [];
    if (c.dqac === undefined) c.dqac = "";
    if (!c.source) c.source = "Portal";
    ITEMS.forEach(([s]) => {
      if (!c.items[s]) c.items[s] = { status: "pending", val: "", fileName: "", versions: [], note: "", comments: [], naReason: "", v: 1 };
      if (!c.items[s].versions) c.items[s].versions = [];
      if (!c.items[s].comments) {
        c.items[s].comments = c.items[s].note
          ? [{ by: "HoD / DQAC", role: "Reviewer", text: c.items[s].note, type: "flag", at: "Previous review" }]
          : [];
      }
    });
  }

  function addItemComment(db, c, sno, actorName, actorRole, text, type) {
    ensureCourse(c);
    const it = c.items[sno];
    const clean = String(text || "").trim();
    if (!clean) return false;
    it.comments.push({ by: actorName, role: actorRole, text: clean, type: type || "comment", at: nowStamp() });
    if (type === "flag") {
      it.status = "flagged";
      it.note = clean;
      c.status = "Correction Required";
      logEvent(db, actorName, actorRole, `Flagged ${c.code} #${sno} as wrong: ${clean}`, c);
    } else if (type === "reply") {
      logEvent(db, actorName, actorRole, `Replied on ${c.code} #${sno}: ${clean}`, c);
    } else if (type === "resolved") {
      logEvent(db, actorName, actorRole, `Resolved #${sno} on ${c.code}: ${clean}`, c);
    } else {
      logEvent(db, actorName, actorRole, `Commented on ${c.code} #${sno}: ${clean}`, c);
    }
    saveDb(db);
    return true;
  }

  function nowStamp() {
    return new Date().toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  }

  function logEvent(db, actor, role, text, course) {
    if (!db.audit) db.audit = [];
    const at = nowStamp();
    db.audit.unshift({ actor, role, text, time: at });
    if (db.audit.length > 80) db.audit.length = 80;
    if (course) {
      if (!course.log) course.log = [];
      course.log.unshift({ text: `${actor}: ${text}`, at, by: actor });
      if (course.log.length > 40) course.log.length = 40;
    }
  }

  function getUser(db, id) {
    return db.users.find((u) => u.id === id) || { id, name: id, designation: "Faculty", dept: "", role: "faculty", init: (id || "U").slice(0, 2).toUpperCase(), email: id };
  }

  function authenticate(rawId, pw) {
    const db = loadDb();
    const id = String(rawId || "").trim().toLowerCase();
    const u = db.users.find((x) => x.id.toLowerCase() === id || (x.email && x.email.toLowerCase() === id));
    if (!u || u.pw !== pw) return { ok: false, error: "Invalid ID or password." };
    if (u.status !== "Active") return { ok: false, error: "This account is suspended. Contact Chairman." };
    const sess = { id: u.id, role: u.role, page: ROLE_PAGE[u.role] || "faculty.html", name: u.name, dept: u.dept, designation: u.designation, init: u.init, facultyKey: u.id };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
    return { ok: true, session: sess };
  }

  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch { return null; }
  }

  function requireRole(allowedRoles) {
    const s = getSession();
    if (!s || !allowedRoles.includes(s.role)) {
      window.location.replace("index.html");
      return null;
    }
    return s;
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "index.html";
  }

  function courseStats(c) {
    let done = 0, flagged = 0, na = 0, pending = 0, uploads = 0;
    ITEMS.forEach(([sno]) => {
      const it = c.items[sno];
      if (!it) { pending++; return; }
      if (it.status === "done") done++;
      else if (it.status === "flagged") flagged++;
      else if (it.status === "na_pending") na++;
      else pending++;
      if (it.versions && it.versions.length) uploads += it.versions.length;
    });
    const total = ITEMS.length;
    const pct = Math.round((done / total) * 100);
    return { total, done, flagged, na, pending, pct, uploads };
  }

  function deptStats(db, code) {
    const list = db.courses.filter((c) => c.dept === code);
    if (!list.length) return { total: 0, pct: 0, approved: 0, flagged: 0, waiting: 0 };
    const pct = Math.round(list.reduce((a, c) => a + courseStats(c).pct, 0) / list.length);
    const approved = list.filter((c) => c.status === "Dean Approved" || c.status === "Locked").length;
    const flagged = list.filter((c) => c.status === "Correction Required").length;
    const waiting = list.filter((c) => c.status === "Submitted" || c.status === "HoD Verified").length;
    return { total: list.length, pct, approved, flagged, waiting };
  }

  function esc(s) {
    return String(s ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  }
  function fmtBytes(bytes) {
    if (!bytes) return "0 KB";
    const kb = Math.max(1, Math.round(bytes / 1024));
    return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
  }
  function badge(s) {
    const map = {
      "Dean Approved": "b-green",
      "Locked": "b-navy",
      "HoD Verified": "b-copper",
      "Submitted": "b-blue",
      "In Progress": "b-amber",
      "Correction Required": "b-red"
    };
    return `<span class="badge ${map[s] || "b-navy"}"><span class="badge-dot"></span>${esc(s)}</span>`;
  }

  // Shared IndexedDB for real uploaded file bytes across ALL role portals
  function openFileDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error("IndexedDB unavailable")); return; }
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE, { keyPath: "key" });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function putFile(rec) {
    const db = await openFileDb();
    return new Promise((res, rej) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(rec);
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
  }
  async function getFile(key) {
    const db = await openFileDb();
    return new Promise((res, rej) => {
      const tx = db.transaction(IDB_STORE, "readonly");
      const rq = tx.objectStore(IDB_STORE).get(key);
      rq.onsuccess = () => res(rq.result || null);
      rq.onerror = () => rej(rq.error);
    });
  }
  async function deleteFile(key) {
    const db = await openFileDb();
    return new Promise((res, rej) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).delete(key);
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    });
  }
  async function clearFiles() {
    try {
      const db = await openFileDb();
      await new Promise((res, rej) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).clear();
        tx.oncomplete = () => res();
        tx.onerror = () => rej(tx.error);
      });
    } catch {}
  }

  async function resetAll() {
    await clearFiles();
    localStorage.removeItem(DB_KEY);
    return loadDb();
  }

  function buildFormatHtml(db, c) {
    const fac = getUser(db, c.ownerId);
    const p1 = ITEMS.slice(0, 26);
    const p2 = ITEMS.slice(26);
    const hdr = `<div class="cf-hdr"><img src="./islec-logo.png" alt="ISL Engineering College" /><div class="cf-addr">Approved By AICTE, Affiliated to Osmania University<br />Chandrayangutta, Bandlaguda, Hyderabad - 500005, Telangana State.<br />Email: info@islec.edu.in | Tel: 040-29880083 / 29880084</div></div>`;
    const foot = `<div class="cf-foot"><span>ISLEC</span><span>COURSE FILE FORMAT</span><span>March 2026</span></div>`;
    const rows = (arr) => arr.map(([s, , t]) => {
      const st = c.items[s]?.status || "pending";
      const lbl = st === "done" ? "Completed" : st === "flagged" ? "Flagged" : st === "na_pending" ? "N/A Pending" : "Pending";
      const col = st === "done" ? "#147a4b" : st === "flagged" ? "#b42318" : st === "na_pending" ? "#c95e24" : "#666e89";
      return `<tr><td class="sno">${s}</td><td>${esc(t)}</td><td class="st" style="color:${col};">${lbl}</td></tr>`;
    }).join("");
    return `
      <div class="cf-print-zone">
        <div class="cf-paper">
          ${hdr}
          <div><div class="cf-dept">DEPARTMENT OF ${esc(c.dept)}</div></div>
          <div class="cf-title">COURSE FILE</div>
          <table class="cf-meta">
            <tr><td>Course Name</td><td>${esc(c.name)}</td></tr>
            <tr><td>Course Code</td><td>${esc(c.code)}</td></tr>
            <tr><td>Academic Year, Semester</td><td>${esc(c.ay)}, ${esc(c.yearSem)}</td></tr>
            <tr><td>Department, Year, Section</td><td>${esc(c.dept)}, ${esc(c.yearSem)}, ${esc(c.section)}</td></tr>
            <tr><td>Name of Faculty</td><td>${esc(fac.name)} (${esc(fac.designation)})</td></tr>
          </table>
          <table class="cf-toc"><thead><tr><th style="width:52px;">S. No.</th><th>Table of Contents</th><th style="width:102px;">Status</th></tr></thead><tbody>${rows(p1)}</tbody></table>
          ${foot}
        </div>
        <div class="cf-paper">
          ${hdr}
          <table class="cf-toc"><thead><tr><th style="width:52px;">S. No.</th><th>Table of Contents</th><th style="width:102px;">Status</th></tr></thead><tbody>${rows(p2)}</tbody></table>
          <div style="margin-top:30px;display:grid;grid-template-columns:repeat(3,1fr);gap:20px;text-align:center;font-family:var(--font);font-size:11.5px;font-weight:700;color:#111a5a;">
            <div style="border-top:1px solid #222;padding-top:6px;">Faculty Signature<br /><span style="font-weight:400;font-size:10.5px;color:#444;">${esc(fac.name)}</span></div>
            <div style="border-top:1px solid #222;padding-top:6px;">Head of Department<br /><span style="font-weight:400;font-size:10.5px;color:#444;">Dept. of ${esc(c.dept)}</span></div>
            <div style="border-top:1px solid #222;padding-top:6px;">Dean Academics<br /><span style="font-weight:400;font-size:10.5px;color:#444;">Dr. Mohammed Abdul Bari</span></div>
          </div>
          ${foot}
        </div>
      </div>`;
  }

  function downloadCourseHtml(db, c) {
    const body = buildFormatHtml(db, c);
    const doc = `<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(c.code)} — ISLEC Course File</title><style>body{margin:0;padding:20px;background:#f0f2f7;font-family:Georgia,serif;color:#111}.bar{max-width:790px;margin:0 auto 14px;text-align:right;font-family:system-ui,sans-serif}.btn{padding:8px 15px;border-radius:7px;border:1px solid #111a5a;background:#111a5a;color:#fff;font-weight:700;cursor:pointer}.cf-print-zone{max-width:790px;margin:0 auto}.cf-paper{background:#fff;border:1px solid #ccc;padding:26px 32px 20px;margin-bottom:20px}.cf-hdr{text-align:center;margin-bottom:10px}.cf-hdr img{max-height:74px;max-width:100%;object-fit:contain}.cf-addr{font-size:10.5px;line-height:1.35;margin-top:4px}.cf-dept{font-size:13.5px;font-weight:700;border-bottom:1px dashed #333;display:inline-block;margin:6px 0 8px}.cf-title{text-align:center;color:#1e73be;font-size:20px;font-weight:700;margin:6px 0 14px}.cf-meta{width:82%;margin:0 auto 18px;border-collapse:collapse}.cf-meta td{border:1px solid #111;padding:6px 10px;font-size:12.5px}.cf-meta td:first-child{width:42%;font-weight:700}.cf-toc{width:100%;border-collapse:collapse}.cf-toc th{background:#8cc63f;border:1px solid #111;padding:6px 9px;font-size:12.5px;text-align:left;-webkit-print-color-adjust:exact;print-color-adjust:exact}.cf-toc td{border:1px solid #111;padding:4px 8px;font-size:11.8px}.cf-toc td.sno{width:52px;text-align:center}.cf-toc td.st{width:102px;text-align:center;font-family:system-ui,sans-serif;font-size:10.5px;font-weight:700}.cf-foot{margin-top:16px;display:flex;justify-content:space-between;font-size:10.5px}@media print{@page{size:A4 portrait;margin:10mm 12mm}body{background:#fff;padding:0}.bar{display:none}.cf-paper{border:0;padding:0;margin:0;page-break-after:always}.cf-paper:last-child{page-break-after:auto}}</style></head><body><div class="bar"><button class="btn" onclick="window.print()">Print / Save PDF</button></div>${body}</body></html>`;
    const blob = new Blob([doc], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `ISLEC_${c.code.replace(/\s+/g, "_")}_Course_File.html`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCsv(filename, headers, rows) {
    const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [headers.map(cell).join(","), ...rows.map((r) => r.map(cell).join(","))].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function downloadUploadedFile(vr, notify) {
    if (!vr) return;
    if (vr.demo || !vr.key) { if (notify) notify("Sample entry — Faculty must upload real file to download bytes"); return; }
    try {
      const rec = await getFile(vr.key);
      if (!rec || !rec.blob) { if (notify) notify("File bytes not found in this browser's storage"); return; }
      const url = URL.createObjectURL(rec.blob);
      const a = document.createElement("a");
      a.href = url; a.download = rec.name || vr.name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1200);
      if (notify) notify(`Downloading ${vr.name}`);
    } catch { if (notify) notify("Failed to read file from IndexedDB"); }
  }

  global.ERP = {
    SESSION_KEY, DB_KEY, DEFAULT_PW,
    INSTITUTE_VISION, INSTITUTE_MISSION,
    DEPTS, DEPT_CODES, PO_COLS, ITEMS, GROUPS, UPLOAD_HINTS,
    ROLE_PAGE, ROLE_LABEL,
    buildItemState, defaultStructured, ensureCourse,
    loadDb, saveDb, resetAll, logEvent, addItemComment, getUser,
    authenticate, getSession, requireRole, logout,
    courseStats, deptStats, esc, fmtBytes, nowStamp, badge,
    putFile, getFile, deleteFile, clearFiles, downloadUploadedFile,
    buildFormatHtml, downloadCourseHtml, exportCsv
  };
})(window);
