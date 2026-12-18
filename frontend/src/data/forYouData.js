export const GROUP_LABELS = {
  bm: 'Biology – Maths (PCMB)',
  cs: 'Computer Science – Maths',
  ps: 'Pure Science (PCB, no Maths)',
  com: 'Commerce with Maths / Business Maths',
  comnm: 'Commerce without Maths',
  arts: 'Arts / Humanities',
  voc: 'Vocational',
  ten: 'Finished 10th only',
};

export const EDUCATION_LEVELS = [
  { value: '10th', label: 'Completed 10th' },
  { value: '11th', label: 'Completed 11th' },
  { value: '12th', label: 'Completed 12th' },
  { value: 'Diploma', label: 'Completed Diploma' },
  { value: 'UG', label: 'Completed / Studying UG' },
  { value: 'PG', label: 'Completed / Studying PG' },
];

export const STAGE_GROUP_OPTIONS = {
  '10th': [
    ['bm', '11th / integrated – Biology + Maths (PCMB)'],
    ['cs', '11th / integrated – Computer Science + Maths'],
    ['ps', '11th / integrated – Pure Science (PCB)'],
    ['com', '11th / integrated – Commerce'],
    ['arts', '11th / integrated – Arts / Humanities'],
    ['voc', '11th / integrated – Vocational / Diploma'],
  ],
  '11th': [
    ['bm', '12th – Biology + Maths (PCMB)'],
    ['cs', '12th – Computer Science + Maths'],
    ['ps', '12th – Pure Science (PCB)'],
    ['com', '12th – Commerce with Maths'],
    ['comnm', '12th – Commerce without Maths'],
    ['arts', '12th – Arts / Humanities'],
    ['voc', '12th – Vocational'],
  ],
  '12th': [
    ['bm', 'Biology – Maths (PCMB)'],
    ['cs', 'Computer Science – Maths'],
    ['ps', 'Pure Science (PCB, no Maths)'],
    ['com', 'Commerce with Maths / Business Maths'],
    ['comnm', 'Commerce without Maths'],
    ['arts', 'Arts / Humanities'],
    ['voc', 'Vocational'],
  ],
  Diploma: [
    ['civil', 'Civil Engineering'],
    ['mechanical', 'Mechanical Engineering'],
    ['eee', 'Electrical & Electronics Engineering'],
    ['ece', 'Electronics & Communication Engineering'],
    ['cse', 'Computer Engineering / IT'],
    ['mechatronics', 'Mechatronics'],
    ['nursing', 'Nursing'],
    ['pharmacy', 'Pharmacy'],
  ],
  UG: [
    ['engineering', 'Engineering / Technology'],
    ['medical', 'Medical / Allied Health'],
    ['science', 'Science'],
    ['commerce', 'Commerce / Management'],
    ['arts', 'Arts / Humanities'],
    ['law', 'Law'],
  ],
  PG: [
    ['mtech', 'M.E / M.Tech'],
    ['msc', 'M.Sc'],
    ['mba', 'MBA / Management'],
    ['mca', 'MCA'],
    ['ma', 'MA / Humanities'],
    ['llm', 'LLM / Law'],
  ],
};

export const STAGE_FIELD_LABELS = {
  '10th': {
    groupLabel: 'Interested 11th / Diploma stream',
    courseLabel: 'Interested 11th school / Diploma course',
  },
  '11th': {
    groupLabel: 'Current 11th group',
    courseLabel: 'Interested target college / degree',
  },
  '12th': {
    groupLabel: '12th group',
    courseLabel: 'Interested college / degree course',
  },
  Diploma: {
    groupLabel: 'Diploma branch',
    courseLabel: 'Interested UG (Lateral Entry) course / college',
  },
  UG: {
    groupLabel: 'UG group / stream',
    courseLabel: 'Interested PG course / college',
  },
  PG: {
    groupLabel: 'PG stream / degree',
    courseLabel: 'Interested career / research path',
  },
};

