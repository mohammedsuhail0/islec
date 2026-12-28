/* ISLEC Course File ERP — Live Even Sem 2026-27 Timetable Grid & Overlap Checker
 * Source: ISLEC_Master_Timetable_II_III_Year_2026_27.pdf (w.e.f. 28-12-2026) + ECE IV Yr (Jan 2027)
 * Static read-only JS (zero localStorage overhead).
 */
(function (global) {
  "use strict";

  const PERIODS = [
    ["P1", "09:30–10:30"],
    ["P2", "10:30–11:30"],
    ["P3", "11:30–12:30"],
    ["P4", "12:30–13:30"],
    ["P5", "14:20–15:20"],
    ["P6", "15:20–16:20"]
  ];
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const PDFS = {
    MASTER: { href: "./docs/timetables/master-2026-27.pdf", label: "Master Timetable (7 pp.)" },
    IT: { href: "./docs/timetables/it.pdf", label: "IT II & III Yr PDF" },
    CSE: { href: "./docs/timetables/cse-iii.pdf", label: "CSE III Yr PDF" },
    "AI & DS": { href: "./docs/timetables/aids.pdf", label: "AI & DS II & III Yr PDF" },
    ECE: { href: "./docs/timetables/ece.pdf", label: "ECE II, III & IV Yr PDF" },
    CIVIL: { href: "./docs/timetables/civil.pdf", label: "Civil II & III Yr PDF" }
  };

  // Canonical faculty ID matcher (handles spelling variants printed on signed dept sheets)
  const FAC_MATCH = {
    "ahad.it": ["abdul ahad"],
    "mujeeb.it": ["mujeeb"],
    "sufia.it": ["sufia fatima"],
    "sarmast.it": ["sarmast"],
    "suryamukhi.it": ["surya mukhi"],
    "asadullah.it": ["asadullah hussaini", "asad ullah hussaini"],
    "shoaib.it": ["shoaib", "syed ishaq"],
    "zainlabuddin.cse": ["zainlabuddin"],
    "nikath.cse": ["nikath"],
    "jameel.cse": ["jameel hashmi"],
    "rahmath.cse": ["rahmath ali"],
    "wahab.cse": ["wahab asif"],
    "rehan.cse": ["rehan"],
    "nausheen.cse": ["nausheen"],
    "abbad.aids": ["abbad"],
    "diwakar.aids": ["diwakar tiwari", "diwakar tiwary"],
    "huma.aids": ["huma sania"],
    "shagufta.aids": ["shagufta"],
    "shahnoor.aids": ["shahnoor"],
    "safiuddin.aids": ["safiuddin"],
    "abrar.cse": ["abrar ali"],
    "harindar.cse": ["hariender", "harindar"],
    "ahsan.ece": ["ahsan jameel"],
    "azeem.ece": ["azeemuddin"],
    "narjis.ece": ["narjis"],
    "suresh.ece": ["k. suresh", "k.suresh"],
    "samreen.ece": ["samreen"],
    "abdullah.ece": ["abdullah omer"],
    "juveria.ece": ["juveria"],
    "zafar.ece": ["zafar mahmood"],
    "shakeeb.civil": ["salahuddin shakeeb", "salauddin shakeeb"],
    "ishaq.civil": ["ishaq pasha"],
    "nanchari.civil": ["nanchari"],
    "ahmed.civil": ["mohd ahmed", "mr. ahmed"],
    "anita.it": ["t. anitha", "t.anitha", "t anitha"],
    "heena.cse": ["heena yasmin"],
    "ijteba.cse": ["ijteba"],
    "ayesha.cse": ["ms. ayesha"],
    "mahmood.cse": ["mr. mahmood"],
    "rana.mt": ["ms. rana"],
    "abbas.mba": ["mr. abbas"]
  };

  // Match a cell's faculty string to canonical user IDs (excluding generic placeholders)
  function cellFacultyIds(facStr) {
    const low = String(facStr || "").toLowerCase();
    if (!low || low.includes("all faculty") || low.includes("not specified") || low === "—") return [];
    const hits = [];
    for (const [id, keys] of Object.entries(FAC_MATCH)) {
      if (keys.some((k) => low.includes(k))) hits.push(id);
    }
    return hits;
  }

  // Slot format: [subject, faculty, kind] where kind: "" | "lab" | "proj" | "free"
  const F = (s) => [s || "—", "", "free"];
  const L = (s, f) => [s, f, "lab"];
  const P = (s, f) => [s, f || "All Faculty", "proj"];
  const C = (s, f) => [s, f, ""];

  const SECTIONS = [
    {
      id: "cse-2a", dept: "CSE", label: "CSE II Yr · IV Sem · Sec A", room: "Rm 02",
      days: {
        Mon: [C("DBMS", "Ms. S. Nikath"), C("CN", "Dr. Ijteba Sultana"), C("CO", "Ms. Samreen Sultana"), C("OS", "Ms. T. Anitha"), L("OS Lab (B1) / CO Lab (B2)", "Ms. T. Anitha / Mr. Syed Abrar Ali"), L("OS Lab (B1) / CO Lab (B2)", "Ms. T. Anitha / Mr. Syed Abrar Ali")],
        Tue: [C("FIAC", "Mr. Abbas"), C("M3", "Ms. Rana"), L("CO Lab (B1) / DBMS Lab (B2)", "Mr. Syed Abrar Ali / Ms. Heena Yasmin"), L("CO Lab (B1) / DBMS Lab (B2)", "Mr. Syed Abrar Ali / Ms. Heena Yasmin"), C("CO", "Ms. Samreen Sultana"), C("JAVA", "Mr. Harindar Reddy")],
        Wed: [C("M3", "Ms. Rana"), C("FIAC", "Mr. Abbas"), L("OOPS Lab (B1, B2)", "Ms. Ayesha / Ms. Nausheen"), L("OOPS Lab (B1, B2)", "Ms. Ayesha / Ms. Nausheen"), C("JAVA", "Mr. Harindar Reddy"), C("M3", "Ms. Rana")],
        Thu: [C("DBMS", "Ms. S. Nikath"), C("OS", "Ms. T. Anitha"), L("OS Lab (B2) / DBMS Lab (B1)", "Ms. T. Anitha / Ms. Heena Yasmin"), L("OS Lab (B2) / DBMS Lab (B1)", "Ms. T. Anitha / Ms. Heena Yasmin"), C("CO", "Ms. Samreen Sultana"), C("FIAC", "Mr. Abbas")],
        Fri: [C("JAVA", "Mr. Harindar Reddy"), C("CN", "Dr. Ijteba Sultana"), C("DBMS", "Ms. S. Nikath"), F("—"), C("FIAC", "Mr. Abbas"), C("CN", "Dr. Ijteba Sultana")],
        Sat: [C("CO", "Ms. Samreen Sultana"), C("OS", "Ms. T. Anitha"), C("DBMS", "Ms. S. Nikath"), C("JAVA", "Mr. Harindar Reddy"), C("M3", "Ms. Rana"), C("CN", "Dr. Ijteba Sultana")]
      }
    },
    {
      id: "cse-2b", dept: "CSE", label: "CSE II Yr · IV Sem · Sec B", room: "Rm 03",
      days: {
        Mon: [C("OS", "Ms. T. Anitha"), C("FIAC", "Mr. Abbas"), C("CO", "Mr. Mahmood"), C("JAVA", "Mr. Harindar Reddy"), C("DBMS", "Ms. Heena Yasmin"), C("CN", "Dr. Ijteba Sultana")],
        Tue: [C("M3", "Ms. Rana"), C("OS", "Ms. T. Anitha"), C("JAVA", "Mr. Harindar Reddy"), C("FIAC", "Mr. Abbas"), C("M3", "Ms. Rana"), C("DBMS", "Ms. Heena Yasmin")],
        Wed: [L("OS Lab (B1) / CO Lab (B2)", "Mr. Syed Abrar Ali / Dr. Ijteba Sultana"), L("OS Lab (B1) / CO Lab (B2)", "Mr. Syed Abrar Ali / Dr. Ijteba Sultana"), C("FIAC", "Mr. Abbas"), C("DBMS", "Ms. Heena Yasmin"), C("CO", "Mr. Mahmood"), C("OS", "Ms. T. Anitha")],
        Thu: [C("M3", "Ms. Rana"), C("DBMS", "Ms. Heena Yasmin"), C("M3", "Ms. Rana"), C("JAVA", "Mr. Harindar Reddy"), L("CO Lab (B1) / DBMS Lab (B2)", "Dr. Ijteba Sultana / Ms. Heena Yasmin / Ms. Nausheen"), L("CO Lab (B1) / DBMS Lab (B2)", "Dr. Ijteba Sultana / Ms. Heena Yasmin / Ms. Nausheen")],
        Fri: [L("OOPS Lab (B1, B2)", "Ms. Ayesha / Ms. Nausheen"), L("OOPS Lab (B1, B2)", "Ms. Ayesha / Ms. Nausheen"), C("CN", "Dr. Ijteba Sultana"), F("—"), C("CO", "Mr. Mahmood"), C("FIAC", "Mr. Abbas")],
        Sat: [C("CN", "Dr. Ijteba Sultana"), C("JAVA", "Mr. Harindar Reddy"), C("CO", "Mr. Mahmood"), C("CN", "Dr. Ijteba Sultana"), L("OS Lab (B2) / DBMS Lab (B1)", "Mr. Syed Abrar Ali / Ms. Heena Yasmin / Ms. Nausheen"), L("OS Lab (B2) / DBMS Lab (B1)", "Mr. Syed Abrar Ali / Ms. Heena Yasmin / Ms. Nausheen")]
      }
    },
    {
      id: "cse-2d", dept: "CSE", label: "CSE II Yr · IV Sem · Sec D", room: "Rm 04",
      days: {
        Mon: [C("JAVA", "Mr. Harindar Reddy"), C("DBMS", "Ms. Heena Yasmin"), L("OOPS Lab (B1, B2)", "Ms. Ayesha / Ms. Nausheen"), L("OOPS Lab (B1, B2)", "Ms. Ayesha / Ms. Nausheen"), C("M3", "Ms. Rana"), C("FIAC", "Mr. Abbas")],
        Tue: [C("JAVA", "Mr. Harindar Reddy"), C("CN", "Dr. Ijteba Sultana"), C("OS", "Ms. T. Anitha"), C("CN", "Dr. Ijteba Sultana"), L("OS Lab (B1) / CO Lab (B2)", "Ms. T. Anitha / Dr. Ijteba Sultana"), L("OS Lab (B1) / CO Lab (B2)", "Ms. T. Anitha / Dr. Ijteba Sultana")],
        Wed: [C("JAVA", "Mr. Harindar Reddy"), C("DBMS", "Ms. Heena Yasmin"), C("OS", "Ms. T. Anitha"), C("CN", "Dr. Ijteba Sultana"), L("CO Lab (B1) / DBMS Lab (B2)", "Dr. Ijteba Sultana / Ms. Heena Yasmin"), L("CO Lab (B1) / DBMS Lab (B2)", "Dr. Ijteba Sultana / Ms. Heena Yasmin")],
        Thu: [C("FIAC", "Mr. Abbas"), C("CO", "Mr. Mahmood"), C("CN", "Dr. Ijteba Sultana"), C("CO", "Mr. Mahmood"), C("M3", "Ms. Rana"), C("JAVA", "Mr. Harindar Reddy")],
        Fri: [C("OS", "Ms. T. Anitha"), C("DBMS", "Ms. Heena Yasmin"), C("FIAC", "Mr. Abbas"), F("—"), L("OS Lab (B2) / DBMS Lab (B1)", "Ms. T. Anitha / Ms. Heena Yasmin"), L("OS Lab (B2) / DBMS Lab (B1)", "Ms. T. Anitha / Ms. Heena Yasmin")],
        Sat: [C("M3", "Ms. Rana"), C("DBMS", "Ms. Heena Yasmin"), C("M3", "Ms. Rana"), C("OS", "Ms. T. Anitha"), C("CO", "Mr. Mahmood"), C("FIAC", "Mr. Abbas")]
      }
    },
    {
      id: "cse-3a", dept: "CSE", label: "CSE III Yr · VI Sem · Sec A", room: "Rm 05",
      days: {
        Mon: [L("ML Lab (B1) / DAA Lab (B2)", "Mr. Rehan / Ms. Nausheen"), L("ML Lab (B1) / DAA Lab (B2)", "Mr. Rehan / Ms. Nausheen"), C("SQA", "Dr. Syed Asadullah Hussaini"), C("ML", "Dr. Mohammed Jameel Hashmi"), C("CD", "Dr. Md Zainlabuddin"), C("DM", "Mr. Ishaq Pasha")],
        Tue: [C("CD", "Dr. Md Zainlabuddin"), C("DAA", "Ms. S. Nikath"), C("ML", "Dr. Mohammed Jameel Hashmi"), C("DF", "Mr. Rahmath Ali"), C("SQA", "Dr. Syed Asadullah Hussaini"), C("DM", "Mr. Ishaq Pasha")],
        Wed: [L("DAA Lab (B1) / ML Lab (B2)", "Ms. Nausheen / Mr. Rehan"), L("DAA Lab (B1) / ML Lab (B2)", "Ms. Nausheen / Mr. Rehan"), C("SQA", "Dr. Syed Asadullah Hussaini"), C("DAA", "Ms. S. Nikath"), P("Mini Project", "All Faculty"), P("Mini Project", "All Faculty")],
        Thu: [C("DF", "Mr. Rahmath Ali"), C("DAA", "Ms. S. Nikath"), F("Library"), F("Sports"), C("ML", "Dr. Mohammed Jameel Hashmi"), C("DAA", "Ms. S. Nikath")],
        Fri: [C("DF", "Mr. Rahmath Ali"), F("Tutorial"), C("CD", "Dr. Md Zainlabuddin"), F("—"), P("Summer Internship", "All Faculty"), P("Summer Internship", "All Faculty")],
        Sat: [C("SQA", "Dr. Syed Asadullah Hussaini"), C("DM", "Mr. Ishaq Pasha"), C("ML", "Dr. Mohammed Jameel Hashmi"), C("CD", "Dr. Md Zainlabuddin"), C("DF", "Mr. Rahmath Ali"), F("—")]
      }
    },
    {
      id: "cse-3b", dept: "CSE", label: "CSE III Yr · VI Sem · Sec B", room: "Rm 09",
      days: {
        Mon: [C("ML", "Mr. Wahab Asif"), C("CD", "Dr. Md Zainlabuddin"), C("DF", "Mr. Rahmath Ali"), F("Library"), C("ML", "Mr. Wahab Asif"), F("Sports")],
        Tue: [L("ML Lab (B1) / DAA Lab (B2)", "Mr. Rehan / Ms. Nausheen"), L("ML Lab (B1) / DAA Lab (B2)", "Mr. Rehan / Ms. Nausheen"), C("SQA", "Dr. Syed Asadullah Hussaini"), C("DAA", "Ms. S. Nikath"), C("DM", "Mr. Ishaq Pasha"), C("ML", "Mr. Wahab Asif")],
        Wed: [C("CD", "Dr. Md Zainlabuddin"), C("DAA", "Ms. S. Nikath"), C("ML", "Mr. Wahab Asif"), C("DF", "Mr. Rahmath Ali"), P("Mini Project", "All Faculty"), P("Mini Project", "All Faculty")],
        Thu: [C("CD", "Dr. Md Zainlabuddin"), C("SQA", "Dr. Syed Asadullah Hussaini"), L("DAA Lab (B1) / ML Lab (B2)", "Ms. Nausheen / Mr. Rehan"), L("DAA Lab (B1) / ML Lab (B2)", "Ms. Nausheen / Mr. Rehan"), P("Summer Internship", "All Faculty"), P("Summer Internship", "All Faculty")],
        Fri: [C("DAA", "Ms. S. Nikath"), F("Tutorial"), C("SQA", "Dr. Syed Asadullah Hussaini"), F("—"), C("DF", "Mr. Rahmath Ali"), F("—")],
        Sat: [C("CD", "Dr. Md Zainlabuddin"), C("DAA", "Ms. S. Nikath"), C("DM", "Mr. Ishaq Pasha"), C("SQA", "Dr. Syed Asadullah Hussaini"), C("DM", "Mr. Ishaq Pasha"), C("DF", "Mr. Rahmath Ali")]
      }
    },
    {
      id: "cse-3c", dept: "CSE", label: "CSE III Yr · VI Sem · Sec C", room: "Rm 10",
      days: {
        Mon: [C("DF", "Mr. Rahmath Ali"), C("DAA", "Ms. S. Nikath"), F("Library"), C("DAA", "Ms. S. Nikath"), C("SQA", "Dr. Syed Asadullah Hussaini"), C("DM", "Mr. Ahmed")],
        Tue: [C("SQA", "Dr. Syed Asadullah Hussaini"), C("DF", "Mr. Rahmath Ali"), C("DM", "Mr. Ahmed"), C("CD", "Dr. Md Zainlabuddin"), P("Mini Project", "All Faculty"), P("Mini Project", "All Faculty")],
        Wed: [C("SQA", "Dr. Syed Asadullah Hussaini"), C("DF", "Mr. Rahmath Ali"), C("ML", "Dr. Mohammed Jameel Hashmi"), C("CD", "Dr. Md Zainlabuddin"), C("DAA", "Ms. S. Nikath"), F("—")],
        Thu: [L("ML Lab (B1) / DAA Lab (B2)", "Mr. Rehan / Ms. Nausheen"), L("ML Lab (B1) / DAA Lab (B2)", "Mr. Rehan / Ms. Nausheen"), C("ML", "Dr. Mohammed Jameel Hashmi"), C("DF", "Mr. Rahmath Ali"), C("CD", "Dr. Md Zainlabuddin"), F("Tutorial")],
        Fri: [C("CD", "Dr. Md Zainlabuddin"), C("ML", "Dr. Mohammed Jameel Hashmi"), C("DM", "Mr. Ahmed"), F("—"), C("SQA", "Dr. Syed Asadullah Hussaini"), F("Sports")],
        Sat: [L("DAA Lab (B1) / ML Lab (B2)", "Ms. Nausheen / Mr. Rehan"), L("DAA Lab (B1) / ML Lab (B2)", "Ms. Nausheen / Mr. Rehan"), P("Summer Internship", "All Faculty"), P("Summer Internship", "All Faculty"), C("DAA", "Ms. S. Nikath"), C("ML", "Dr. Mohammed Jameel Hashmi")]
      }
    },
    {
      id: "it-2", dept: "IT", label: "IT II Yr · IV Sem", room: "Rm 203",
      days: {
        Mon: [C("COMP", "Mr. Syed Shah Mahmood Sarmast"), C("JAVA", "Mr. Syed Mujeeb-Ul-Hassan"), L("Java Lab", "Mr. Syed Mujeeb-Ul-Hassan"), L("Java Lab", "Mr. Syed Mujeeb-Ul-Hassan"), C("ADA", "Dr. Abdul Ahad Afroz"), C("ADA", "Dr. Abdul Ahad Afroz")],
        Tue: [C("JAVA", "Mr. Syed Mujeeb-Ul-Hassan"), C("DCCN", "Dr. Surya Mukhi"), P("Add-on", "Faculty not specified"), P("Add-on", "Faculty not specified"), C("COMP", "Mr. Syed Shah Mahmood Sarmast"), F("Sports")],
        Wed: [C("JAVA", "Mr. Syed Mujeeb-Ul-Hassan"), C("ADA", "Dr. Abdul Ahad Afroz"), C("ADA", "Dr. Abdul Ahad Afroz"), C("JAVA", "Mr. Syed Mujeeb-Ul-Hassan"), L("DBMS Lab", "Syeda Sufia Fatima"), L("DBMS Lab", "Syeda Sufia Fatima")],
        Thu: [C("DCCN", "Dr. Surya Mukhi"), C("DBMS", "Syeda Sufia Fatima"), C("DBMS", "Syeda Sufia Fatima"), F("Sports"), C("COMP", "Mr. Syed Shah Mahmood Sarmast"), F("Sports")],
        Fri: [C("DBMS", "Syeda Sufia Fatima"), C("COMP", "Mr. Syed Shah Mahmood Sarmast"), C("DCCN", "Dr. Surya Mukhi"), F("Tutorial"), L("DCCN Lab", "Mr. K. Suresh"), L("DCCN Lab", "Mr. K. Suresh")],
        Sat: [C("COMP", "Mr. Syed Shah Mahmood Sarmast"), C("DBMS", "Syeda Sufia Fatima"), F("Library"), C("DCCN", "Dr. Surya Mukhi"), C("ETC", "Ms. Shahnoor"), C("ETC", "Ms. Shahnoor")]
      }
    },
    {
      id: "it-3", dept: "IT", label: "IT III Yr · VI Sem", room: "Rm 202",
      days: {
        Mon: [C("NS & C", "Mr. Syed Mujeeb-Ul-Hassan"), C("DL", "Mr. Syed Asad Ullah Hussaini"), C("DMTG", "Ms. K. Nanchari"), F("Sports"), L("AI Lab (B1) / IoT Lab (B2)", "Ms. Samreen / Dr. Surya Mukhi"), L("AI Lab (B1) / IoT Lab (B2)", "Ms. Samreen / Dr. Surya Mukhi")],
        Tue: [C("IoT", "Ms. Narjis"), C("BDA", "Mr. Abbad"), C("NS & C", "Mr. Syed Mujeeb-Ul-Hassan"), C("AI", "Dr. Abdul Ahad Afroz / Dr. Surya Mukhi"), F("Library"), C("NS & C", "Mr. Syed Mujeeb-Ul-Hassan")],
        Wed: [C("IoT", "Ms. Narjis"), C("BDA", "Mr. Abbad"), C("NS & C", "Mr. Syed Mujeeb-Ul-Hassan"), C("DL", "Mr. Syed Asad Ullah Hussaini"), C("AI", "Dr. Abdul Ahad Afroz / Dr. Surya Mukhi"), F("Sports")],
        Thu: [C("DL", "Mr. Syed Asad Ullah Hussaini"), C("AI", "Dr. Abdul Ahad Afroz / Dr. Surya Mukhi"), C("DMTG", "Ms. K. Nanchari"), C("IoT", "Ms. Narjis"), L("AI Lab (B2) / DL Lab (B1)", "Ms. Samreen / Shoaib / Syed Ishaq"), L("AI Lab (B2) / DL Lab (B1)", "Ms. Samreen / Shoaib / Syed Ishaq")],
        Fri: [C("BDA", "Mr. Abbad"), C("DL", "Mr. Syed Asad Ullah Hussaini"), C("AI", "Dr. Abdul Ahad Afroz / Dr. Surya Mukhi"), F("Tutorial"), L("IoT Lab (B1) / DL Lab (B2)", "Dr. Surya Mukhi / Shoaib / Syed Ishaq"), L("IoT Lab (B1) / DL Lab (B2)", "Dr. Surya Mukhi / Shoaib / Syed Ishaq")],
        Sat: [C("BDA", "Mr. Abbad"), C("IoT", "Ms. Narjis"), C("DMTG", "Ms. K. Nanchari"), C("DMTG", "Ms. K. Nanchari"), F("Sports"), F("Library")]
      }
    },
    {
      id: "aids-2a", dept: "AI & DS", label: "AI & DS II Yr · IV Sem · Sec A", room: "Rm 205",
      days: {
        Mon: [C("DBMS", "Ms. Sufia Fatima"), C("ETCS", "Mrs. Shahnoor"), C("JAVA", "Mr. Hariender Reddy"), C("CN", "Mrs. B Narjis"), C("JAVA", "Mr. Hariender Reddy"), C("OS", "Mr. Abrar Ali")],
        Tue: [L("DS Lab (B2) / DBMS Lab (B1)", "Ms. Shagufta Mohammadi / Ms. Huma Sania"), L("DS Lab (B2) / DBMS Lab (B1)", "Ms. Shagufta Mohammadi / Ms. Huma Sania"), C("CN", "Mrs. B Narjis"), C("DBMS", "Ms. Sufia Fatima"), C("OS", "Mr. Abrar Ali"), C("ETCS", "Mrs. Shahnoor")],
        Wed: [C("OS", "Mr. Abrar Ali"), C("DBMS", "Ms. Sufia Fatima"), C("FDS", "Mr. Diwakar Tiwary"), F("Library"), C("ETCS", "Mrs. Shahnoor"), F("Tutorial")],
        Thu: [L("JAVA Lab (B1) / OS & CN Lab (B2)", "Ms. Huma Sania / Mrs. Samreen / Ms. Shagufta Mohammadi"), L("JAVA Lab (B1) / OS & CN Lab (B2)", "Ms. Huma Sania / Mrs. Samreen / Ms. Shagufta Mohammadi"), C("FDS", "Mr. Diwakar Tiwary"), C("CN", "Mrs. B Narjis"), C("FDS", "Mr. Diwakar Tiwary"), F("Tutorial")],
        Fri: [C("CN", "Mrs. B Narjis"), C("FDS", "Mr. Diwakar Tiwary"), L("DS Lab (B1) / DBMS Lab (B2)", "Ms. Shagufta Mohammadi / Ms. Huma Sania"), L("DS Lab (B1) / DBMS Lab (B2)", "Ms. Shagufta Mohammadi / Ms. Huma Sania"), C("JAVA", "Mr. Hariender Reddy"), F("Sports")],
        Sat: [L("JAVA Lab (B2) / OS & CN Lab (B1)", "Ms. Huma Sania / Mrs. Samreen / Ms. Shagufta Mohammadi"), L("JAVA Lab (B2) / OS & CN Lab (B1)", "Ms. Huma Sania / Mrs. Samreen / Ms. Shagufta Mohammadi"), C("JAVA", "Mr. Hariender Reddy"), C("ETCS", "Mrs. Shahnoor"), C("OS", "Mr. Abrar Ali"), C("DBMS", "Ms. Sufia Fatima")]
      }
    },
    {
      id: "aids-2b", dept: "AI & DS", label: "AI & DS II Yr · IV Sem · Sec B", room: "Rm 204",
      days: {
        Mon: [C("OS", "Mr. Abrar Ali"), C("JAVA", "Ms. Huma Sania"), C("FDS", "Mr. Diwakar Tiwary"), F("Library"), C("JAVA", "Ms. Huma Sania"), F("Tutorial")],
        Tue: [C("FDS", "Mr. Diwakar Tiwary"), C("DBMS", "Ms. Sufia Fatima"), L("JAVA Lab (B1) / OS & CN Lab (B2)", "Ms. Huma Sania / Mrs. Samreen / Ms. Shagufta Mohammadi"), L("JAVA Lab (B1) / OS & CN Lab (B2)", "Ms. Huma Sania / Mrs. Samreen / Ms. Shagufta Mohammadi"), C("CN", "Mrs. B Narjis"), C("OS", "Mr. Abrar Ali")],
        Wed: [C("DBMS", "Ms. Sufia Fatima"), C("ETCS", "Mrs. Shahnoor"), C("CN", "Mrs. B Narjis"), C("OS", "Mr. Abrar Ali"), L("JAVA Lab (B2) / OS & CN Lab (B1)", "Ms. Huma Sania / Mrs. Samreen / Ms. Shagufta Mohammadi"), L("JAVA Lab (B2) / OS & CN Lab (B1)", "Ms. Huma Sania / Mrs. Samreen / Ms. Shagufta Mohammadi")],
        Thu: [C("ETCS", "Mrs. Shahnoor"), C("FDS", "Mr. Diwakar Tiwary"), C("OS", "Mr. Abrar Ali"), C("JAVA", "Ms. Huma Sania"), L("DS Lab (B2) / DBMS Lab (B1)", "Ms. Shagufta Mohammadi / Ms. Sufia Fatima"), L("DS Lab (B2) / DBMS Lab (B1)", "Ms. Shagufta Mohammadi / Ms. Sufia Fatima")],
        Fri: [C("JAVA", "Ms. Huma Sania"), C("ETCS", "Mrs. Shahnoor"), C("DBMS", "Ms. Sufia Fatima"), C("CN", "Mrs. B Narjis"), C("ETCS", "Mrs. Shahnoor"), F("Tutorial")],
        Sat: [C("CN", "Mrs. B Narjis"), C("DBMS", "Ms. Sufia Fatima"), L("DS Lab (B1) / DBMS Lab (B2)", "Ms. Shagufta Mohammadi / Ms. Sufia Fatima"), L("DS Lab (B1) / DBMS Lab (B2)", "Ms. Shagufta Mohammadi / Ms. Sufia Fatima"), C("FDS", "Mr. Diwakar Tiwary"), F("Sports")]
      }
    },
    {
      id: "aids-3a", dept: "AI & DS", label: "AI & DS III Yr · VI Sem · Sec A", room: "Rm 206",
      days: {
        Mon: [C("BDA", "Mr. Abbad Mohiuddin"), C("NLP", "Mr. Diwakar Tiwari"), C("ML", "Mr. Syed Abdul Wahab Asif"), F("Library"), L("ML/BDA Lab B1", "Mrs. Shagufta / Mr. Abbad Mohiuddin"), L("ML/BDA Lab B1", "Mrs. Shagufta / Mr. Abbad Mohiuddin")],
        Tue: [C("CC", "Dr. Surya Mukhi"), C("CS", "Mr. Rahmath Ali"), F("Tutorial"), F("Library"), L("ML/BDA Lab B2", "Mrs. Shagufta / Mr. Abbad Mohiuddin"), L("ML/BDA Lab B2", "Mrs. Shagufta / Mr. Abbad Mohiuddin")],
        Wed: [C("CS", "Mr. Rahmath Ali"), C("RSE", "Dr. Safiuddin"), C("RSE", "Dr. Safiuddin"), C("CC", "Dr. Surya Mukhi"), C("NLP", "Mr. Diwakar Tiwari"), F("Tutorial")],
        Thu: [C("NLP", "Mr. Diwakar Tiwari"), C("BDA", "Mr. Abbad Mohiuddin"), C("CS", "Mr. Rahmath Ali"), C("CC", "Dr. Surya Mukhi"), C("RSE", "Dr. Safiuddin"), F("Sports")],
        Fri: [C("ML", "Mr. Syed Abdul Wahab Asif"), C("BDA", "Mr. Abbad Mohiuddin"), C("NLP", "Mr. Diwakar Tiwari"), F("Library"), C("ML", "Mr. Syed Abdul Wahab Asif"), F("Library")],
        Sat: [C("CC", "Dr. Surya Mukhi"), C("CS", "Mr. Rahmath Ali"), C("BDA", "Mr. Abbad Mohiuddin"), F("Sports"), C("ML", "Mr. Syed Abdul Wahab Asif"), F("Tutorial")]
      }
    },
    {
      id: "aids-3b", dept: "AI & DS", label: "AI & DS III Yr · VI Sem · Sec B", room: "Rm 222",
      days: {
        Mon: [C("NLP", "Mr. Diwakar Tiwari"), C("CC", "Dr. Surya Mukhi"), L("ML/BDA Lab B1", "Dr. Surya Mukhi / Ms. Shagufta / Mr. Abbad Mohiuddin"), L("ML/BDA Lab B1", "Dr. Surya Mukhi / Ms. Shagufta / Mr. Abbad Mohiuddin"), C("CS", "Mr. Rehan Shaik"), F("Library")],
        Tue: [C("BDA", "Mr. Abbad Mohiuddin"), C("ML", "Mr. Syed Abdul Wahab Asif"), C("CC", "Dr. Surya Mukhi"), C("CS", "Mr. Rehan Shaik"), F("Tutorial"), C("NLP", "Mr. Diwakar Tiwari")],
        Wed: [C("CC", "Dr. Surya Mukhi"), C("RSE", "Dr. Safiuddin"), C("RSE", "Dr. Safiuddin"), C("BDA", "Mr. Abbad Mohiuddin"), C("CS", "Mr. Rehan Shaik"), F("Library")],
        Thu: [C("BDA", "Mr. Abbad Mohiuddin"), C("NLP", "Mr. Diwakar Tiwari"), F("Tutorial"), C("ML", "Mr. Syed Abdul Wahab Asif"), C("RSE", "Dr. Safiuddin"), F("Tutorial")],
        Fri: [L("ML/BDA Lab B2", "Dr. Surya Mukhi / Ms. Shagufta / Mr. Abbad Mohiuddin"), L("ML/BDA Lab B2", "Dr. Surya Mukhi / Ms. Shagufta / Mr. Abbad Mohiuddin"), C("NLP", "Mr. Diwakar Tiwari"), F("Tutorial"), C("ML", "Mr. Syed Abdul Wahab Asif"), F("Tutorial")],
        Sat: [C("ML", "Mr. Syed Abdul Wahab Asif"), F("Tutorial"), C("CC", "Dr. Surya Mukhi"), C("CS", "Mr. Rehan Shaik"), C("BDA", "Mr. Abbad Mohiuddin"), F("Sports")]
      }
    },
    {
      id: "ece-2", dept: "ECE", label: "ECE II Yr · IV Sem", room: "Rm 315-B",
      days: {
        Mon: [C("COA", "Mr. Ahsan Jameel"), C("EMTL", "Mr. Shaik Azeemuddin"), L("AEC Lab", "Mr. Ahsan Jameel / Abdullah Omer Bafleh"), L("AEC Lab", "Mr. Ahsan Jameel / Abdullah Omer Bafleh"), F("Library"), F("Sports")],
        Tue: [C("PLIC", "Mrs. Narjis B."), C("COA", "Mr. Ahsan Jameel"), C("AEC", "Mr. Ahsan Jameel"), C("EMTL", "Mr. Shaik Azeemuddin"), L("PLIC Lab", "Mr. Ahsan Jameel / Abdullah Omer Bafleh"), L("PLIC Lab", "Mr. Ahsan Jameel / Abdullah Omer Bafleh")],
        Wed: [C("AEC", "Mr. Ahsan Jameel"), C("PLIC", "Mrs. Narjis B."), C("EMI", "K. Suresh"), C("EMI", "K. Suresh"), F("Library"), F("Sports")],
        Thu: [C("AEC", "Mr. Ahsan Jameel"), C("EMI", "K. Suresh"), C("PLIC", "Mrs. Narjis B."), C("EMTL", "Mr. Shaik Azeemuddin"), F("Library"), F("Sports")],
        Fri: [C("EMTL", "Mr. Shaik Azeemuddin"), C("COA", "Mr. Ahsan Jameel"), C("AEC", "Mr. Ahsan Jameel"), F("Sports"), F("Library"), F("Sports")],
        Sat: [C("EMI", "K. Suresh"), C("COA", "Mr. Ahsan Jameel"), C("PLIC", "Mrs. Narjis B."), F("Library"), F("Library"), F("Sports")]
      }
    },
    {
      id: "ece-3", dept: "ECE", label: "ECE III Yr · VI Sem", room: "Rm 208",
      days: {
        Mon: [C("DCCN", "Mr. K. Suresh"), C("Neural Networks", "Mrs. Samreen Sultana"), L("DCCN Lab", "Mr. K. Suresh / Ms. Juveria Fatima"), L("DCCN Lab", "Mr. K. Suresh / Ms. Juveria Fatima"), F("Library"), F("Sports")],
        Tue: [C("Neural Networks", "Mrs. Samreen Sultana"), C("VLSI", "Mr. Shaik Azeemuddin"), C("Disaster Mgmt", "Mr. Salauddin Shakeeb (Civil)"), C("Disaster Mgmt", "Mr. Salauddin Shakeeb (Civil)"), L("DIC Lab", "Mr. Shaik Azeemuddin / Ms. Juveria Fatima"), L("DIC Lab", "Mr. Shaik Azeemuddin / Ms. Juveria Fatima")],
        Wed: [C("AI", "Mr. Shaik Azeemuddin"), C("Disaster Mgmt", "Mr. Salauddin Shakeeb (Civil)"), C("VLSI", "Mr. Shaik Azeemuddin"), F("Library"), F("Library"), F("Sports")],
        Thu: [C("AI", "Mr. Shaik Azeemuddin"), C("Disaster Mgmt", "Mr. Salauddin Shakeeb (Civil)"), C("VLSI", "Mr. Shaik Azeemuddin"), C("DCCN", "Mr. K. Suresh"), F("Library"), F("Sports")],
        Fri: [C("Neural Networks", "Mrs. Samreen Sultana"), C("DCCN", "Mr. K. Suresh"), C("AI", "Mr. Shaik Azeemuddin"), F("Sports"), F("Library"), F("Sports")],
        Sat: [C("VLSI", "Mr. Shaik Azeemuddin"), C("DCCN", "Mr. K. Suresh"), C("AI", "Mr. Shaik Azeemuddin"), C("Neural Networks", "Mrs. Samreen Sultana"), F("Library"), F("Sports")]
      }
    },
    {
      id: "ece-4", dept: "ECE", label: "ECE IV Yr · VIII Sem (Jan 2027)", room: "Rm 315-A",
      days: {
        Mon: [P("Project Work-II", "Faculty not specified"), P("Project Work-II", "Faculty not specified"), P("Project Work-II", "Faculty not specified"), P("Project Work-II", "Faculty not specified"), F("—"), F("—")],
        Tue: [P("Project Work-II", "Faculty not specified"), P("Project Work-II", "Faculty not specified"), P("Project Work-II", "Faculty not specified"), P("Project Work-II", "Faculty not specified"), F("—"), F("—")],
        Wed: [C("WSN", "Mr. Zafar Mahmood"), C("WSN", "Mr. Zafar Mahmood"), C("GNSS", "Mr. Ahsan Jameel"), C("GNSS", "Mr. Ahsan Jameel"), C("ERSE", "Dr. Mohammad Safiuddin"), C("ERSE", "Dr. Mohammad Safiuddin")],
        Thu: [C("WSN", "Mr. Zafar Mahmood"), C("WSN", "Mr. Zafar Mahmood"), C("ERSE", "Dr. Mohammad Safiuddin"), C("ERSE", "Dr. Mohammad Safiuddin"), C("GNSS", "Mr. Ahsan Jameel"), C("GNSS", "Mr. Ahsan Jameel")],
        Fri: [P("Project Work-II", "Faculty not specified"), P("Project Work-II", "Faculty not specified"), P("Project Work-II", "Faculty not specified"), P("Project Work-II", "Faculty not specified"), F("—"), F("—")],
        Sat: [P("Project Work-II", "Faculty not specified"), P("Project Work-II", "Faculty not specified"), P("Project Work-II", "Faculty not specified"), P("Project Work-II", "Faculty not specified"), F("—"), F("—")]
      }
    },
    {
      id: "civil-2a", dept: "CIVIL", label: "Civil II Yr · IV Sem · Sec A", room: "TBD",
      days: {
        Mon: [C("PE-I", "Mr. Salahuddin Shakeeb"), C("HYD-WR", "Mr. MD. Ishaq Pasha"), C("DRCS", "Ms. K Nanchari"), C("DRCS", "Ms. K Nanchari"), L("FM-II Lab", "Mr. Mohd Ahmed"), L("FM-II Lab", "Mr. Mohd Ahmed")],
        Tue: [C("HYD-WR", "Mr. MD. Ishaq Pasha"), C("EG", "Mr. MD. Ishaq Pasha"), C("SM-II", "Mr. Mohd Ahmed"), C("FM-II", "Mr. Mohd Ahmed"), F("—"), F("—")],
        Wed: [C("PE-I", "Mr. Salahuddin Shakeeb"), C("SM-II", "Mr. Mohd Ahmed"), C("FM-II", "Mr. Mohd Ahmed"), C("HYD-WR", "Mr. MD. Ishaq Pasha"), L("EG Lab", "Mr. MD. Ishaq Pasha"), L("EG Lab", "Mr. MD. Ishaq Pasha")],
        Thu: [C("EG", "Mr. MD. Ishaq Pasha"), C("DRCS", "Ms. K Nanchari"), C("DRCS", "Ms. K Nanchari"), C("HYD-WR", "Mr. MD. Ishaq Pasha"), C("EG", "Mr. MD. Ishaq Pasha"), F("—")],
        Fri: [C("PE-I", "Mr. Salahuddin Shakeeb"), C("EG", "Mr. MD. Ishaq Pasha"), C("SM-II", "Mr. Mohd Ahmed"), F("Blocked"), F("—"), F("—")],
        Sat: [C("SM-II", "Mr. Mohd Ahmed"), C("FM-II", "Mr. Mohd Ahmed"), C("FM-II", "Mr. Mohd Ahmed"), C("PE-I", "Mr. Salahuddin Shakeeb"), F("—"), F("—")]
      }
    },
    {
      id: "civil-3a", dept: "CIVIL", label: "Civil III Yr · VI Sem · Sec A", room: "TBD",
      days: {
        Mon: [C("WRE-II", "Mr. MD. Ishaq Pasha"), C("FE", "Mr. Salahuddin Shakeeb"), C("TOS-II", "Mr. Mohd Ahmed"), C("TOS-II", "Mr. Mohd Ahmed"), C("PE-III (PSC)", "Mr. Salahuddin Shakeeb"), F("—")],
        Tue: [C("FE", "Mr. Salahuddin Shakeeb"), C("PE-III (PSC)", "Mr. Salahuddin Shakeeb"), C("EE", "Ms. K Nanchari"), C("EE", "Ms. K Nanchari"), L("EE Lab", "Mr. Mohd Ahmed"), L("EE Lab", "Mr. Mohd Ahmed")],
        Wed: [C("WRE-II", "Mr. MD. Ishaq Pasha"), C("SEDD-I", "Ms. K Nanchari"), C("SEDD-I", "Ms. K Nanchari"), C("FE", "Mr. Salahuddin Shakeeb"), F("—"), F("—")],
        Thu: [C("PE-III (PSC)", "Mr. Salahuddin Shakeeb"), C("TOS-II", "Mr. Mohd Ahmed"), C("TOS-II", "Mr. Mohd Ahmed"), C("FE", "Mr. Salahuddin Shakeeb"), F("—"), F("—")],
        Fri: [C("WRE-II", "Mr. MD. Ishaq Pasha"), C("EE", "Ms. K Nanchari"), C("EE", "Ms. K Nanchari"), F("Blocked"), F("—"), F("—")],
        Sat: [C("PE-III (PSC)", "Mr. Salahuddin Shakeeb"), C("SEDD-I", "Ms. K Nanchari"), C("SEDD-I", "Ms. K Nanchari"), C("WRE-II", "Mr. MD. Ishaq Pasha"), F("—"), F("—")]
      }
    }
  ];

  // Build live conflict index: key = "Day|periodIdx|facultyId" -> array of section+subject labels
  function buildOverlapIndex() {
    const map = {};
    SECTIONS.forEach((sec) => {
      DAYS.forEach((day) => {
        (sec.days[day] || []).forEach((slot, idx) => {
          const [subj, fac] = slot;
          cellFacultyIds(fac).forEach((fid) => {
            const k = `${day}|${idx}|${fid}`;
            if (!map[k]) map[k] = [];
            map[k].push(`${sec.label.split("·").slice(0, 2).join("").trim()} ${sec.label.includes("Sec ") ? sec.label.split("Sec ")[1] : ""}: ${subj}`.replace(/\s+/g, " ").trim());
          });
        });
      });
    });
    const clashes = {};
    for (const [k, list] of Object.entries(map)) {
      if (list.length > 1) clashes[k] = list;
    }
    return clashes;
  }

  const OVERLAP_INDEX = buildOverlapIndex();

  function esc(s) {
    return (global.ERP && global.ERP.esc) ? global.ERP.esc(s) : String(s ?? "").replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  }

  function pdfLinkHtml(key, extraClass) {
    const p = PDFS[key];
    if (!p) return "";
    return `<a class="btn btn-sm ${extraClass || ""}" href="${esc(p.href)}" target="_blank" rel="noopener">Open ${esc(p.label)}</a>`;
  }

  function slotStyle(kind, isClash) {
    if (isClash) return "background:#fef2f2;border:1.5px solid #dc2626;color:#991b1b;";
    if (kind === "lab") return "background:#eef2ff;color:#111a5a;";
    if (kind === "proj") return "background:#fff7ed;color:#9a3412;";
    if (kind === "free") return "background:#f8f9fc;color:#666e89;";
    return "background:#ffffff;color:#111a5a;";
  }

  function renderSectionTable(sec) {
    const head = `<thead><tr><th style="min-width:58px;">Day</th>${PERIODS.map(([p, t]) => `<th style="min-width:118px;">${p}<br /><span style="font-weight:400;font-size:10px;opacity:.8">${t}</span></th>`).join("")}</tr></thead>`;
    const body = DAYS.map((day) => {
      const cells = (sec.days[day] || []).map(([subj, fac, kind], idx) => {
        const clashNotes = cellFacultyIds(fac).flatMap((fid) => OVERLAP_INDEX[`${day}|${idx}|${fid}`] || []);
        const isClash = clashNotes.length > 0;
        const tip = isClash ? ` title="Possible overlap: ${esc([...new Set(clashNotes)].join(" | "))}"` : "";
        return `<td style="padding:6px 7px;vertical-align:top;font-size:11.5px;line-height:1.3;${slotStyle(kind, isClash)}"${tip}>
          <div style="font-weight:700;">${esc(subj)}${isClash ? ` <span style="color:#dc2626;">●</span>` : ""}</div>
          ${fac ? `<div style="font-size:10.5px;opacity:.8;margin-top:2px;">${esc(fac)}</div>` : ""}
        </td>`;
      }).join("");
      return `<tr><th style="background:#f4f5f9;color:#111a5a;font-size:11.5px;padding:6px;">${day}</th>${cells}</tr>`;
    }).join("");
    return `<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;border:1px solid #dfe3ee;" class="tt-live-tbl">${head}<tbody>${body}</tbody></table></div>
      <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:8px;font-size:11px;color:var(--muted);">
        <span><i style="display:inline-block;width:10px;height:10px;background:#eef2ff;border:1px solid #c7d2fe;vertical-align:middle;margin-right:4px;"></i>Lab</span>
        <span><i style="display:inline-block;width:10px;height:10px;background:#fff7ed;border:1px solid #fed7aa;vertical-align:middle;margin-right:4px;"></i>Project / Add-on</span>
        <span><i style="display:inline-block;width:10px;height:10px;background:#fef2f2;border:1.5px solid #dc2626;vertical-align:middle;margin-right:4px;"></i>Possible overlap (verify)</span>
        <span>Lunch Break: <strong>13:30–14:20</strong> · Room: <strong>${esc(sec.room)}</strong></span>
      </div>`;
  }

  function renderFacultyGrid(facId, facName) {
    let totalSlots = 0, clashCount = 0;
    const rows = DAYS.map((day) => {
      const cells = PERIODS.map((_, idx) => {
        const hits = [];
        SECTIONS.forEach((sec) => {
          const slot = (sec.days[day] || [])[idx];
          if (!slot) return;
          if (cellFacultyIds(slot[1]).includes(facId)) {
            hits.push({ sec, subj: slot[0], kind: slot[2] });
          }
        });
        totalSlots += hits.length;
        const isClash = hits.length > 1;
        if (isClash) clashCount++;
        if (!hits.length) return `<td style="padding:6px;text-align:center;color:#94a3b8;font-size:11px;background:#f8f9fc;border:1px solid #dfe3ee;">—</td>`;
        const inner = hits.map((h) => `<div style="margin-bottom:${hits.length > 1 ? 4 : 0}px;"><strong>${esc(h.subj)}</strong><div style="font-size:10px;opacity:.85;">${esc(h.sec.dept)} · ${esc(h.sec.room)} · ${esc(h.sec.label.replace(/^.*?·\s*/, ""))}</div></div>`).join("");
        return `<td style="padding:6px 7px;vertical-align:top;font-size:11.5px;line-height:1.25;border:1px solid #dfe3ee;${slotStyle(hits[0].kind, isClash)}">${inner}${isClash ? `<div style="font-size:10px;font-weight:700;color:#dc2626;margin-top:2px;">⚠ Overlap</div>` : ""}</td>`;
      }).join("");
      return `<tr><th style="background:#f4f5f9;color:#111a5a;font-size:11.5px;padding:6px;border:1px solid #dfe3ee;">${day}</th>${cells}</tr>`;
    }).join("");

    if (!totalSlots) {
      return `<div class="alert-box" style="margin:0;">No Mon–Sat hourly grid slots mapped yet for <strong>${esc(facName)}</strong> in the typed master timetable (e.g. CSE II Yr A/B/D scans or AY 2024–25 reference docs). ${pdfLinkHtml("MASTER")}</div>`;
    }
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;font-size:12px;color:var(--muted);">
        <span><strong>${totalSlots}</strong> scheduled period(s)/week across all branches · Lunch: 13:30–14:20${clashCount ? ` · <strong style="color:#b42318;">${clashCount} potential overlap(s)</strong>` : ""}</span>
        ${pdfLinkHtml("MASTER")}
      </div>
      <div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;border:1px solid #dfe3ee;">
        <thead><tr><th style="min-width:54px;border:1px solid #dfe3ee;padding:6px;background:#111a5a;color:#fff;font-size:11.5px;">Day</th>${PERIODS.map(([p, t]) => `<th style="min-width:118px;border:1px solid #dfe3ee;padding:6px;background:#111a5a;color:#fff;font-size:11.5px;">${p}<br /><span style="font-weight:400;font-size:10px;opacity:.85;">${t}</span></th>`).join("")}</tr></thead>
        <tbody>${rows}</tbody>
      </table></div>`;
  }

  function mountSectionBrowser(el, deptFilter) {
    if (!el) return;
    const list = deptFilter && deptFilter !== "ALL" ? SECTIONS.filter((s) => s.dept === deptFilter) : SECTIONS;
    if (!list.length) {
      el.innerHTML = `<div class="alert-box" style="margin:0;">No typed timetable uploaded yet for <strong>${esc(deptFilter)}</strong>. ${pdfLinkHtml("MASTER")}</div>`;
      return;
    }
    let activeId = list[0].id;
    const draw = () => {
      const sec = list.find((s) => s.id === activeId) || list[0];
      const pdfBtn = PDFS[sec.dept] ? pdfLinkHtml(sec.dept) : "";
      el.innerHTML = `
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:10px;">
          <select class="select" data-tt-sel style="min-width:230px;">${list.map((s) => `<option value="${s.id}" ${s.id === sec.id ? "selected" : ""}>${esc(s.label)} (${esc(s.room)})</option>`).join("")}</select>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">${pdfBtn}${pdfLinkHtml("MASTER")}</div>
        </div>
        ${renderSectionTable(sec)}`;
      el.querySelector("[data-tt-sel]").onchange = (e) => { activeId = e.target.value; draw(); };
    };
    draw();
  }

  global.ERPTT = {
    PERIODS, DAYS, PDFS, SECTIONS, OVERLAP_INDEX,
    cellFacultyIds, pdfLinkHtml, renderFacultyGrid, mountSectionBrowser
  };
})(window);
