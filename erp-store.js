/* ISLEC Course File ERP — Shared Data Store, Auth, Roles, IndexedDB & Print Helpers */
(function (global) {
  "use strict";

  const SESSION_KEY = "islec_portal_session";
  const DB_KEY = "islec_erp_db_v2";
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
    { code: "IT", name: "Information Technology", hodId: "hod.it", hodName: "HoD — IT (Name Pending)" },
    { code: "CSE", name: "Computer Science & Engineering", hodId: "hod.cse", hodName: "HoD — CSE (Name Pending)" },
    { code: "AI & DS", name: "Artificial Intelligence & Data Science", hodId: "hod.aids", hodName: "HoD — AI & DS (Name Pending)" },
    { code: "ECE", name: "Electronics & Communication Engg.", hodId: "hod.ece", hodName: "HoD — ECE (Name Pending)" },
    { code: "ME", name: "Mechanical Engineering", hodId: "hod.me", hodName: "HoD — ME (Name Pending)" },
    { code: "CIVIL", name: "Civil Engineering", hodId: "hod.civil", hodName: "HoD — Civil (Name Pending)" },
    { code: "MBA", name: "Master of Business Administration", hodId: "hod.mba", hodName: "HoD — MBA (Name Pending)" }
  ];

  // 15 grouped faculty overlap / name-variant entries from ISLEC_Master_Timetable_II_III_Year_2026_27.pdf (Page 7)
  const OVERLAP_ALERTS = [
    { day: "Mon", period: "P3", faculty: "Ms. K. Nanchari", details: "IT III [DMTG] · Civil II-A [DRCS]", note: "Review assignments" },
    { day: "Tue", period: "P1", faculty: "Ms. Narjis / Mrs. Narjis B.", details: "IT III [IoT] · ECE II [PLIC]", note: "Name variant — verify" },
    { day: "Tue", period: "P2", faculty: "Mr. Rahmath Ali", details: "CSE III-C [DF] · AI & DS III-A [CS]", note: "Review assignments" },
    { day: "Wed", period: "P2–P3", faculty: "Dr. Safiuddin", details: "AI & DS III-A [RSE] · AI & DS III-B [RSE]", note: "Possible joint class" },
    { day: "Thu", period: "P2", faculty: "Mr. Diwakar Tiwary / Tiwari", details: "AI & DS II-B [FDS] · AI & DS III-B [NLP]", note: "Name variant — verify" },
    { day: "Thu", period: "P3", faculty: "Ms. K. Nanchari", details: "IT III [DMTG] · Civil II-A [DRCS]", note: "Review assignments" },
    { day: "Thu", period: "P4", faculty: "Ms. Narjis / Mrs. B Narjis", details: "IT III [IoT] · AI & DS II-A [CN]", note: "Name variant — verify" },
    { day: "Thu", period: "P5", faculty: "Dr. Safiuddin", details: "AI & DS III-A [RSE] · AI & DS III-B [RSE]", note: "Possible joint class" },
    { day: "Fri", period: "P1", faculty: "Mr. Abbad / Mr. Abbad Mohiuddin", details: "IT III [BDA] · AI & DS III-B [ML/BDA Lab B2]", note: "Name variant — verify" },
    { day: "Fri", period: "P2", faculty: "Mr. Abbad Mohiuddin", details: "AI & DS III-A [BDA] · AI & DS III-B [ML/BDA Lab B2]", note: "Review assignments" },
    { day: "Fri", period: "P3", faculty: "Mr. Diwakar Tiwari", details: "AI & DS III-A [NLP] · AI & DS III-B [NLP]", note: "Possible joint class" },
    { day: "Fri", period: "P3", faculty: "Dr. Surya Mukhi", details: "IT II [DCCN] · IT III [AI]", note: "Review assignments" },
    { day: "Fri", period: "P5", faculty: "Mr. Syed Abdul Wahab Asif", details: "AI & DS III-A [ML] · AI & DS III-B [ML]", note: "Possible joint class" },
    { day: "Sat", period: "P2", faculty: "Syeda Sufia Fatima / Ms. Sufia Fatima", details: "IT II [DBMS] · AI & DS II-B [DBMS]", note: "Name variant — verify" },
    { day: "Sat", period: "P3", faculty: "Ms. K. Nanchari", details: "IT III [DMTG] · Civil III-A [SEDD-I]", note: "Review assignments" },
    { day: "Mon", period: "P6", faculty: "Mr. Ahmed / Mr. Mohd Ahmed", details: "CSE III-C [DM] · Civil II-A [FM-II Lab]", note: "Auto-caught — verify" },
    { day: "Tue", period: "P3", faculty: "Mr. Ahmed / Mr. Mohd Ahmed", details: "CSE III-C [DM] · Civil II-A [SM-II]", note: "Auto-caught — verify" },
    { day: "Fri", period: "P3", faculty: "Mr. Ahmed / Mr. Mohd Ahmed", details: "CSE III-C [DM] · Civil II-A [SM-II]", note: "Auto-caught — verify" },
    { day: "Mon", period: "P6", faculty: "Mr. Syed Abrar Ali / Mr. Abrar Ali", details: "CSE II-A [CO Lab B2] · AI & DS II-A [OS]", note: "Auto-caught (CSE II)" },
    { day: "Wed", period: "P1", faculty: "Mr. Syed Abrar Ali / Mr. Abrar Ali", details: "CSE II-B [OS Lab B1] · AI & DS II-A [OS]", note: "Auto-caught (CSE II)" },
    { day: "Sat", period: "P5", faculty: "Mr. Syed Abrar Ali / Mr. Abrar Ali", details: "CSE II-B [OS Lab B2] · AI & DS II-A [OS]", note: "Auto-caught (CSE II)" },
    { day: "Thu", period: "P5", faculty: "Ms. Samreen Sultana / Ms. Samreen", details: "CSE II-A [CO] · IT III [AI Lab B2]", note: "Auto-caught (CSE II)" },
    { day: "Sat", period: "P1", faculty: "Ms. Samreen Sultana / Mrs. Samreen", details: "CSE II-A [CO] · AI & DS II-A [OS & CN Lab B1]", note: "Auto-caught (CSE II)" }
  ];

  const DATA_GAPS = [
    "No ME (Mechanical) or MBA department timetables supplied yet (Mr. Abbas appears on CSE II Finance & Accounting).",
    "Official names & emails pending for Chairman, Principal, IQAC Coordinator, and all 7 HoDs (PDFs had signatures/stamps only).",
    "Official faculty email IDs and confirmed home departments pending — cross-branch faculty emails are placeholder @islec.edu.in.",
    "CSE II-C and IV Year timetables for IT, CSE, AI & DS, and Civil were not supplied.",
    "Course codes missing on source sheets for AI & DS (all), Civil (all), IT DMTG, and CSE DM; ECE II Sem printed ISL24PC2201EC twice (EMTL & AEC).",
    "Mr. Abbas (CSE II F&A, ISL24UHS2101MB) is kept separate from Mr. Abbad Mohiuddin (BDA) — confirm spelling.",
    "Item #39 numbering (1–46 vs 1–47 skipping #39), Master Docs (#5–8, #13 roll lists, #14 Almanac), and CO attainment .xlsx still pending."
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

  function makeFac(id, name, dept, designation, email) {
    const clean = name.replace(/^(Dr|Mr|Ms|Mrs|Prof)\.?\s+/i, "").trim();
    const parts = clean.split(/[\s\-/]+/).filter(Boolean);
    const init = (parts.length >= 2 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] || id).slice(0, 2)).toUpperCase();
    return { id, email: email || `${id}@islec.edu.in`, pw: DEFAULT_PW, role: "faculty", name, designation: designation || "Faculty", dept, init, status: "Active" };
  }

  function defaultUsers() {
    return [
      { id: "chairman", email: "chairman@islec.edu.in", pw: DEFAULT_PW, role: "chairman", name: "Chairman", designation: "Management", dept: "ALL", init: "CH", status: "Active" },
      { id: "dean", email: "dean.academics@islec.edu.in", pw: DEFAULT_PW, role: "dean", name: "Dr. Mohammed Abdul Bari", designation: "Dean Academics & Professor", dept: "ALL", init: "AB", status: "Active" },
      { id: "principal", email: "principal@islec.edu.in", pw: DEFAULT_PW, role: "principal", name: "Principal (Name Pending)", designation: "Principal", dept: "ALL", init: "PR", status: "Active" },
      { id: "iqac", email: "iqac@islec.edu.in", pw: DEFAULT_PW, role: "iqac", name: "IQAC / NBA Coordinator", designation: "Coordinator (Name Pending)", dept: "ALL", init: "IQ", status: "Active" },
      { id: "auditor", email: "auditor@islec.edu.in", pw: DEFAULT_PW, role: "auditor", name: "External NBA Auditor", designation: "Peer Review Auditor", dept: "ALL", init: "AU", status: "Active" },

      { id: "hod.it", email: "hod.it@islec.edu.in", pw: DEFAULT_PW, role: "hod", name: "HoD — IT (Name Pending)", designation: "Head of Department", dept: "IT", init: "IT", status: "Active" },
      { id: "hod.cse", email: "hod.cse@islec.edu.in", pw: DEFAULT_PW, role: "hod", name: "HoD — CSE (Name Pending)", designation: "Head of Department", dept: "CSE", init: "CS", status: "Active" },
      { id: "hod.aids", email: "hod.aids@islec.edu.in", pw: DEFAULT_PW, role: "hod", name: "HoD — AI & DS (Name Pending)", designation: "Head of Department", dept: "AI & DS", init: "AD", status: "Active" },
      { id: "hod.ece", email: "hod.ece@islec.edu.in", pw: DEFAULT_PW, role: "hod", name: "HoD — ECE (Name Pending)", designation: "Head of Department", dept: "ECE", init: "EC", status: "Active" },
      { id: "hod.me", email: "hod.me@islec.edu.in", pw: DEFAULT_PW, role: "hod", name: "HoD — ME (Name Pending)", designation: "Head of Department", dept: "ME", init: "ME", status: "Active" },
      { id: "hod.civil", email: "hod.civil@islec.edu.in", pw: DEFAULT_PW, role: "hod", name: "HoD — Civil (Name Pending)", designation: "Head of Department", dept: "CIVIL", init: "CE", status: "Active" },
      { id: "hod.mba", email: "hod.mba@islec.edu.in", pw: DEFAULT_PW, role: "hod", name: "HoD — MBA (Name Pending)", designation: "Head of Department", dept: "MBA", init: "MB", status: "Active" },

      // Verified real faculty from ISLEC Even Semester 2026-27 timetables (w.e.f. 28-12-2026) + IT .docx files
      makeFac("ahad.it", "Dr. Abdul Ahad Afroz", "IT", "Faculty (IT)", "ahad@islec.edu.in"),
      makeFac("mujeeb.it", "Mr. Syed Mujeeb-Ul-Hassan", "IT", "Faculty (IT)"),
      makeFac("sufia.it", "Syeda Sufia Fatima", "IT", "Faculty (IT / AI & DS)"),
      makeFac("sarmast.it", "Mr. Syed Shah Mahmood Sarmast", "IT", "Faculty (IT)"),
      makeFac("suryamukhi.it", "Dr. Surya Mukhi", "IT", "Faculty (IT / AI & DS)"),
      makeFac("asadullah.it", "Dr. Syed Asadullah Hussaini", "IT", "Faculty (IT / CSE)"),
      makeFac("shoaib.it", "Mr. Shoaib / Mr. Syed Ishaq Bhai", "IT", "Lab Faculty (IT Lab 2)"),
      makeFac("javeed.it", "Mr. Mohammed Javeed", "IT", "Faculty (IT — 2024-25 Docs)"),

      makeFac("anita.it", "Ms. T. Anitha", "CSE", "Faculty (CSE / IT Docs)"),
      makeFac("zainlabuddin.cse", "Dr. Md Zainlabuddin", "CSE", "Faculty (CSE)"),
      makeFac("nikath.cse", "Ms. S. Nikath", "CSE", "Faculty (CSE)"),
      makeFac("jameel.cse", "Dr. Mohammed Jameel Hashmi", "CSE", "Faculty (CSE)"),
      makeFac("rahmath.cse", "Mr. Rahmath Ali", "CSE", "Faculty (CSE / AI & DS)"),
      makeFac("wahab.cse", "Mr. Syed Abdul Wahab Asif", "CSE", "Faculty (CSE / AI & DS)"),
      makeFac("rehan.cse", "Mr. Rehan Shaik", "CSE", "Faculty (CSE / AI & DS)"),
      makeFac("nausheen.cse", "Ms. Nausheen", "CSE", "Faculty (CSE)"),
      makeFac("heena.cse", "Ms. Heena Yasmin", "CSE", "Faculty (CSE)"),
      makeFac("harindar.cse", "Mr. Harindar Reddy", "CSE", "Faculty (CSE / AI & DS)"),
      makeFac("ijteba.cse", "Dr. Ijteba Sultana", "CSE", "Faculty (CSE)"),
      makeFac("abrar.cse", "Mr. Syed Abrar Ali", "CSE", "Faculty (CSE / AI & DS)"),
      makeFac("ayesha.cse", "Ms. Ayesha", "CSE", "Lab Faculty (CSE)"),
      makeFac("mahmood.cse", "Mr. Mahmood", "CSE", "Faculty (CSE)"),
      makeFac("rana.mt", "Ms. Rana", "CSE", "Faculty (Maths — CSE II)"),

      makeFac("abbad.aids", "Mr. Abbad Mohiuddin", "AI & DS", "Faculty (AI & DS / IT)"),
      makeFac("diwakar.aids", "Mr. Diwakar Tiwari", "AI & DS", "Faculty (AI & DS)"),
      makeFac("huma.aids", "Ms. Huma Sania", "AI & DS", "Faculty (AI & DS)"),
      makeFac("shagufta.aids", "Ms. Shagufta Mohammadi", "AI & DS", "Faculty (AI & DS)"),
      makeFac("shahnoor.aids", "Mrs. Shahnoor", "AI & DS", "Faculty (AI & DS / IT)"),
      makeFac("safiuddin.aids", "Dr. Mohammad Safiuddin", "AI & DS", "Faculty (AI & DS / ECE)"),

      makeFac("ahsan.ece", "Mr. Ahsan Jameel", "ECE", "Faculty (ECE)"),
      makeFac("azeem.ece", "Mr. Shaik Azeemuddin", "ECE", "Faculty (ECE)"),
      makeFac("narjis.ece", "Mrs. Narjis B.", "ECE", "Faculty (ECE / AI & DS / IT)"),
      makeFac("suresh.ece", "Mr. K. Suresh", "ECE", "Faculty (ECE / IT)"),
      makeFac("samreen.ece", "Mrs. Samreen Sultana", "ECE", "Faculty (ECE / CSE / AI & DS / IT)"),
      makeFac("abdullah.ece", "Mr. Abdullah Omer Bafleh", "ECE", "Lab Faculty (ECE)"),
      makeFac("juveria.ece", "Ms. Juveria Fatima", "ECE", "Lab Faculty (ECE)"),
      makeFac("zafar.ece", "Mr. Zafar Mahmood", "ECE", "Faculty (ECE)"),

      makeFac("shakeeb.civil", "Mr. Salahuddin Shakeeb", "CIVIL", "Faculty (Civil / ECE)"),
      makeFac("ishaq.civil", "Mr. MD. Ishaq Pasha", "CIVIL", "Faculty (Civil / CSE)"),
      makeFac("nanchari.civil", "Ms. K. Nanchari", "CIVIL", "Faculty (Civil / IT)"),
      makeFac("ahmed.civil", "Mr. Mohd Ahmed", "CIVIL", "Faculty (Civil / CSE)"),

      makeFac("abbas.mba", "Mr. Abbas", "MBA", "Faculty (F&A — CSE II)")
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
    const ttByDept = {
      IT: "IT_II_III_Year.pdf · IT Lab Occupancy 2026-27.pdf",
      CSE: "CSE_III_Year_VI_Sem.pdf · II Year Sec-A/B/D IV Sem TT.pdf",
      "AI & DS": "AI_DS_II_III_Year.pdf · lab occupancy ai&ds.pdf",
      ECE: "ECE_II_III_IV_Year.pdf · Lab occupancy ECE.pdf",
      CIVIL: "Civil_II_III_Year.pdf",
      ME: "Pending upload",
      MBA: "Pending upload"
    };
    const deptDocs = {};
    DEPTS.forEach((d) => {
      const hasTT = ttByDept[d.code] && ttByDept[d.code] !== "Pending upload";
      deptDocs[d.code] = [
        { sno: 5, title: "Vision & Mission of Program", file: `${d.code}_Vision_Mission (Pending)`, updated: "Pending" },
        { sno: 6, title: "PEOs", file: `${d.code}_PEOs (Pending)`, updated: "Pending" },
        { sno: 7, title: "PSOs", file: `${d.code}_PSOs (Pending)`, updated: "Pending" },
        { sno: 8, title: "Program Outcomes (POs)", file: "NBA_POs_12 (Pending)", updated: "Pending" },
        { sno: 13, title: "Class Roll Lists", file: `${d.code}_RollLists (Pending)`, updated: "Pending" },
        { sno: 15, title: "Class & Individual Timetables", file: ttByDept[d.code] || "Pending upload", updated: hasTT ? "28 Dec 2026" : "Pending" }
      ];
    });
    return {
      institute: [
        { sno: 4, title: "Vision and Mission of the Institute", file: "ISLEC_Vision_Mission_2026 (Verbatim text loaded)", updated: "28 Dec 2026" },
        { sno: 14, title: "Academic Calendar / Almanac", file: "Pending upload (Master TT: ISLEC_Master_Timetable_II_III_Year_2026_27.pdf)", updated: "28 Dec 2026" }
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
    let seq = 1;
    const real = (ownerId, code, name, dept, yearSem, section, dqac, source) =>
      seedCourse(`t${seq++}`, ownerId, code, name, dept, yearSem, section, "2026–27", "In Progress", 0, {}, dqac || "", source);

    const courses = [
      // === Real AY 2024-25 IT .docx reference files (keep realistic progress for review/proof testing) ===
      seedCourse("c1", "ahad.it", "PC501IT", "Automata Theory", "IT", "III Year / V Sem", "3rd IT", "2024–25", "Dean Approved", 35, {}, "AY 2024–25 reference file. All 30 tables & 37 proofs verified.", "COURSE FILE_IT_2024_ahad pdated.docx"),
      seedCourse("c4", "javeed.it", "PC502IT", "Operating System", "IT", "III Year / V Sem", "IT", "2024–25", "Submitted", 31, { 44: "Pending final CO attainment Excel formula totals." }, "AY 2024–25 reference file. Check CO attainment sheet (#44).", "OS-IT COURSE FILE 24-25 (4).docx"),
      seedCourse("c5", "javeed.it", "PE732IT", "Cyber Security", "IT", "IV Year / VII Sem", "IT", "2024–25", "HoD Verified", 32, {}, "AY 2024–25 reference file. 28 proofs attached — ready for Dean sign-off.", "cyber security course file 4th year (2).docx"),
      seedCourse("c7", "anita.it", "PC505IT", "Software Engineering", "IT", "III Year / V Sem", "IT", "2024–25", "In Progress", 14, {}, "AY 2024–25 template (clean 1–46 numbering).", "Course FIle format IT Anitha.docx"),

      // === IT — II Year IV Sem (Room 203, w.e.f. 28-12-2026) ===
      real("mujeeb.it", "ISL24UPC2201IT", "OOPS Using Java", "IT", "II Year / IV Sem", "Rm 203", "Room 203", "IT IV Sem TT"),
      real("sufia.it", "ISL24UPC2202IT", "Data Management System", "IT", "II Year / IV Sem", "Rm 203", "Room 203", "IT IV Sem TT"),
      real("sarmast.it", "ISL24UBE2201EC", "Computer Organisation & Microprocessor", "IT", "II Year / IV Sem", "Rm 203", "Room 203", "IT IV Sem TT"),
      real("ahad.it", "ISL24UPC2203IT", "Analysis & Design of Algorithms", "IT", "II Year / IV Sem", "Rm 203", "Room 203", "IT IV Sem TT"),
      real("suryamukhi.it", "ISL24UPC2204IT", "Data Communication & Computer Networks", "IT", "II Year / IV Sem", "Rm 203", "Room 203", "IT IV Sem TT"),
      real("shahnoor.aids", "ISL24UHS2201EG", "Effective Technical Communication", "IT", "II Year / IV Sem", "Rm 203", "Cross-branch (AI & DS/H&S) · Room 203", "IT IV Sem TT"),
      real("mujeeb.it", "ISL24UPC2291IT", "OOPS Using Java Lab", "IT", "II Year / IV Sem", "IT Lab 1", "IT Lab 1", "IT Lab Occupancy"),
      real("sufia.it", "ISL24UPC2292IT", "Data Management System Lab", "IT", "II Year / IV Sem", "IT Lab 1", "IT Lab 1", "IT Lab Occupancy"),
      real("suresh.ece", "ISL24UPC2293IT", "Data Communication & Computer Networks Lab", "IT", "II Year / IV Sem", "IT Lab 1", "Cross-branch (ECE) · IT Lab 1", "IT Lab Occupancy"),

      // === IT — III Year VI Sem (Room 202, w.e.f. 28-12-2026) ===
      real("narjis.ece", "ISL24UPC3201IT", "Internet of Things", "IT", "III Year / VI Sem", "Rm 202", "Cross-branch (ECE) · Room 202", "IT VI Sem TT"),
      real("ahad.it", "ISL24UPC3202IT", "Artificial Intelligence", "IT", "III Year / VI Sem", "Rm 202", "Shared w/ Dr. Surya Mukhi · Room 202", "IT VI Sem TT"),
      real("asadullah.it", "ISL24UPC3203IT", "Deep Learning", "IT", "III Year / VI Sem", "Rm 202", "Room 202", "IT VI Sem TT"),
      real("abbad.aids", "ISL24UPE3231IT", "Big Data Analytics (PE II)", "IT", "III Year / VI Sem", "Rm 202", "Cross-branch (AI & DS) · Room 202", "IT VI Sem TT"),
      real("mujeeb.it", "ISL24UPE3221IT", "Network Security & Cryptography (PE III)", "IT", "III Year / VI Sem", "Rm 202", "Room 202", "IT VI Sem TT"),
      real("nanchari.civil", "IT-DMTG (TBD)", "Disaster Mitigation", "IT", "III Year / VI Sem", "Rm 202", "Cross-branch (Civil) · Code TBD · Room 202", "IT VI Sem TT"),
      real("suryamukhi.it", "ISL24UPC3291IT", "Internet of Things Lab", "IT", "III Year / VI Sem", "Rm 202", "Batch 1 & 2 · Verify lab room", "IT VI Sem TT"),
      real("samreen.ece", "ISL24UPC3292IT", "Artificial Intelligence Lab", "IT", "III Year / VI Sem", "IT Lab 1", "Cross-branch (ECE) · Lab sheet lists Dr. Surya Mukhi", "IT Lab Occupancy"),
      real("shoaib.it", "ISL24UPC3293IT", "Deep Learning Lab", "IT", "III Year / VI Sem", "IT Lab 2", "IT Lab 2 · Joint: Shoaib / Syed Ishaq Bhai", "IT Lab Occupancy"),

      // === CSE — II Year IV Sem Sec A (Room 02) ===
      real("abbas.mba", "ISL24UHS2101MB", "Finance & Accounting", "CSE", "II Year / IV Sem", "Sec A (Rm 02)", "Cross-branch (MBA/H&S)", "CSE II-A TT"),
      real("rana.mt", "ISL24UBS2103MT", "Mathematics-III (Prob. & Stats)", "CSE", "II Year / IV Sem", "Sec A (Rm 02)", "Maths Dept", "CSE II-A TT"),
      real("anita.it", "ISL24UPC2201CS", "Operating System", "CSE", "II Year / IV Sem", "Sec A (Rm 02)", "Room 02", "CSE II-A TT"),
      real("samreen.ece", "ISL24UPC2202CS", "Computer Organization", "CSE", "II Year / IV Sem", "Sec A (Rm 02)", "Cross-branch (ECE)", "CSE II-A TT"),
      real("nikath.cse", "ISL24UPC2203CS", "Database Management Systems", "CSE", "II Year / IV Sem", "Sec A (Rm 02)", "Room 02", "CSE II-A TT"),
      real("harindar.cse", "ISL24UPC2204CS", "OOPs Using Java", "CSE", "II Year / IV Sem", "Sec A (Rm 02)", "Room 02", "CSE II-A TT"),
      real("ijteba.cse", "ISL24UPC2205CS", "Computer Networks", "CSE", "II Year / IV Sem", "Sec A (Rm 02)", "Room 02", "CSE II-A TT"),
      real("abrar.cse", "ISL24UPC2292CS", "Computer Organization Lab", "CSE", "II Year / IV Sem", "Sec A (LAB-03)", "LAB-03", "CSE II-A TT"),
      real("anita.it", "ISL24UPC2291CS", "Operating System Lab", "CSE", "II Year / IV Sem", "Sec A (LAB-04)", "LAB-04", "CSE II-A TT"),
      real("heena.cse", "ISL24UPC2293CS", "Database Management Systems Lab", "CSE", "II Year / IV Sem", "Sec A (LAB-01)", "LAB-01", "CSE II-A TT"),
      real("ayesha.cse", "ISL24UPC2294CS", "OOPs Lab", "CSE", "II Year / IV Sem", "Sec A (LAB-03/04)", "Joint: Ms. Ayesha / Ms. Nausheen", "CSE II-A TT"),

      // === CSE — II Year IV Sem Sec B (Room 03) ===
      real("abbas.mba", "ISL24UHS2101MB", "Finance & Accounting", "CSE", "II Year / IV Sem", "Sec B (Rm 03)", "Cross-branch (MBA/H&S)", "CSE II-B TT"),
      real("rana.mt", "ISL24UBS2103MT", "Mathematics-III (Prob. & Stats)", "CSE", "II Year / IV Sem", "Sec B (Rm 03)", "Maths Dept", "CSE II-B TT"),
      real("anita.it", "ISL24UPC2201CS", "Operating System", "CSE", "II Year / IV Sem", "Sec B (Rm 03)", "Room 03", "CSE II-B TT"),
      real("mahmood.cse", "ISL24UPC2202CS", "Computer Organization", "CSE", "II Year / IV Sem", "Sec B (Rm 03)", "Room 03", "CSE II-B TT"),
      real("heena.cse", "ISL24UPC2203CS", "Database Management Systems", "CSE", "II Year / IV Sem", "Sec B (Rm 03)", "Room 03", "CSE II-B TT"),
      real("harindar.cse", "ISL24UPC2204CS", "OOPs Using Java", "CSE", "II Year / IV Sem", "Sec B (Rm 03)", "Room 03", "CSE II-B TT"),
      real("ijteba.cse", "ISL24UPC2205CS", "Computer Networks", "CSE", "II Year / IV Sem", "Sec B (Rm 03)", "Room 03", "CSE II-B TT"),
      real("ijteba.cse", "ISL24UPC2292CS", "Computer Organization Lab", "CSE", "II Year / IV Sem", "Sec B (LAB-03)", "LAB-03", "CSE II-B TT"),
      real("abrar.cse", "ISL24UPC2291CS", "Operating System Lab", "CSE", "II Year / IV Sem", "Sec B (LAB-04)", "LAB-04", "CSE II-B TT"),
      real("heena.cse", "ISL24UPC2293CS", "Database Management Systems Lab", "CSE", "II Year / IV Sem", "Sec B (LAB-01)", "Joint: Ms. Heena Yasmin / Ms. Nausheen", "CSE II-B TT"),
      real("ayesha.cse", "ISL24UPC2294CS", "OOPs Lab", "CSE", "II Year / IV Sem", "Sec B (LAB-03/04)", "Joint: Ms. Ayesha / Ms. Nausheen", "CSE II-B TT"),

      // === CSE — II Year IV Sem Sec D (Room 04) ===
      real("abbas.mba", "ISL24UHS2101MB", "Finance & Accounting", "CSE", "II Year / IV Sem", "Sec D (Rm 04)", "Cross-branch (MBA/H&S)", "CSE II-D TT"),
      real("rana.mt", "ISL24UBS2103MT", "Mathematics-III (Prob. & Stats)", "CSE", "II Year / IV Sem", "Sec D (Rm 04)", "Maths Dept", "CSE II-D TT"),
      real("anita.it", "ISL24UPC2201CS", "Operating System", "CSE", "II Year / IV Sem", "Sec D (Rm 04)", "Room 04", "CSE II-D TT"),
      real("mahmood.cse", "ISL24UPC2202CS", "Computer Organization", "CSE", "II Year / IV Sem", "Sec D (Rm 04)", "Room 04", "CSE II-D TT"),
      real("heena.cse", "ISL24UPC2203CS", "Database Management Systems", "CSE", "II Year / IV Sem", "Sec D (Rm 04)", "Room 04", "CSE II-D TT"),
      real("harindar.cse", "ISL24UPC2204CS", "OOPs Using Java", "CSE", "II Year / IV Sem", "Sec D (Rm 04)", "Room 04", "CSE II-D TT"),
      real("ijteba.cse", "ISL24UPC2205CS", "Computer Networks", "CSE", "II Year / IV Sem", "Sec D (Rm 04)", "Room 04", "CSE II-D TT"),
      real("ijteba.cse", "ISL24UPC2292CS", "Computer Organization Lab", "CSE", "II Year / IV Sem", "Sec D (LAB-03)", "LAB-03", "CSE II-D TT"),
      real("anita.it", "ISL24UPC2291CS", "Operating System Lab", "CSE", "II Year / IV Sem", "Sec D (LAB-04)", "LAB-04", "CSE II-D TT"),
      real("heena.cse", "ISL24UPC2293CS", "Database Management Systems Lab", "CSE", "II Year / IV Sem", "Sec D (LAB-01)", "LAB-01", "CSE II-D TT"),
      real("ayesha.cse", "ISL24UPC2294CS", "OOPs Lab", "CSE", "II Year / IV Sem", "Sec D (LAB-03/04)", "Joint: Ms. Ayesha / Ms. Nausheen", "CSE II-D TT"),

      // === CSE — III Year VI Sem Sec A (Room 05) ===
      real("zainlabuddin.cse", "ISL24UPC3201CS", "Compiler Design", "CSE", "III Year / VI Sem", "Sec A (Rm 05)", "Room 05", "CSE III-A TT"),
      real("nikath.cse", "ISL24UPC3202CS", "Design & Analysis of Algorithms", "CSE", "III Year / VI Sem", "Sec A (Rm 05)", "Room 05", "CSE III-A TT"),
      real("jameel.cse", "ISL24UPC3203CS", "Machine Learning", "CSE", "III Year / VI Sem", "Sec A (Rm 05)", "Room 05", "CSE III-A TT"),
      real("rahmath.cse", "ISL24UPC3204CS", "Digital Forensics", "CSE", "III Year / VI Sem", "Sec A (Rm 05)", "Room 05", "CSE III-A TT"),
      real("asadullah.it", "ISL24UPE3206CS", "Software Quality Assurance & Testing (PE II)", "CSE", "III Year / VI Sem", "Sec A (Rm 05)", "Cross-branch (IT) · Room 05", "CSE III-A TT"),
      real("ishaq.civil", "CSE-DM (TBD)", "Disaster Management", "CSE", "III Year / VI Sem", "Sec A (Rm 05)", "Cross-branch (Civil) · Code TBD", "CSE III-A TT"),
      real("nausheen.cse", "ISL24UPC3292CS", "DAA Lab", "CSE", "III Year / VI Sem", "Sec A (Rm 05)", "Verify lab room", "CSE III-A TT"),
      real("rehan.cse", "ISL24UPC3293CS", "Machine Learning Lab", "CSE", "III Year / VI Sem", "Sec A (Rm 05)", "Verify lab room", "CSE III-A TT"),

      // === CSE — III Year VI Sem Sec B (Room 09) ===
      real("zainlabuddin.cse", "ISL24UPC3201CS", "Compiler Design", "CSE", "III Year / VI Sem", "Sec B (Rm 09)", "Room 09", "CSE III-B TT"),
      real("nikath.cse", "ISL24UPC3202CS", "Design & Analysis of Algorithms", "CSE", "III Year / VI Sem", "Sec B (Rm 09)", "Room 09", "CSE III-B TT"),
      real("wahab.cse", "ISL24UPC3203CS", "Machine Learning", "CSE", "III Year / VI Sem", "Sec B (Rm 09)", "Room 09", "CSE III-B TT"),
      real("rahmath.cse", "ISL24UPC3204CS", "Digital Forensics", "CSE", "III Year / VI Sem", "Sec B (Rm 09)", "Room 09", "CSE III-B TT"),
      real("asadullah.it", "ISL24UPE3206CS", "Software Quality Assurance & Testing (PE II)", "CSE", "III Year / VI Sem", "Sec B (Rm 09)", "Cross-branch (IT) · Room 09", "CSE III-B TT"),
      real("ishaq.civil", "CSE-DM (TBD)", "Disaster Management", "CSE", "III Year / VI Sem", "Sec B (Rm 09)", "Cross-branch (Civil) · Code TBD", "CSE III-B TT"),
      real("nausheen.cse", "ISL24UPC3292CS", "DAA Lab", "CSE", "III Year / VI Sem", "Sec B (Rm 09)", "Verify lab room", "CSE III-B TT"),
      real("rehan.cse", "ISL24UPC3293CS", "Machine Learning Lab", "CSE", "III Year / VI Sem", "Sec B (Rm 09)", "Verify lab room", "CSE III-B TT"),

      // === CSE — III Year VI Sem Sec C (Room 10) ===
      real("zainlabuddin.cse", "ISL24UPC3201CS", "Compiler Design", "CSE", "III Year / VI Sem", "Sec C (Rm 10)", "Room 10", "CSE III-C TT"),
      real("nikath.cse", "ISL24UPC3202CS", "Design & Analysis of Algorithms", "CSE", "III Year / VI Sem", "Sec C (Rm 10)", "Room 10", "CSE III-C TT"),
      real("jameel.cse", "ISL24UPC3203CS", "Machine Learning", "CSE", "III Year / VI Sem", "Sec C (Rm 10)", "Room 10", "CSE III-C TT"),
      real("rahmath.cse", "ISL24UPC3204CS", "Digital Forensics", "CSE", "III Year / VI Sem", "Sec C (Rm 10)", "Room 10", "CSE III-C TT"),
      real("asadullah.it", "ISL24UPE3206CS", "Software Quality Assurance & Testing (PE II)", "CSE", "III Year / VI Sem", "Sec C (Rm 10)", "Cross-branch (IT) · Room 10", "CSE III-C TT"),
      real("ahmed.civil", "CSE-DM (TBD)", "Disaster Management", "CSE", "III Year / VI Sem", "Sec C (Rm 10)", "Cross-branch (Civil) · Code TBD", "CSE III-C TT"),
      real("nausheen.cse", "ISL24UPC3292CS", "DAA Lab", "CSE", "III Year / VI Sem", "Sec C (Rm 10)", "Verify lab room", "CSE III-C TT"),
      real("rehan.cse", "ISL24UPC3293CS", "Machine Learning Lab", "CSE", "III Year / VI Sem", "Sec C (Rm 10)", "Verify lab room", "CSE III-C TT"),

      // === AI & DS — II Year IV Sem Sec A (Room 205) ===
      real("sufia.it", "AIDS-DBMS (TBD)", "Database Management Systems", "AI & DS", "II Year / IV Sem", "Sec A (Rm 205)", "Cross-branch (IT) · Code TBD", "AI & DS II-A TT"),
      real("abrar.cse", "AIDS-OS (TBD)", "Operating Systems", "AI & DS", "II Year / IV Sem", "Sec A (Rm 205)", "Cross-branch (CSE) · Code TBD", "AI & DS II-A TT"),
      real("narjis.ece", "AIDS-CN (TBD)", "Computer Networks", "AI & DS", "II Year / IV Sem", "Sec A (Rm 205)", "Cross-branch (ECE) · Code TBD", "AI & DS II-A TT"),
      real("diwakar.aids", "AIDS-FDS (TBD)", "Foundation of Data Science", "AI & DS", "II Year / IV Sem", "Sec A (Rm 205)", "Code TBD", "AI & DS II-A TT"),
      real("harindar.cse", "AIDS-JAVA (TBD)", "OOPs Using Java", "AI & DS", "II Year / IV Sem", "Sec A (Rm 205)", "Cross-branch (CSE) · Code TBD", "AI & DS II-A TT"),
      real("shahnoor.aids", "AIDS-ETCS (TBD)", "Effective Technical Communication Skills", "AI & DS", "II Year / IV Sem", "Sec A (Rm 205)", "Code TBD", "AI & DS II-A TT"),
      real("shagufta.aids", "AIDS-DSLAB (TBD)", "Data Science Lab", "AI & DS", "II Year / IV Sem", "Sec A (Rm 103)", "AI&DS Lab Rm 103 · Code TBD", "AI & DS Lab Occupancy"),
      real("huma.aids", "AIDS-JAVALAB (TBD)", "OOPs Using Java Lab", "AI & DS", "II Year / IV Sem", "Sec A (Rm 103)", "AI&DS Lab Rm 103 · Code TBD", "AI & DS Lab Occupancy"),
      real("samreen.ece", "AIDS-OSCNLAB (TBD)", "OS & Computer Networks Lab", "AI & DS", "II Year / IV Sem", "Sec A (CSE-04)", "CSE Lab-04 · Joint: Samreen / Shagufta", "AI & DS Lab Occupancy"),
      real("huma.aids", "AIDS-DBMSLAB (TBD)", "DBMS Lab", "AI & DS", "II Year / IV Sem", "Sec A (CSE-04)", "CSE Lab-04 · Lab sheet lists Sufia Fatima", "AI & DS Lab Occupancy"),

      // === AI & DS — II Year IV Sem Sec B (Room 204) ===
      real("sufia.it", "AIDS-DBMS (TBD)", "Database Management Systems", "AI & DS", "II Year / IV Sem", "Sec B (Rm 204)", "Cross-branch (IT) · Code TBD", "AI & DS II-B TT"),
      real("abrar.cse", "AIDS-OS (TBD)", "Operating Systems", "AI & DS", "II Year / IV Sem", "Sec B (Rm 204)", "Cross-branch (CSE) · Code TBD", "AI & DS II-B TT"),
      real("narjis.ece", "AIDS-CN (TBD)", "Computer Networks", "AI & DS", "II Year / IV Sem", "Sec B (Rm 204)", "Cross-branch (ECE) · Code TBD", "AI & DS II-B TT"),
      real("diwakar.aids", "AIDS-FDS (TBD)", "Foundation of Data Science", "AI & DS", "II Year / IV Sem", "Sec B (Rm 204)", "Code TBD", "AI & DS II-B TT"),
      real("huma.aids", "AIDS-JAVA (TBD)", "OOPs Using Java", "AI & DS", "II Year / IV Sem", "Sec B (Rm 204)", "Code TBD", "AI & DS II-B TT"),
      real("shahnoor.aids", "AIDS-ETCS (TBD)", "Effective Technical Communication Skills", "AI & DS", "II Year / IV Sem", "Sec B (Rm 204)", "Code TBD", "AI & DS II-B TT"),
      real("shagufta.aids", "AIDS-DSLAB (TBD)", "Data Science Lab", "AI & DS", "II Year / IV Sem", "Sec B (Rm 103)", "AI&DS Lab Rm 103 · Code TBD", "AI & DS Lab Occupancy"),
      real("huma.aids", "AIDS-JAVALAB (TBD)", "OOPs Using Java Lab", "AI & DS", "II Year / IV Sem", "Sec B (Rm 103)", "AI&DS Lab Rm 103 · Code TBD", "AI & DS Lab Occupancy"),
      real("samreen.ece", "AIDS-OSCNLAB (TBD)", "OS & Computer Networks Lab", "AI & DS", "II Year / IV Sem", "Sec B (CSE-04)", "CSE Lab-04 · Joint: Samreen / Shagufta", "AI & DS Lab Occupancy"),
      real("sufia.it", "AIDS-DBMSLAB (TBD)", "DBMS Lab", "AI & DS", "II Year / IV Sem", "Sec B (CSE-04)", "Cross-branch (IT) · CSE Lab-04", "AI & DS Lab Occupancy"),

      // === AI & DS — III Year VI Sem Sec A (Room 206) ===
      real("abbad.aids", "AIDS-BDA (TBD)", "Big Data Analytics", "AI & DS", "III Year / VI Sem", "Sec A (Rm 206)", "Code TBD", "AI & DS III-A TT"),
      real("wahab.cse", "AIDS-ML (TBD)", "Machine Learning", "AI & DS", "III Year / VI Sem", "Sec A (Rm 206)", "Cross-branch (CSE) · Code TBD", "AI & DS III-A TT"),
      real("suryamukhi.it", "AIDS-CC (TBD)", "Cloud Computing", "AI & DS", "III Year / VI Sem", "Sec A (Rm 206)", "Cross-branch (IT) · Code TBD", "AI & DS III-A TT"),
      real("diwakar.aids", "AIDS-NLP (TBD)", "Natural Language Processing", "AI & DS", "III Year / VI Sem", "Sec A (Rm 206)", "Code TBD", "AI & DS III-A TT"),
      real("rahmath.cse", "AIDS-CS (TBD)", "Cybersecurity", "AI & DS", "III Year / VI Sem", "Sec A (Rm 206)", "Cross-branch (CSE) · Code TBD", "AI & DS III-A TT"),
      real("abbad.aids", "AIDS-BDALAB (TBD)", "Big Data Analytics Lab", "AI & DS", "III Year / VI Sem", "Sec A (Rm 103)", "AI&DS Lab Rm 103 · Code TBD", "AI & DS Lab Occupancy"),
      real("shagufta.aids", "AIDS-MLLAB (TBD)", "Machine Learning Lab", "AI & DS", "III Year / VI Sem", "Sec A (CSE-01)", "CSE Lab-01 · Code TBD", "AI & DS Lab Occupancy"),
      real("safiuddin.aids", "AIDS-RSE (TBD)", "Road Safety Engineering (Open Elective)", "AI & DS", "III Year / VI Sem", "Sec A (Rm 206)", "Code TBD", "AI & DS III-A TT"),

      // === AI & DS — III Year VI Sem Sec B (Room 222) ===
      real("abbad.aids", "AIDS-BDA (TBD)", "Big Data Analytics", "AI & DS", "III Year / VI Sem", "Sec B (Rm 222)", "Code TBD", "AI & DS III-B TT"),
      real("wahab.cse", "AIDS-ML (TBD)", "Machine Learning", "AI & DS", "III Year / VI Sem", "Sec B (Rm 222)", "Cross-branch (CSE) · Code TBD", "AI & DS III-B TT"),
      real("suryamukhi.it", "AIDS-CC (TBD)", "Cloud Computing", "AI & DS", "III Year / VI Sem", "Sec B (Rm 222)", "Cross-branch (IT) · Code TBD", "AI & DS III-B TT"),
      real("diwakar.aids", "AIDS-NLP (TBD)", "Natural Language Processing", "AI & DS", "III Year / VI Sem", "Sec B (Rm 222)", "Code TBD", "AI & DS III-B TT"),
      real("rehan.cse", "AIDS-CS (TBD)", "Cybersecurity", "AI & DS", "III Year / VI Sem", "Sec B (Rm 222)", "Cross-branch (CSE) · Code TBD", "AI & DS III-B TT"),
      real("abbad.aids", "AIDS-BDALAB (TBD)", "Big Data Analytics Lab", "AI & DS", "III Year / VI Sem", "Sec B (Rm 103)", "AI&DS Lab Rm 103 · Code TBD", "AI & DS Lab Occupancy"),
      real("suryamukhi.it", "AIDS-MLLAB (TBD)", "Machine Learning Lab", "AI & DS", "III Year / VI Sem", "Sec B (CSE-01)", "Cross-branch (IT) · CSE Lab-01 · Joint w/ Shagufta", "AI & DS Lab Occupancy"),
      real("safiuddin.aids", "AIDS-RSE (TBD)", "Road Safety Engineering (Open Elective)", "AI & DS", "III Year / VI Sem", "Sec B (Rm 222)", "Code TBD", "AI & DS III-B TT"),

      // === ECE — II Year IV Sem (Room 315-B) ===
      real("azeem.ece", "ISL24PC2201EC", "Electromagnetic Theory & Transmission Lines", "ECE", "II Year / IV Sem", "Rm 315-B", "Verify code (ISL24PC2201EC printed twice on sheet)", "ECE II Sem TT"),
      real("ahsan.ece", "ISL24PC2201EC", "Analog Electronic Circuits", "ECE", "II Year / IV Sem", "Rm 315-B", "Verify code (ISL24PC2201EC printed twice on sheet)", "ECE II Sem TT"),
      real("ahsan.ece", "ISL24PC2202EC", "Computer Organization & Architecture", "ECE", "II Year / IV Sem", "Rm 315-B", "Room 315-B", "ECE II Sem TT"),
      real("narjis.ece", "ISL24PC2203EC", "Pulse & Linear Integrated Circuits", "ECE", "II Year / IV Sem", "Rm 315-B", "Room 315-B", "ECE II Sem TT"),
      real("suresh.ece", "ISL24PC2204EC", "Electronic Measurements & Instrumentation", "ECE", "II Year / IV Sem", "Rm 315-B", "Room 315-B", "ECE II Sem TT"),
      real("ahsan.ece", "ISL24PC2295EC", "Analog Electronic Circuits Lab", "ECE", "II Year / IV Sem", "ED Lab", "Joint: Mr. Ahsan Jameel / Mr. Abdullah Omer Bafleh", "ECE Lab Occupancy"),
      real("ahsan.ece", "ISL24PC2296EC", "Pulse & Linear IC Lab", "ECE", "II Year / IV Sem", "ED Lab", "Joint: Mr. Ahsan Jameel / Mr. Abdullah Omer Bafleh", "ECE Lab Occupancy"),

      // === ECE — III Year VI Sem (Room 208) ===
      real("azeem.ece", "ISL24UPC3201EC", "Artificial Intelligence for ECE", "ECE", "III Year / VI Sem", "Rm 208", "Room 208", "ECE III Sem TT"),
      real("suresh.ece", "ISL24UPC3202EC", "Data Communication & Computer Networks", "ECE", "III Year / VI Sem", "Rm 208", "Room 208", "ECE III Sem TT"),
      real("azeem.ece", "ISL24UPC3203EC", "VLSI Design", "ECE", "III Year / VI Sem", "Rm 208", "Room 208", "ECE III Sem TT"),
      real("samreen.ece", "ISL24UPE3204EC", "Neural Networks (PE I)", "ECE", "III Year / VI Sem", "Rm 208", "Room 208", "ECE III Sem TT"),
      real("shakeeb.civil", "ISL24UOE3101CE", "Disaster Management (OE I)", "ECE", "III Year / VI Sem", "Rm 208", "Cross-branch (Civil Dept)", "ECE III Sem TT"),
      real("azeem.ece", "ISL24UPC3291EC", "Digital Integrated Circuits Lab", "ECE", "III Year / VI Sem", "DIC Lab", "Joint: Shaik Azeemuddin / Juveria Fatima", "ECE Lab Occupancy"),
      real("suresh.ece", "ISL24UPC3292EC", "Data Comm. & Computer Networks Lab", "ECE", "III Year / VI Sem", "CN Lab", "Joint: K. Suresh / Juveria Fatima", "ECE Lab Occupancy"),

      // === ECE — IV Year VIII Sem (Room 315-A, Jan 2027) ===
      real("ahsan.ece", "PE523EC", "Global Navigation Satellite Systems (PE VI)", "ECE", "IV Year / VIII Sem", "Rm 315-A", "w.e.f. Jan 2027", "ECE IV Sem TT"),
      real("zafar.ece", "PE518EC", "Wireless Sensor Networks (PE V)", "ECE", "IV Year / VIII Sem", "Rm 315-A", "w.e.f. Jan 2027", "ECE IV Sem TT"),
      real("safiuddin.aids", "OE801CE", "Essentials of Road Safety Engineering (OE III)", "ECE", "IV Year / VIII Sem", "Rm 315-A", "Cross-branch (AI & DS) · w.e.f. Jan 2027", "ECE IV Sem TT"),
      real("hod.ece", "PW704EC", "Major Project II", "ECE", "IV Year / VIII Sem", "Rm 315-A", "Project faculty not specified on sheet", "ECE IV Sem TT"),

      // === CIVIL — II Year IV Sem Sec A ===
      real("shakeeb.civil", "CE-PE1 (TBD)", "Professional Elective I", "CIVIL", "II Year / IV Sem", "Sec A", "Code & room TBD", "Civil IV Sem TT"),
      real("ishaq.civil", "CE-HYDWR (TBD)", "Hydrology & Water Resources", "CIVIL", "II Year / IV Sem", "Sec A", "Code & room TBD", "Civil IV Sem TT"),
      real("nanchari.civil", "CE-DRCS (TBD)", "Design of Reinforced Concrete Structures", "CIVIL", "II Year / IV Sem", "Sec A", "Code & room TBD", "Civil IV Sem TT"),
      real("ishaq.civil", "CE-EG (TBD)", "Engineering Geology", "CIVIL", "II Year / IV Sem", "Sec A", "Code & room TBD", "Civil IV Sem TT"),
      real("ahmed.civil", "CE-SM2 (TBD)", "Strength of Materials II", "CIVIL", "II Year / IV Sem", "Sec A", "Class teacher: Mr. Mohd Ahmed · Code TBD", "Civil IV Sem TT"),
      real("ahmed.civil", "CE-FM2 (TBD)", "Fluid Mechanics II", "CIVIL", "II Year / IV Sem", "Sec A", "Code & room TBD", "Civil IV Sem TT"),
      real("ahmed.civil", "CE-FM2LAB (TBD)", "Fluid Mechanics II Lab", "CIVIL", "II Year / IV Sem", "Sec A", "Code & room TBD", "Civil IV Sem TT"),
      real("ishaq.civil", "CE-EGLAB (TBD)", "Engineering Geology Lab", "CIVIL", "II Year / IV Sem", "Sec A", "Code & room TBD", "Civil IV Sem TT"),

      // === CIVIL — III Year VI Sem Sec A ===
      real("ishaq.civil", "CE-WRE2 (TBD)", "Water Resources Engineering II", "CIVIL", "III Year / VI Sem", "Sec A", "Class teacher: Mr. MD. Ishaq Pasha · Code TBD", "Civil VI Sem TT"),
      real("shakeeb.civil", "CE-FE (TBD)", "Foundation Engineering", "CIVIL", "III Year / VI Sem", "Sec A", "Code & room TBD", "Civil VI Sem TT"),
      real("ahmed.civil", "CE-TOS2 (TBD)", "Theory of Structures II", "CIVIL", "III Year / VI Sem", "Sec A", "Code & room TBD", "Civil VI Sem TT"),
      real("shakeeb.civil", "CE-PE3 (TBD)", "Professional Elective III (PSC)", "CIVIL", "III Year / VI Sem", "Sec A", "Code & room TBD", "Civil VI Sem TT"),
      real("nanchari.civil", "CE-EE (TBD)", "Environmental Engineering", "CIVIL", "III Year / VI Sem", "Sec A", "Code & room TBD", "Civil VI Sem TT"),
      real("nanchari.civil", "CE-SEDD1 (TBD)", "Structural Engg. Design & Detailing I", "CIVIL", "III Year / VI Sem", "Sec A", "Code & room TBD", "Civil VI Sem TT"),
      real("ahmed.civil", "CE-EELAB (TBD)", "Environmental Engineering Lab", "CIVIL", "III Year / VI Sem", "Sec A", "Code & room TBD", "Civil VI Sem TT")
    ];

    return {
      academicYear: "AY 2026–27 · Even Semester (w.e.f. 28 Dec 2026)",
      semesterLocked: false,
      users: defaultUsers(),
      masterDocs: defaultMasterDocs(),
      courses,
      audit: [
        { actor: "System Import", role: "ERP", text: "Loaded 144 real Even Sem 2026–27 courses & 42 faculty from signed timetables (CSE, IT, AI & DS, ECE, Civil) + 4 IT 2024–25 .docx files.", time: "28 Dec 2026" },
        { actor: "Master Timetable Audit", role: "System", text: "Flagged 15 potential faculty overlap / name-variant entries from Master Timetable Page 7.", time: "28 Dec 2026" },
        { actor: "Dr. Mohammed Abdul Bari", role: "Dean", text: "Approved AY 2024–25 reference file PC501IT (Automata Theory).", time: "Reference" },
        { actor: "Pending Data", role: "System", text: "ME & MBA timetables, official HoD/Principal/IQAC names, faculty emails, and #39 numbering still pending.", time: "28 Dec 2026" }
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
    const atIso = new Date().toISOString();
    db.audit.unshift({ actor, role, text, time: at, atIso });
    if (db.audit.length > 80) db.audit.length = 80;
    if (course) {
      if (!course.log) course.log = [];
      course.log.unshift({ text: `${actor}: ${text}`, at, atIso, by: actor });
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
    const db = loadDb();
    const u = db.users.find((x) => x.id === s.id);
    if (!u || u.status !== "Active") {
      localStorage.removeItem(SESSION_KEY);
      window.location.replace("index.html");
      return null;
    }
    return s;
  }

  // Keep open tabs in sync and kick out suspended users across tabs
  if (typeof window !== "undefined" && window.addEventListener) {
    window.addEventListener("storage", (e) => {
      if (e.key === SESSION_KEY && !e.newValue) window.location.replace("index.html");
      if (e.key === DB_KEY) {
        const s = getSession();
        if (s) {
          const db = loadDb();
          const u = db.users.find((x) => x.id === s.id);
          if (!u || u.status !== "Active") {
            localStorage.removeItem(SESSION_KEY);
            window.location.replace("index.html");
          }
        }
      }
    });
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
    return String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  const ALLOWED_UPLOAD_EXT = new Set(["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "jpg", "jpeg", "png", "txt", "csv"]);
  function isValidUploadFile(file) {
    if (!file) return { ok: false, error: "No file selected." };
    if (file.size > 20 * 1024 * 1024) return { ok: false, error: "File exceeds 20 MB limit." };
    const ext = String(file.name || "").split(".").pop().toLowerCase();
    const mime = String(file.type || "").toLowerCase();
    if (!ALLOWED_UPLOAD_EXT.has(ext) || mime === "image/svg+xml" || ext === "svg") {
      return { ok: false, error: "File type not allowed. Use PDF, Office, JPG/PNG, TXT, or CSV." };
    }
    return { ok: true };
  }
  function safeUrl(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    try {
      const u = new URL(s);
      return (u.protocol === "https:" || u.protocol === "http:") ? u.href : "";
    } catch { return ""; }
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
    OVERLAP_ALERTS, DATA_GAPS,
    ROLE_PAGE, ROLE_LABEL,
    buildItemState, defaultStructured, ensureCourse,
    loadDb, saveDb, resetAll, logEvent, addItemComment, getUser,
    authenticate, getSession, requireRole, logout,
    courseStats, deptStats, esc, isValidUploadFile, safeUrl, fmtBytes, nowStamp, badge,
    putFile, getFile, deleteFile, clearFiles, downloadUploadedFile,
    buildFormatHtml, downloadCourseHtml, exportCsv
  };
})(window);