export const STAGE_COURSE_OPTIONS = {
  '10th': [
    '11th — Bio-Maths (PCMB) School',
    '11th — Computer Science + Maths School',
    '11th — Pure Science (PCB) School',
    '11th — Commerce School',
    '11th — Arts / Humanities School',
    'Diploma / Polytechnic / ITI College',
  ],
  '11th': [
    'B.E / B.Tech (Engineering College)',
    'MBBS / BDS (Medical College)',
    'BSMS / BAMS / BHMS (AYUSH)',
    'B.Sc Nursing / Allied Health / B.Pharm',
    'B.Sc Computer Science / BCA / Data Science',
    'B.Com / BBA / CA / CMA',
    'BA LLB (Law College)',
    'Arts / Science / Teaching College',
  ],
  '12th': [
    'B.E / B.Tech (Engineering)',
    'MBBS / BDS (Medical)',
    'BSMS / BAMS / BHMS (AYUSH)',
    'B.Sc Nursing / Allied Health / B.Pharm',
    'B.Sc Agriculture / Horticulture / Veterinary',
    'B.Sc Computer Science / BCA / Data Science',
    'B.Com / BBA / CA / CMA',
    'BA LLB (Law)',
    'B.Arch / B.Des / Visual Communication',
    'Arts / Science / Teaching',
    'Diploma / Polytechnic / ITI',
    'Other / Not decided yet',
  ],
  Diploma: [
    'B.E / B.Tech (Lateral Entry — 2nd Year)',
    'B.Sc Computer Science / IT',
    'B.Sc Nursing / Allied Health',
    'B.Pharm (Lateral Entry)',
    'AMIE / Core Job / Apprenticeship',
  ],
  UG: [
    'M.E / M.Tech (Engineering PG)',
    'MBA / PGDM (Management)',
    'MCA (Computer Applications)',
    'M.Sc (Science / CS / Data Science)',
    'M.Com / CA / CMA',
    'MD / MS / MDS (Medical PG)',
    'LLM (Law PG)',
    'UPSC / TNPSC / Govt Exams',
  ],
  PG: [
    'Ph.D / Research Fellowship',
    'Campus Placement / Core Job',
    'Govt Exams (UPSC / TNPSC / NET)',
    'Entrepreneurship / Startup',
  ],
};

export function getEducationLevelLabel(level) {
  return EDUCATION_LEVELS.find((l) => l.value === level)?.label || level || '—';
}

export function getGroupOrBranchLabel(level, group) {
  if (!group) return '—';
  const stageList = STAGE_GROUP_OPTIONS[level];
  const found = stageList?.find(([val]) => val === group);
  if (found) return found[1];
  return GROUP_LABELS[group] || group;
}

export const COURSES = [
  'B.E / B.Tech (Engineering)',
  'MBBS / BDS (Medical)',
  'BSMS / BAMS / BHMS (AYUSH)',
  'B.Sc Nursing / Allied Health / B.Pharm',
  'B.Sc Agriculture / Horticulture / Veterinary',
  'B.Sc Computer Science / BCA / Data Science',
  'B.Com / BBA / CA / CMA',
  'BA LLB (Law)',
  'B.Arch / B.Des / Visual Communication',
  'Arts / Science / Teaching',
  'Diploma / Polytechnic / ITI',
  'Other / Not decided yet',
];

export const COMMUNITIES = ['OC', 'BC', 'BCM', 'MBC', 'SC', 'SCA', 'ST'];
export const GENDERS = ['Male', 'Female', 'Others'];

export const COURSES_DATA = [
  { name: 'MBBS / BDS', stream: 'Medical', groups: ['bm', 'ps'], minPct: 50, admission: 'NEET-UG' },
  { name: 'BSMS / BAMS / BHMS (AYUSH)', stream: 'Medical', groups: ['bm', 'ps'], minPct: 50, admission: 'NEET-UG' },
  { name: 'B.Sc Nursing', stream: 'Medical', groups: ['bm', 'ps'], minPct: 50, admission: 'Merit / NEET' },
  { name: 'B.Pharm', stream: 'Medical', groups: ['bm', 'ps', 'cs'], minPct: 50, admission: 'Merit' },
  { name: 'Allied Health (BPT, MLT, Radiology)', stream: 'Medical', groups: ['bm', 'ps'], minPct: 50, admission: 'Merit' },
  { name: 'B.V.Sc (Veterinary)', stream: 'Medical', groups: ['bm', 'ps'], minPct: 50, admission: 'Merit (TANUVAS)' },
  { name: 'B.E / B.Tech', stream: 'Technology', groups: ['bm', 'cs'], minPct: 45, admission: 'TNEA (marks) / JEE Main' },
  { name: 'B.Arch', stream: 'Creative', groups: ['bm', 'cs'], minPct: 50, admission: 'NATA / JEE Paper 2' },
  { name: 'B.Sc Agriculture / Horticulture', stream: 'Govt & teaching', groups: ['bm', 'ps'], minPct: 50, admission: 'Merit (TNAU)' },
  { name: 'B.Sc Computer Science / IT', stream: 'Technology', groups: ['bm', 'cs', 'com'], minPct: 40, admission: 'Merit' },
  { name: 'BCA', stream: 'Technology', groups: ['bm', 'cs', 'com'], minPct: 40, admission: 'Merit' },
  { name: 'B.Sc Maths / Physics / Chemistry', stream: 'Govt & teaching', groups: ['bm', 'cs'], minPct: 40, admission: 'Merit / CUET' },
  { name: 'B.Sc Botany / Zoology / Microbiology / Biotech', stream: 'Medical', groups: ['bm', 'ps'], minPct: 40, admission: 'Merit' },
  { name: 'B.Sc Data Science / AI', stream: 'Technology', groups: ['bm', 'cs'], minPct: 45, admission: 'Merit' },
  { name: 'B.Com (General / CA / Bank Mgmt)', stream: 'Business', groups: ['com', 'comnm', 'bm', 'cs', 'arts'], minPct: 40, admission: 'Merit' },
  { name: 'BBA', stream: 'Business', groups: ['com', 'comnm', 'bm', 'cs', 'ps', 'arts'], minPct: 40, admission: 'Merit' },
  { name: 'CA / CMA / CS Foundation', stream: 'Business', groups: ['com', 'comnm', 'bm', 'cs'], minPct: 50, admission: 'ICAI / ICMAI / ICSI' },
  { name: 'B.Sc Hotel Management', stream: 'Business', groups: ['bm', 'cs', 'ps', 'com', 'comnm', 'arts', 'voc'], minPct: 40, admission: 'Merit / NCHM JEE' },
  { name: 'BA LLB (5-yr Law)', stream: 'Govt & teaching', groups: ['bm', 'cs', 'ps', 'com', 'comnm', 'arts'], minPct: 45, admission: 'CLAT / TNDALU' },
  { name: 'BA English / Tamil / History / Economics', stream: 'Govt & teaching', groups: ['bm', 'cs', 'ps', 'com', 'comnm', 'arts', 'voc'], minPct: 35, admission: 'Merit / CUET' },
  { name: 'B.Sc Visual Communication / Journalism', stream: 'Creative', groups: ['bm', 'cs', 'ps', 'com', 'comnm', 'arts'], minPct: 40, admission: 'Merit' },
  { name: 'B.Des Fashion / Interior', stream: 'Creative', groups: ['bm', 'cs', 'ps', 'com', 'comnm', 'arts', 'voc'], minPct: 40, admission: 'NIFT / college test' },
  { name: 'BSW / B.Sc Psychology', stream: 'Govt & teaching', groups: ['bm', 'cs', 'ps', 'com', 'comnm', 'arts'], minPct: 40, admission: 'Merit' },
  { name: 'B.Voc (skill degree)', stream: 'Technology', groups: ['voc', 'com', 'comnm', 'arts'], minPct: 35, admission: 'Merit' },
  { name: 'Diploma (Polytechnic, 3 yrs)', stream: 'Technology', groups: ['ten', 'voc', 'cs', 'bm'], minPct: 35, admission: 'Merit' },
  { name: 'ITI trades', stream: 'Technology', groups: ['ten', 'voc'], minPct: 35, admission: 'Merit' },
  { name: '11th — Bio-Maths group', stream: 'Medical', groups: ['ten'], minPct: 60, admission: 'School' },
  { name: '11th — Computer Science group', stream: 'Technology', groups: ['ten'], minPct: 55, admission: 'School' },
  { name: '11th — Commerce group', stream: 'Business', groups: ['ten'], minPct: 40, admission: 'School' },
  { name: '11th — Arts group', stream: 'Govt & teaching', groups: ['ten'], minPct: 35, admission: 'School' },
  { name: 'Diploma in Nursing / Pharmacy', stream: 'Medical', groups: ['ten', 'bm', 'ps'], minPct: 40, admission: 'Merit' },
];

export const EXAMS_DATA = [
  {
    name: 'TNEA (no exam)',
    category: 'Engineering',
    courses: 'B.E / B.Tech in TN (on 12th marks)',
    schedule: 'Apply May–Jun',
    fee: '~₹500 (₹250 SC/ST)',
    groups: ['bm', 'cs'],
    eligibility: 'Class 12 pass with Physics, Chemistry & Maths',
    benefits: 'Single-window merit counselling for 440+ Tamil Nadu engineering colleges',
    acceptedBy: 'Anna University (CEG, MIT, ACT, SAP), Govt, Aided & Private Engineering Colleges in TN',
    portal: 'tneaonline.org',
    portalUrl: 'https://www.tneaonline.org',
  },
  {
    name: 'JEE Main',
    category: 'Engineering',
    courses: 'NIT, IIIT, B.Arch, JEE Advanced entry',
    schedule: 'Jan & Apr sessions',
    fee: '~₹1,000',
    groups: ['bm', 'cs'],
    eligibility: 'Class 12 pass / appearing with Physics, Chemistry & Maths',
    benefits: 'Gateway to NITs, IIITs, CFTIs, and JEE Advanced (IITs)',
    acceptedBy: 'NIT Trichy, IIITDM Kancheepuram, NITs & Central Institutes across India',
    portal: 'jeemain.nta.nic.in',
    portalUrl: 'https://jeemain.nta.nic.in',
  },
  {
    name: 'NEET-UG',
    category: 'Medical',
    courses: 'MBBS, BDS, AYUSH, some BVSc',
    schedule: 'Apply Feb–Mar · Exam May',
    fee: '~₹1,700 (Gen)',
    groups: ['bm', 'ps'],
    eligibility: 'Class 12 pass / appearing with Physics, Chemistry & Biology/Biotech',
    benefits: 'Mandatory national entrance for all Govt, Private & Deemed MBBS/BDS/AYUSH seats',
    acceptedBy: 'All Medical, Dental & AYUSH Colleges in Tamil Nadu and India',
    portal: 'neet.nta.nic.in',
    portalUrl: 'https://neet.nta.nic.in',
  },
  {
    name: 'CUET-UG',
    category: 'Central & General',
    courses: 'Central & many state universities (UG)',
    schedule: 'Apply Feb–Mar · Exam May',
    fee: '~₹1,000',
    groups: ['bm', 'cs', 'ps', 'com', 'comnm', 'arts'],
    eligibility: 'Class 12 pass / appearing in any stream',
    benefits: 'Single exam for BA, B.Sc, B.Com & Integrated PG admissions across Central Universities',
    acceptedBy: 'Central University of Tamil Nadu (Thiruvarur), Pondicherry Univ, DU, BHU & 250+ universities',
    portal: 'cuet.nta.nic.in',
    portalUrl: 'https://exams.nta.ac.in/CUET-UG',
  },
  {
    name: 'NATA',
    category: 'Law & Design',
    courses: 'B.Arch (5-Year Architecture)',
    schedule: 'Apr–Jun (multiple attempts)',
    fee: '~₹1,750',
    groups: ['bm', 'cs'],
    eligibility: 'Class 12 with Physics, Chemistry & Maths (or 10+3 Diploma with Maths)',
    benefits: 'Qualifying aptitude score for Architecture admissions across India',
    acceptedBy: 'Anna University SAP, Thiagarajar, NITs (with JEE P2) & TN Architecture Colleges',
    portal: 'nata.in',
    portalUrl: 'https://www.nata.in',
  },
  {
    name: 'CLAT',
    category: 'Law & Design',
    courses: 'BA LLB / BBA LLB (5-yr Law)',
    schedule: 'Exam Dec',
    fee: '~₹4,000',
    groups: ['bm', 'cs', 'ps', 'com', 'comnm', 'arts'],
    eligibility: 'Class 12 pass / appearing with 45%+ marks (40% SC/ST)',
    benefits: 'Admission to 24 National Law Universities including TNNLU Tiruchirappalli',
    acceptedBy: 'TNNLU Trichy, NLSIU Bengaluru, NALSAR & all NLUs',
    portal: 'consortiumofnlus.ac.in',
    portalUrl: 'https://consortiumofnlus.ac.in',
  },
  {
    name: 'NCHM JEE',
    category: 'Law & Design',
    courses: 'B.Sc Hospitality & Hotel Administration',
    schedule: 'Exam Apr',
    fee: '~₹1,000',
    groups: ['bm', 'cs', 'ps', 'com', 'comnm', 'arts', 'voc'],
    eligibility: 'Class 12 pass / appearing with English as a subject',
    benefits: 'Admission to Central & State Institutes of Hotel Management (IHMs)',
    acceptedBy: 'IHM Chennai, IHM Trichy & 70+ IHMs across India',
    portal: 'exams.nta.ac.in/NCHM',
    portalUrl: 'https://exams.nta.ac.in/NCHM',
  },
];

export const SCHOLARSHIPS_DATA = [
  {
    name: 'Pudhumai Penn',
    criteria: 'Girls who studied 6th–12th in TN Govt schools, joining higher education',
    communityLabel: 'All communities · Girls (6th–12th TN Govt School)',
    amount: '₹1,000 / month',
    portal: 'pudhumaipenn.tn.gov.in',
    portalUrl: 'https://pudhumaipenn.tn.gov.in',
    gender: 'Girl',
    govSchool: true,
    maxIncome: null,
    whoCanApply: {
      course: 'UG / Diploma / ITI / Professional (regular courses)',
      community: 'All communities',
      gender: 'Girls (and transgender)',
      incomeLimit: 'No income limit',
      other: 'Studied Class 6–12 in TN Govt school; not for distance / open university',
      department: 'Social Welfare & Women Empowerment',
    },
  },
  {
    name: 'Tamil Pudhalvan',
    criteria: 'Boys who studied 6th–12th in TN Govt schools, joining higher education',
    communityLabel: 'All communities · Boys (6th–12th TN Govt School)',
    amount: '₹1,000 / month',
    portal: 'tamilpudhalvan.tn.gov.in',
    portalUrl: 'https://tamilpudhalvan.tn.gov.in',
    gender: 'Boy',
    govSchool: true,
    maxIncome: null,
    whoCanApply: {
      course: 'UG / Diploma / ITI / Professional (regular courses)',
      community: 'All communities',
      gender: 'Boys (and transgender)',
      incomeLimit: 'No income limit',
      other: 'Studied Class 6–12 in TN Govt school; not for distance / open university',
      department: 'Social Welfare & Women Empowerment',
    },
  },
  {
    name: '7.5% Govt School Reservation fee support',
    criteria: 'Govt school students admitted to professional courses under 7.5% quota',
    communityLabel: 'All communities · 6th–12th TN Govt School',
    amount: 'Tuition, hostel & counselling fees paid by govt',
    portal: 'tneaonline.org',
    portalUrl: 'https://www.tneaonline.org',
    govSchool: true,
    maxIncome: null,
    whoCanApply: {
      course: 'B.E / B.Tech, MBBS / BDS, Agriculture, Veterinary, Law (single-window counselling)',
      community: 'All communities',
      gender: 'All genders',
      incomeLimit: 'No income limit',
      other: 'Studied Class 6–12 in TN Govt school and admitted under 7.5% preferential quota',
      department: 'Higher Education / Health & Family Welfare (Govt of TN)',
    },
  },
  {
    name: 'Post-Matric Scholarship (SC/SCA/ST)',
    criteria: 'Family annual income up to ₹2.5 lakh',
    communityLabel: 'SC, SCA, ST · Income ≤ ₹2.5L',
    amount: 'Full fees + maintenance',
    portal: 'scholarships.gov.in (NSP)',
    portalUrl: 'https://scholarships.gov.in',
    communities: ['SC', 'SCA', 'ST'],
    maxIncome: 250000,
    whoCanApply: {
      course: 'Class 11–12, Diploma, ITI, UG, PG & Professional courses',
      community: 'SC, SCA, ST',
      gender: 'All genders',
      incomeLimit: 'Up to ₹2,50,000 / year',
      other: 'Must have valid Community & Income certificate; minimum attendance required',
      department: 'Adi Dravidar & Tribal Welfare / NSP',
    },
  },
  {
    name: 'Post-Matric Scholarship (BC/MBC/DNC)',
    criteria: 'Family annual income up to ₹2.5 lakh',
    communityLabel: 'BC, MBC / DNC · Income ≤ ₹2.5L',
    amount: 'Fees + maintenance (varies by course)',
    portal: 'bcmbcmw.tn.gov.in',
    portalUrl: 'https://bcmbcmw.tn.gov.in',
    communities: ['BC', 'MBC'],
    maxIncome: 250000,
    whoCanApply: {
      course: 'Diploma, UG, PG & Professional courses (Govt / Aided / Approved Self-Fin)',
      community: 'BC, MBC, DNC',
      gender: 'All genders',
      incomeLimit: 'Up to ₹2,50,000 / year',
      other: 'Applied through college scholarship cell with Community & Income certificate',
      department: 'Backward Classes, MBC & Minorities Welfare',
    },
  },
  {
    name: 'Minority Post-Matric Scholarship',
    criteria: 'Muslim / Christian / other minority students with income up to ₹2.5 lakh',
    communityLabel: 'BCM, BC, OC (Minority) · Income ≤ ₹2.5L',
    amount: 'Fees + maintenance',
    portal: 'scholarships.gov.in (NSP)',
    portalUrl: 'https://scholarships.gov.in',
    communities: ['BCM', 'BC', 'OC'],
    maxIncome: 250000,
    whoCanApply: {
      course: 'Class 11–12, Diploma, UG, PG & Technical courses',
      community: 'Notified Minorities (Muslim, Christian, Sikh, Buddhist, Jain, Parsi)',
      gender: 'All genders',
      incomeLimit: 'Up to ₹2,00,000 – ₹2,50,000 / year',
      other: 'Minimum 50% marks in previous final exam',
      department: 'Ministry of Minority Affairs (NSP)',
    },
  },
  {
    name: 'First Graduate Tuition Concession',
    criteria: 'First person in the family to graduate, via single-window counselling',
    communityLabel: 'All communities · First Graduate',
    amount: '₹25,000 – ₹27,500 / year (Tuition fee waived)',
    portal: 'tneaonline.org',
    portalUrl: 'https://www.tneaonline.org',
    maxIncome: null,
    whoCanApply: {
      course: 'B.E / B.Tech, MBBS / BDS & Professional courses via TN counselling',
      community: 'All communities (OC, BC, BCM, MBC, SC, SCA, ST)',
      gender: 'All genders',
      incomeLimit: 'No income limit',
      other: 'No graduate in family (parents & siblings); requires Tahsildar First Graduate certificate',
      department: 'Higher Education / Directorate of Technical Education (TN)',
    },
  },
  {
    name: 'Central Sector Scholarship',
    criteria: 'Top 20 percentile in 12th board, regular UG, family income up to ₹8 lakh',
    communityLabel: 'All communities · Income ≤ ₹8L',
    amount: '₹12,000 / yr UG · ₹20,000 / yr PG',
    portal: 'scholarships.gov.in (NSP)',
    portalUrl: 'https://scholarships.gov.in',
    maxIncome: 800000,
    whoCanApply: {
      course: 'Regular full-time UG & PG degrees',
      community: 'All communities',
      gender: 'All genders',
      incomeLimit: 'Up to ₹4,50,000 – ₹8,00,000 / year (per NSP norms)',
      other: 'Top 20 percentile in Class 12 board exam; not for correspondence courses',
      department: 'Ministry of Education (NSP)',
    },
  },
  {
    name: 'AICTE Pragati',
    criteria: 'Girls in AICTE-approved Degree / Diploma, family income up to ₹8 lakh',
    communityLabel: 'All communities · Girls · Income ≤ ₹8L',
    amount: '₹50,000 / year',
    portal: 'scholarships.gov.in (NSP)',
    portalUrl: 'https://scholarships.gov.in',
    gender: 'Girl',
    maxIncome: 800000,
    whoCanApply: {
      course: 'AICTE-approved Technical Degree (B.E/B.Tech) or Diploma (1st year / lateral)',
      community: 'All communities',
      gender: 'Girls (up to 2 girls per family)',
      incomeLimit: 'Up to ₹8,00,000 / year',
      other: 'Must be admitted to an AICTE-approved institution',
      department: 'AICTE / Ministry of Education (NSP)',
    },
  },
  {
    name: 'AICTE Saksham',
    criteria: 'Students with 40%+ disability in AICTE courses, family income up to ₹8 lakh',
    communityLabel: 'All communities · 40%+ Disability · Income ≤ ₹8L',
    amount: '₹50,000 / year',
    portal: 'scholarships.gov.in (NSP)',
    portalUrl: 'https://scholarships.gov.in',
    maxIncome: 800000,
    whoCanApply: {
      course: 'AICTE-approved Technical Degree or Diploma',
      community: 'All communities',
      gender: 'All genders',
      incomeLimit: 'Up to ₹8,00,000 / year',
      other: 'Minimum 40% disability (UDID / Disability Certificate required)',
      department: 'AICTE / Ministry of Education (NSP)',
    },
  },
];

function readCatalogOverride(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return fallback;
}

export function getForYouData(student) {
  const group = student?.group || 'cs';
  const community = student?.community || '';
  const gender = student?.gender || '';

  const allCourses = readCatalogOverride('vetri360_catalog_foryou_courses', COURSES_DATA);
  const allExams = readCatalogOverride('vetri360_catalog_exams', EXAMS_DATA);
  const allScholarships = readCatalogOverride('vetri360_catalog_scholarships', SCHOLARSHIPS_DATA);

  const courses = allCourses.filter((c) => !c.groups?.length || c.groups.includes(group));
  const streams = [...new Set(courses.map((c) => c.stream))];
  const exams = allExams.filter((e) => !e.groups?.length || e.groups.includes(group));
  const scholarships = allScholarships.filter((s) => {
    if (s.gender && gender && s.gender !== gender) return false;
    if (s.communities && community && !s.communities.includes(community)) return false;
    return true;
  });

  return { group, courses, streams, exams, scholarships };
}
