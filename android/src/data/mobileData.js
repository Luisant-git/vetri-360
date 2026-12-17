export const EDUCATION_LEVELS = [
  { value: '10th', label: 'Completed 10th' },
  { value: '11th', label: 'Completed 11th' },
  { value: '12th', label: 'Completed 12th' },
  { value: 'Diploma', label: 'Completed Diploma' },
  { value: 'UG', label: 'Completed / Studying UG' },
  { value: 'PG', label: 'Completed / Studying PG' },
];

export const STAGE_COURSES = {
  '10th': [
    '11th — Bio-Maths (PCMB) School',
    '11th — Computer Science + Maths School',
    '11th — Commerce School',
    '11th — Arts / Humanities School',
    'Diploma / Polytechnic / ITI College',
  ],
  '11th': [
    'B.E / B.Tech (Engineering College)',
    'MBBS / BDS (Medical College)',
    'B.Sc Computer Science / BCA',
    'B.Com / BBA / CA / CMA',
  ],
  '12th': [
    'B.E / B.Tech (Engineering)',
    'MBBS / BDS (Medical)',
    'B.Sc Nursing / Allied Health / B.Pharm',
    'B.Sc Computer Science / BCA / Data Science',
    'B.Com / BBA / CA / CMA',
    'BA LLB (Law)',
  ],
  Diploma: [
    'B.E / B.Tech (Lateral Entry — 2nd Year)',
    'B.Sc Computer Science / IT',
    'B.Pharm (Lateral Entry)',
  ],
  UG: [
    'M.E / M.Tech (Engineering PG)',
    'MBA / PGDM (Management)',
    'MCA (Computer Applications)',
    'M.Sc (Data Science / CS)',
  ],
  PG: [
    'Ph.D / Research Fellowship',
    'Campus Placement / Core Job',
    'Govt Exams (UPSC / TNPSC / NET)',
  ],
};

export const FOR_YOU_COURSES = [
  { name: 'B.E / B.Tech (CSE, AI, ECE, Mech)', stream: 'Technology', admission: 'TNEA / JEE Main', minPct: '45%' },
  { name: 'MBBS / BDS / AYUSH', stream: 'Medical', admission: 'NEET-UG', minPct: '50%' },
  { name: 'B.Sc Nursing / Allied Health', stream: 'Healthcare', admission: 'Merit / State', minPct: '50%' },
  { name: 'B.Sc Computer Science / BCA', stream: 'IT & Software', admission: 'Merit', minPct: '40%' },
  { name: 'B.Com / BBA / CA Foundation', stream: 'Business', admission: 'Merit / ICAI', minPct: '40%' },
];

export const ENTRANCE_EXAMS = [
  {
    name: 'TNEA (no exam)',
    category: 'Engineering',
    schedule: 'Apply May–Jun',
    fee: '~₹500 (₹250 SC/ST)',
    courses: 'B.E / B.Tech in TN (on 12th marks)',
    portal: 'tneaonline.org',
    portalUrl: 'https://www.tneaonline.org',
  },
  {
    name: 'JEE Main',
    category: 'Engineering',
    schedule: 'Jan & Apr sessions',
    fee: '~₹1,000',
    courses: 'NIT, IIIT, B.Arch, JEE Advanced entry',
    portal: 'jeemain.nta.nic.in',
    portalUrl: 'https://jeemain.nta.nic.in',
  },
  {
    name: 'NEET-UG',
    category: 'Medical',
    schedule: 'Apply Feb–Mar · Exam May',
    fee: '~₹1,700 (Gen)',
    courses: 'MBBS, BDS, AYUSH, some BVSc',
    portal: 'neet.nta.nic.in',
    portalUrl: 'https://neet.nta.nic.in',
  },
  {
    name: 'CUET-UG',
    category: 'Central & General',
    schedule: 'Apply Feb–Mar · Exam May',
    fee: '~₹1,000',
    courses: 'Central & many state universities (UG)',
    portal: 'cuet.nta.nic.in',
    portalUrl: 'https://exams.nta.ac.in/CUET-UG',
  },
  {
    name: 'NATA',
    category: 'Law & Design',
    schedule: 'Apr–Jun (multiple attempts)',
    fee: '~₹1,750',
    courses: 'B.Arch (5-Year Architecture)',
    portal: 'nata.in',
    portalUrl: 'https://www.nata.in',
  },
  {
    name: 'CLAT',
    category: 'Law & Design',
    schedule: 'Exam Dec',
    fee: '~₹4,000',
    courses: 'BA LLB / BBA LLB (5-yr Law)',
    portal: 'consortiumofnlus.ac.in',
    portalUrl: 'https://consortiumofnlus.ac.in',
  },
  {
    name: 'NCHM JEE',
    category: 'Law & Design',
    schedule: 'Exam Apr',
    fee: '~₹1,000',
    courses: 'B.Sc Hospitality & Hotel Administration',
    portal: 'exams.nta.ac.in/NCHM',
    portalUrl: 'https://exams.nta.ac.in/NCHM',
  },
];

export const SCHOLARSHIPS = [
  {
    name: 'Pudhumai Penn',
    amount: '₹1,000 / month',
    criteria: 'Girls who studied 6th–12th in TN Govt schools, joining higher education',
    portal: 'pudhumaipenn.tn.gov.in',
    portalUrl: 'https://pudhumaipenn.tn.gov.in',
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
    amount: '₹1,000 / month',
    criteria: 'Boys who studied 6th–12th in TN Govt schools, joining higher education',
    portal: 'tamilpudhalvan.tn.gov.in',
    portalUrl: 'https://tamilpudhalvan.tn.gov.in',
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
    amount: 'Tuition, hostel & counselling fees paid by govt',
    criteria: 'Govt school students admitted to professional courses under 7.5% quota',
    portal: 'tneaonline.org',
    portalUrl: 'https://www.tneaonline.org',
    whoCanApply: {
      course: 'B.E / B.Tech, MBBS / BDS, Agriculture, Veterinary, Law',
      community: 'All communities',
      gender: 'All genders',
      incomeLimit: 'No income limit',
      other: 'Studied Class 6–12 in TN Govt school and admitted under 7.5% quota',
      department: 'Higher Education / Health & Family Welfare (Govt of TN)',
    },
  },
  {
    name: 'Post-Matric Scholarship (SC/SCA/ST)',
    amount: 'Full fees + maintenance',
    criteria: 'Family annual income up to ₹2.5 lakh',
    portal: 'scholarships.gov.in (NSP)',
    portalUrl: 'https://scholarships.gov.in',
    whoCanApply: {
      course: 'Class 11–12, Diploma, ITI, UG, PG & Professional courses',
      community: 'SC, SCA, ST',
      gender: 'All genders',
      incomeLimit: 'Up to ₹2,50,000 / year',
      other: 'Valid Community & Income certificate; minimum attendance required',
      department: 'Adi Dravidar & Tribal Welfare / NSP',
    },
  },
  {
    name: 'Post-Matric Scholarship (BC/MBC/DNC)',
    amount: 'Fees + maintenance (varies by course)',
    criteria: 'Family annual income up to ₹2.5 lakh',
    portal: 'bcmbcmw.tn.gov.in',
    portalUrl: 'https://bcmbcmw.tn.gov.in',
    whoCanApply: {
      course: 'Diploma, UG, PG & Professional courses',
      community: 'BC, MBC, DNC',
      gender: 'All genders',
      incomeLimit: 'Up to ₹2,50,000 / year',
      other: 'Applied through college scholarship cell with Community & Income certificate',
      department: 'Backward Classes, MBC & Minorities Welfare',
    },
  },
  {
    name: 'Minority Post-Matric Scholarship',
    amount: 'Fees + maintenance',
    criteria: 'Muslim / Christian / other minority students with income up to ₹2.5 lakh',
    portal: 'scholarships.gov.in (NSP)',
    portalUrl: 'https://scholarships.gov.in',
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
    amount: '₹25,000 – ₹27,500 / year (Tuition fee waived)',
    criteria: 'First person in the family to graduate, via single-window counselling',
    portal: 'tneaonline.org',
    portalUrl: 'https://www.tneaonline.org',
    whoCanApply: {
      course: 'B.E / B.Tech, MBBS / BDS & Professional courses via TN counselling',
      community: 'All communities (OC, BC, BCM, MBC, SC, SCA, ST)',
      gender: 'All genders',
      incomeLimit: 'No income limit',
      other: 'No graduate in family; requires Tahsildar First Graduate certificate',
      department: 'Higher Education / Directorate of Technical Education (TN)',
    },
  },
  {
    name: 'Central Sector Scholarship',
    amount: '₹12,000 / yr UG · ₹20,000 / yr PG',
    criteria: 'Top 20 percentile in 12th board, regular UG, family income up to ₹8 lakh',
    portal: 'scholarships.gov.in (NSP)',
    portalUrl: 'https://scholarships.gov.in',
    whoCanApply: {
      course: 'Regular full-time UG & PG degrees',
      community: 'All communities',
      gender: 'All genders',
      incomeLimit: 'Up to ₹4,50,000 – ₹8,00,000 / year (per NSP norms)',
      other: 'Top 20 percentile in Class 12 board exam; not for correspondence courses',
      department: 'Ministry of Education (NSP)',
    },
  },
];

export const EDUCATION_LOANS = [
  { name: 'PM-Vidyalaxmi Portal', lender: 'Govt / Public Sector Banks', limit: 'Up to ₹7.5L without collateral' },
  { name: 'SBI Student Loan Scheme', lender: 'State Bank of India', limit: 'Up to ₹20L (India) · Concessional rate' },
  { name: 'Canara Vidya Turant', lender: 'Canara Bank', limit: 'Instant approval for premier institutes' },
];

export const PRO_COURSES = [
  {
    icon: '☕',
    title: 'Java Full Course',
    details: '40 hrs · Beginner → OOP → Spring basics',
    price: '₹2,999',
    mrp: '₹4,999',
    eligibility: '12th pass, Diploma, BCA, B.Sc CS, or B.E / B.Tech students.',
    skills: ['Core Java', 'OOP Concepts', 'Collections & Streams', 'JDBC', 'Spring Boot'],
    certificate: 'Verifiable Vetri360 Certificate + 2 Mini Projects',
  },
  {
    icon: '🐍',
    title: 'Python Programming',
    details: '35 hrs · Basics → projects → automation',
    price: '₹2,499',
    mrp: '₹3,999',
    eligibility: 'Class 11–12 students, UG students, or freshers.',
    skills: ['Python Syntax', 'Data Structures', 'Automation Scripts', 'API Basics'],
    certificate: 'Verifiable Vetri360 Certificate + 3 Hands-on Projects',
  },
  {
    icon: '🤖',
    title: 'AI Agent Development',
    details: '45 hrs · LLM APIs, RAG, agents, deployment',
    price: '₹4,999',
    mrp: '₹7,999',
    eligibility: 'B.E / B.Tech, BCA, B.Sc CS / Data Science, or Python learners.',
    skills: ['Prompt Engineering', 'LLM APIs', 'RAG Pipelines', 'Tool-calling Agents'],
    certificate: 'Capstone AI Agent Portfolio + Certificate',
  },
  {
    icon: '🔐',
    title: 'Cyber Security',
    details: '40 hrs · Networking, ethical hacking basics, SOC',
    price: '₹3,999',
    mrp: '₹6,499',
    eligibility: '12th CS, Diploma IT/ECE, BCA, B.Sc CS, or Engineering students.',
    skills: ['TCP/IP & Networking', 'Linux', 'Vulnerability Scanning', 'OWASP Top 10'],
    certificate: 'SOC & Ethical Hacking Lab Certificate',
  },
  {
    icon: '🎨',
    title: 'UI / UX Design',
    details: '30 hrs · Figma, research, portfolio',
    price: '₹2,999',
    mrp: '₹4,999',
    eligibility: 'Open to all 12th, VisCom, B.Des, Engineering, and Arts students.',
    skills: ['User Research', 'Wireframing', 'Figma Prototyping', 'Design Systems'],
    certificate: '2 Live App Case Studies + Certificate',
  },
  {
    icon: '🧩',
    title: 'Full Stack Development',
    details: '60 hrs · React, Node, DB, deployment',
    price: '₹5,999',
    mrp: '₹9,999',
    eligibility: '12th pass, BCA, B.Sc CS, B.E / B.Tech, or job seekers.',
    skills: ['React.js', 'Node.js & Express', 'MongoDB / SQL', 'REST APIs'],
    certificate: 'Full Stack Capstone + Placement Readiness Review',
  },
  {
    icon: '🖥️',
    title: 'Front-end Development',
    details: '35 hrs · HTML, CSS, JS, React',
    price: '₹2,999',
    mrp: '₹4,499',
    eligibility: '12th students, UG students (any stream), and beginners.',
    skills: ['HTML5 & Tailwind CSS', 'JavaScript ES6+', 'React Components', 'Responsive UI'],
    certificate: '3 Deployed Web Projects + Certificate',
  },
  {
    icon: '🩺',
    title: 'Medical Coding',
    details: '40 hrs · ICD-10, CPT, CPC exam prep',
    price: '₹4,499',
    mrp: '₹6,999',
    eligibility: 'B.Sc Life Sciences, Nursing, B.Pharm, Allied Health, or Biology graduates.',
    skills: ['ICD-10-CM Coding', 'CPT Coding', 'HCPCS Level II', 'CPC Mock Tests'],
    certificate: 'CPC Exam Readiness Certificate',
  },
  {
    icon: '📐',
    title: 'AutoCAD',
    details: '25 hrs · 2D, 3D, civil & mech drafting',
    price: '₹1,999',
    mrp: '₹3,499',
    eligibility: 'Diploma / B.E Civil, Mechanical, EEE, or B.Arch students.',
    skills: ['2D Drafting', '3D Modeling', 'Civil Floor Plans', 'Mechanical Drawings'],
    certificate: 'CAD Drafting Portfolio + Certificate',
  },
  {
    icon: '📣',
    title: 'Digital Marketing',
    details: '30 hrs · SEO, ads, social, analytics',
    price: '₹2,499',
    mrp: '₹3,999',
    eligibility: 'Open to all streams — Commerce, Arts, BBA, Engineering.',
    skills: ['SEO & Content', 'Meta & Google Ads', 'Google Analytics', 'Lead Funnels'],
    certificate: 'Live Campaign Project + Certificate',
  },
  {
    icon: '☁️',
    title: 'Cloud Computing',
    details: '35 hrs · AWS / Azure fundamentals',
    price: '₹3,499',
    mrp: '₹5,499',
    eligibility: 'BCA, B.Sc CS, B.E / B.Tech, or Diploma IT students.',
    skills: ['AWS EC2 & S3', 'IAM & Security', 'Azure Fundamentals', 'CI/CD Basics'],
    certificate: 'Cloud Practitioner Lab Certificate',
  },
];

export const EVENTS_LIST = [
  { icon: '💡', title: 'Hackathon', details: '24-hr team challenge, cash prizes', fee: '₹299' },
  { icon: '🎤', title: 'Symposium', details: 'Paper presentation + tech quiz', fee: '₹199' },
  { icon: '🛠️', title: 'AI & IoT Workshop', details: '1-day hands-on lab session', fee: '₹499' },
  { icon: '🧑‍💻', title: 'Virtual Internship (4 wks)', details: 'Real project + internship letter', fee: '₹999' },
];

export const JOBS_LIST = [
  {
    title: 'Graduate Trainee — IT',
    meta: 'Chennai · Freshers · BE/BCA/BSc CS',
    type: 'Private',
    salary: '₹3.2 – ₹4.5 LPA',
    eligibility: 'B.E / B.Tech (CSE/IT/ECE), BCA, or B.Sc CS / IT (2025–2027 batch, 60%+ marks).',
    requirements: ['Updated 1-page resume', 'Strong basics in Java / Python / JS', 'Willingness to relocate to Chennai'],
    skills: ['Programming Fundamentals', 'SQL & DBMS', 'Problem Solving', 'Git Basics', 'Communication'],
  },
  {
    title: 'Junior Medical Coder',
    meta: 'Trichy / Remote · Life science grads',
    type: 'Private',
    salary: '₹2.4 – ₹3.6 LPA',
    eligibility: 'B.Sc Zoology/Botany/Biotech/Microbiology, B.Pharm, B.Sc Nursing, or Allied Health.',
    requirements: ['Knowledge of Anatomy & Physiology', 'ICD-10 / CPT training preferred', 'Typing speed 30+ WPM'],
    skills: ['ICD-10-CM', 'CPT Coding', 'Medical Terminology', 'Attention to Detail', 'Healthcare Compliance'],
  },
  {
    title: 'Diploma Apprentice',
    meta: 'Hosur · Mech / EEE diploma',
    type: 'Apprenticeship',
    salary: '₹14,000 – ₹18,000 / month stipend',
    eligibility: 'Polytechnic Diploma in Mechanical, EEE, Automobile, or Mechatronics.',
    requirements: ['NATS Portal registration', 'Original Diploma provisional & marksheets', 'On-site shift readiness'],
    skills: ['Shop-floor Operations', 'Quality Inspection', 'AutoCAD / Reading Drawings', 'Industrial Safety'],
  },
  {
    title: 'Group 4 / VAO',
    meta: 'Tamil Nadu · 10th / 12th / any degree',
    type: 'Govt (TNPSC)',
    salary: '₹19,500 – ₹62,000 / month (Pay Level 8)',
    eligibility: 'Minimum 10th (SSLC) pass; age 18–32+ (relaxation as per TN Govt norms).',
    requirements: ['TNPSC OTR (One Time Registration)', 'Tamil eligibility paper qualification', 'Community / PSTM certificates if applicable'],
    skills: ['Tamil Grammar & Literature', 'General Studies', 'Aptitude & Mental Ability', 'Current Affairs'],
  },
  {
    title: 'Digital Marketing Intern',
    meta: 'Remote · Any UG',
    type: 'Internship',
    salary: '₹6,000 – ₹10,000 / month stipend',
    eligibility: 'Any UG/PG student (BBA, B.Com, VisCom, BA, Engineering) with 2–3 hrs/day.',
    requirements: ['Laptop or smartphone', 'Good Tamil & English writing', 'Portfolio or sample social posts'],
    skills: ['Canva Design', 'Social Media Reels', 'SEO Basics', 'Meta Ads Manager', 'Copywriting'],
  },
  {
    title: 'Lab Assistant',
    meta: 'Perambalur · BSc Chem / MLT',
    type: 'Private',
    salary: '₹15,000 – ₹22,000 / month',
    eligibility: 'B.Sc Chemistry / Biochemistry / DMLT / B.Sc MLT graduates.',
    requirements: ['Lab safety & instrument handling knowledge', 'Local / nearby Perambalur candidates preferred'],
    skills: ['Sample Testing', 'Lab Equipment Calibration', 'Record Keeping', 'Safety Protocols'],
  },
  {
    title: 'Paid Campus Ambassador',
    meta: 'Your college · Any student',
    type: 'Paid student job',
    salary: '₹2,500 – ₹8,000 / month (performance-based)',
    eligibility: 'Any active 1st, 2nd, or 3rd year college student in Tamil Nadu.',
    requirements: ['Active college WhatsApp/club network', 'Smartphone', '2–3 hrs/week'],
    skills: ['Leadership', 'Event Coordination', 'Peer Communication', 'Campus Outreach'],
  },
];

export const COUNSELLING_DATES = [
  { event: 'TNEA Registration & Certificate Upload', agency: 'DoTE (tneaonline.org)', window: 'May – June' },
  { event: 'TNEA Rank List & Choice Filling', agency: 'DoTE Tamil Nadu', window: 'July – August' },
  { event: 'TN Medical (MBBS / BDS / AYUSH) Counselling', agency: 'tnmedicalselection.net', window: 'July – September' },
  { event: 'TNAU Agriculture & Horticulture', agency: 'tnau.ac.in', window: 'May – July' },
  { event: 'TNGASA Govt Arts & Science Admissions', agency: 'tngasa.in', window: 'May – June' },
  { event: 'TNDALU 5-Year Law Counselling', agency: 'tndalu.ac.in', window: 'May – July' },
];

export const DOCUMENT_LISTS = {
  'Engineering (TNEA)': [
    { name: '10th Mark Sheet', source: 'School' },
    { name: '12th Mark Sheet & Hall Ticket', source: 'School / DGE' },
    { name: 'Transfer Certificate (TC)', source: 'School' },
    { name: 'Community Certificate', source: 'e-Sevai / Tahsildar' },
    { name: 'Nativity Certificate', source: 'e-Sevai / Tahsildar' },
    { name: 'First Graduate Certificate (if applicable)', source: 'e-Sevai / Tahsildar' },
    { name: 'Income Certificate', source: 'e-Sevai / Tahsildar' },
    { name: 'Aadhaar Card & Passport Photos', source: 'UIDAI / Studio' },
  ],
  'Medical (NEET / AHS)': [
    { name: 'NEET-UG Admit Card & Score Card', source: 'NTA NEET Portal' },
    { name: '10th & 12th Mark Sheets', source: 'School' },
    { name: 'Transfer & Conduct Certificate', source: 'School' },
    { name: 'Community & Nativity Certificate', source: 'e-Sevai / Tahsildar' },
    { name: '7.5% Govt School Bonafide (if applicable)', source: 'CEO / School' },
    { name: 'Medical Fitness Certificate', source: 'Govt Doctor' },
    { name: 'Aadhaar Card & Passport Photos', source: 'UIDAI / Studio' },
  ],
  'Arts & Science': [
    { name: '10th & 12th Mark Sheets', source: 'School' },
    { name: 'Transfer Certificate (TC)', source: 'School' },
    { name: 'Community Certificate', source: 'e-Sevai / Tahsildar' },
    { name: 'Income Certificate (for scholarships)', source: 'e-Sevai / Tahsildar' },
    { name: 'Bank Passbook (Student Name)', source: 'Bank' },
    { name: 'Aadhaar Card & Passport Photos', source: 'UIDAI / Studio' },
  ],
};

export const SAMPLE_TNEA_COLLEGES = [
  { code: '1', name: 'CEG Campus, Anna University Chennai', district: 'Chennai', branch: 'CSE', type: 'Govt Univ', fee: '₹35,000 / yr', cutoffs: { OC: 198.5, BC: 196.5, BCM: 195.0, MBC: 194.0, SC: 185.5, SCA: 181.0, ST: 176.0 } },
  { code: '2006', name: 'PSG College of Technology, Coimbatore', district: 'Coimbatore', branch: 'CSE / IT', type: 'Govt Aided', fee: '₹55,000 / yr', cutoffs: { OC: 196.0, BC: 194.0, BCM: 192.0, MBC: 190.5, SC: 179.0, SCA: 173.0, ST: 168.0 } },
  { code: '2712', name: 'Kumaraguru College of Technology, Coimbatore', district: 'Coimbatore', branch: 'CSE / AI&DS', type: 'Autonomous', fee: '₹1,15,000 / yr', cutoffs: { OC: 187.0, BC: 184.0, BCM: 181.5, MBC: 179.0, SC: 162.0, SCA: 155.0, ST: 149.0 } },
  { code: '1315', name: 'SSN College of Engineering, Kalavakkam', district: 'Chennai', branch: 'CSE / ECE', type: 'Autonomous', fee: '₹1,25,000 / yr', cutoffs: { OC: 194.5, BC: 191.5, BCM: 189.0, MBC: 187.0, SC: 174.0, SCA: 168.0, ST: 160.0 } },
  { code: '3819', name: 'Saranathan College of Engineering, Trichy', district: 'Tiruchirappalli', branch: 'CSE / ECE', type: 'Self-Fin', fee: '₹85,000 / yr', cutoffs: { OC: 178.0, BC: 174.5, BCM: 171.0, MBC: 169.0, SC: 148.0, SCA: 142.0, ST: 135.0 } },
  { code: '5901', name: 'Thiagarajar College of Engineering, Madurai', district: 'Madurai', branch: 'CSE / IT', type: 'Govt Aided', fee: '₹52,000 / yr', cutoffs: { OC: 194.0, BC: 191.0, BCM: 188.5, MBC: 186.5, SC: 172.0, SCA: 166.0, ST: 159.0 } },
  { code: '3456', name: 'Thanthai Periyar Govt Institute of Technology, Vellore', district: 'Vellore', branch: 'CSE / ECE', type: 'Govt', fee: '₹18,500 / yr', cutoffs: { OC: 181.5, BC: 178.0, BCM: 175.0, MBC: 173.5, SC: 156.0, SCA: 150.0, ST: 142.0 } },
  { code: '3011', name: 'University College of Engineering, Tiruchirappalli (BIT)', district: 'Tiruchirappalli', branch: 'CSE / IT', type: 'Govt Univ', fee: '₹32,000 / yr', cutoffs: { OC: 184.0, BC: 180.5, BCM: 177.5, MBC: 176.0, SC: 158.0, SCA: 151.0, ST: 145.0 } },
  { code: '3825', name: 'Dhanalakshmi Srinivasan Engineering College, Perambalur', district: 'Perambalur', branch: 'CSE / AI&DS', type: 'Autonomous', fee: '₹80,000 / yr', cutoffs: { OC: 162.0, BC: 156.0, BCM: 152.0, MBC: 150.0, SC: 130.0, SCA: 124.0, ST: 118.0 } },
];

export const SAMPLE_MEDICAL_COLLEGES = [
  { name: 'Madras Medical College, Chennai', district: 'Chennai', course: 'MBBS', type: 'Govt', fee: '₹18,000 / yr', cutoffs: { OC: 655, BC: 635, BCM: 625, MBC: 615, SC: 540, SCA: 510, ST: 485 } },
  { name: 'Stanley Medical College, Chennai', district: 'Chennai', course: 'MBBS', type: 'Govt', fee: '₹18,000 / yr', cutoffs: { OC: 642, BC: 622, BCM: 612, MBC: 602, SC: 525, SCA: 495, ST: 470 } },
  { name: 'Coimbatore Medical College, Coimbatore', district: 'Coimbatore', course: 'MBBS', type: 'Govt', fee: '₹18,000 / yr', cutoffs: { OC: 632, BC: 612, BCM: 602, MBC: 590, SC: 515, SCA: 485, ST: 460 } },
  { name: 'KAP Viswanatham Govt Medical College, Trichy', district: 'Tiruchirappalli', course: 'MBBS', type: 'Govt', fee: '₹18,000 / yr', cutoffs: { OC: 620, BC: 600, BCM: 590, MBC: 578, SC: 500, SCA: 472, ST: 448 } },
  { name: 'Govt Medical College, Perambalur / Ariyalur', district: 'Perambalur', course: 'MBBS', type: 'Govt', fee: '₹18,000 / yr', cutoffs: { OC: 605, BC: 585, BCM: 574, MBC: 562, SC: 485, SCA: 455, ST: 432 } },
];

export const COMPARE_COLLEGES = [
  {
    name: 'CEG Campus, Anna University',
    city: 'Chennai',
    stream: 'Engineering',
    type: 'Govt University',
    courses: 'B.E / B.Tech (CSE, ECE, Mech, Civil, IT)',
    fees: '₹35,000 / year',
    entrance: 'TNEA (12th Marks / 200)',
    scholarships: 'First Graduate, BC/MBC, SC/ST, Pudhumai Penn',
    discount: '',
  },
  {
    name: 'PSG College of Technology',
    city: 'Coimbatore',
    stream: 'Engineering',
    type: 'Govt Aided Autonomous',
    courses: 'B.E / B.Tech (CSE, AI&ML, Robotics, ECE)',
    fees: '₹55,000 / year',
    entrance: 'TNEA (12th Marks / 200)',
    scholarships: 'First Graduate, Govt & Endowment Scholarships',
    discount: '5% off · Partner',
  },
  {
    name: 'Thiagarajar College of Engineering',
    city: 'Madurai',
    stream: 'Engineering',
    type: 'Govt Aided Autonomous',
    courses: 'B.E / B.Tech, B.Arch',
    fees: '₹52,000 / year',
    entrance: 'TNEA / NATA',
    scholarships: 'TN Govt Post-Matric, First Graduate',
    discount: '5% off · Partner',
  },
  {
    name: 'Dhanalakshmi Srinivasan Engg College',
    city: 'Perambalur',
    stream: 'Engineering',
    type: 'Autonomous Self-Financing',
    courses: 'B.E / B.Tech (CSE, AI&DS, ECE, Agri)',
    fees: '₹80,000 / year',
    entrance: 'TNEA / Management',
    scholarships: 'First Graduate, BC/MBC/SC/ST, Merit Fee Waiver',
    discount: '12% off · Gold Partner',
  },
  {
    name: 'Madras Medical College',
    city: 'Chennai',
    stream: 'Medical',
    type: 'Govt Medical College',
    courses: 'MBBS, PG Medical, Allied Health',
    fees: '₹18,000 / year',
    entrance: 'NEET-UG',
    scholarships: '7.5% Govt School Quota, SC/ST, BC/MBC',
    discount: '',
  },
  {
    name: 'Loyola College',
    city: 'Chennai',
    stream: 'Arts & Science',
    type: 'Autonomous Aided',
    courses: 'B.Com, B.Sc CS, BBA, BA Economics',
    fees: '₹28,000 / year',
    entrance: 'Class 12 Merit',
    scholarships: 'Minority, SC/ST, Merit Scholarships',
    discount: '',
  },
];

export const COLLEGE_FEES_LIST = [
  {
    name: 'Dhanalakshmi Srinivasan University - Trichy',
    district: 'Tiruchirappalli',
    sections: [
      {
        title: 'SCHOOL OF ENGINEERING (4 YEARS)',
        rows: [
          { prog: 'B.Tech – CSE / AI & DS', fee: '₹85,000 / sem' },
          { prog: 'B.Tech – Cyber Security', fee: '₹85,000 / sem' },
        ],
      },
      {
        title: 'SCHOOL OF NURSING',
        rows: [
          { prog: 'B.Sc. Nursing (4 Years)', fee: '₹2,25,000 / yr' },
          { prog: 'GNM (3 Years)', fee: '₹75,000 / yr' },
        ],
      },
    ],
  },
  {
    name: 'Saranathan College of Engineering',
    district: 'Tiruchirappalli',
    sections: [
      {
        title: 'ENGINEERING (4 YEARS)',
        rows: [
          { prog: 'B.E – CSE / ECE / IT', fee: '₹85,000 / yr' },
          { prog: 'B.E – Mech / Civil', fee: '₹70,000 / yr' },
        ],
      },
    ],
  },
  {
    name: 'Thanthai Hans Roever College',
    district: 'Perambalur',
    sections: [
      {
        title: 'ARTS, SCIENCE & MANAGEMENT',
        rows: [
          { prog: 'B.Sc CS / BCA', fee: '₹32,000 / yr' },
          { prog: 'B.Com / BBA', fee: '₹26,000 / yr' },
        ],
      },
    ],
  },
];

export const MOCK_SETS = [
  {
    title: 'Computer Science',
    questions: [
      { q: 'Which data structure follows LIFO (Last In, First Out)?', options: ['Queue', 'Stack', 'Linked List', 'Array'], answer: 1 },
      { q: 'In Python, what is the output of len("Vetri360")?', options: ['7', '8', '9', 'Error'], answer: 1 },
      { q: 'Which logic gate outputs 1 only when BOTH inputs are 1?', options: ['OR', 'XOR', 'AND', 'NAND'], answer: 2 },
      { q: 'What is the binary equivalent of decimal 10?', options: ['1001', '1010', '1100', '1011'], answer: 1 },
      { q: 'Which SQL command is used to retrieve data from a table?', options: ['INSERT', 'UPDATE', 'SELECT', 'DELETE'], answer: 2 },
    ],
  },
  {
    title: 'Biology (NEET)',
    questions: [
      { q: 'Which organelle is called the powerhouse of the cell?', options: ['Ribosome', 'Mitochondria', 'Golgi body', 'Nucleus'], answer: 1 },
      { q: 'The functional unit of the kidney is the…', options: ['Neuron', 'Alveolus', 'Nephron', 'Villus'], answer: 2 },
      { q: 'Which blood group is the universal donor?', options: ['AB positive', 'A negative', 'O negative', 'B positive'], answer: 2 },
      { q: 'Photosynthesis takes place in the…', options: ['Chloroplast', 'Mitochondria', 'Vacuole', 'Lysosome'], answer: 0 },
      { q: 'How many chromosomes are in a human body cell?', options: ['23', '44', '46', '48'], answer: 2 },
    ],
  },
  {
    title: 'Physics',
    questions: [
      { q: 'SI unit of force?', options: ['Joule', 'Newton', 'Watt', 'Pascal'], answer: 1 },
      { q: 'Speed of light in vacuum is about…', options: ['3 × 10⁶ m/s', '3 × 10⁸ m/s', '3 × 10¹⁰ m/s', '3 × 10⁵ m/s'], answer: 1 },
      { q: 'Ohm’s law is…', options: ['V = IR', 'P = VI', 'F = ma', 'E = mc²'], answer: 0 },
      { q: 'Acceleration due to gravity on Earth is about…', options: ['8.9 m/s²', '9.8 m/s²', '10.8 m/s²', '6.8 m/s²'], answer: 1 },
      { q: 'SI unit of power?', options: ['Watt', 'Volt', 'Ampere', 'Ohm'], answer: 0 },
    ],
  },
  {
    title: 'Maths (TNEA / JEE)',
    questions: [
      { q: 'd/dx (x²) = ?', options: ['x', '2x', 'x²/2', '2'], answer: 1 },
      { q: 'If log₁₀ x = 2, then x = ?', options: ['20', '100', '1000', '10'], answer: 1 },
      { q: 'sin²θ + cos²θ = ?', options: ['0', '2', '1', 'tan θ'], answer: 2 },
      { q: 'Sum of the first 10 natural numbers?', options: ['45', '50', '55', '100'], answer: 2 },
    ],
  },
];

export const REVIEW_LABELS = ['Teaching', 'Placement', 'Hostel', 'Food'];

export const HOSTELS_LIST = [
  { name: 'Green Park Boys PG', loc: 'Perambalur', near: 'Rover Arch · 1 km to Govt Arts College', type: 'Boys', rent: '₹4,000 / mo', food: 'Food + Wi-Fi' },
  { name: 'Annai Girls Hostel', loc: 'Perambalur', near: 'New Bus Stand · 0.5 km', type: 'Girls', rent: '₹3,500 / mo', food: 'Veg food, 3 meals' },
  { name: 'Cauvery Boys Hostel', loc: 'Trichy', near: 'Near engineering colleges, Samayapuram road', type: 'Boys', rent: '₹5,500 / mo', food: 'Food + laundry' },
  { name: 'Thillai Ladies PG', loc: 'Trichy', near: 'Thillai Nagar · bus to all colleges', type: 'Girls', rent: '₹6,500 / mo', food: 'Food + Wi-Fi + CCTV' },
  { name: 'Ariyalur Student Rooms', loc: 'Ariyalur', near: 'Govt Polytechnic · 0.8 km', type: 'Boys', rent: '₹2,800 / mo', food: 'Rooms only' },
  { name: 'Guindy Women’s Hostel', loc: 'Chennai', near: 'Guindy · metro 0.6 km', type: 'Girls', rent: '₹8,000 / mo', food: 'Food + AC option' },
];

export const INITIAL_REVIEWS = [
  { id: 'rev-1', college: 'Dhanalakshmi Srinivasan Nursing College', name: 'Divya S', year: '2nd year', ratings: [4, 5, 3, 3], status: 'Live', text: 'Good clinical exposure from the first year. Hostel rooms are small but safe.' },
  { id: 'rev-2', college: 'Saranathan College of Engineering', name: 'Karthik R', year: '3rd year', ratings: [4, 4, 4, 3], status: 'Live', text: 'Placement training starts in 2nd year. Labs are well equipped. Canteen food is average.' },
];

export const MENTORSHIP_PLANS = {
  '10th': [
    'Week 1: Marks analysis & aptitude test',
    'Week 2: Choose 11th group (Bio-Maths, CS, Commerce) or Polytechnic Diploma',
    'Week 3: Career map & Govt school 7.5% advantage',
    'Week 4: School shortlist & study plan',
  ],
  '12th': [
    'Week 1: Eligible degree & course match',
    'Week 2: Scholarships & First Graduate concession',
    'Week 3: Cutoff prediction & TNEA/NEET choice filling',
    'Week 4: Applications, deadlines & hostel plan',
  ],
  Diploma: [
    'Option 1: Lateral entry (2nd Year B.E/B.Tech)',
    'Option 2: NATS Apprenticeship & core jobs',
    'Option 3: AutoCAD, PLC, Full Stack upskilling',
  ],
  UG: [
    'Year 1–2: Skill courses & holiday internships',
    'Year 3: PG (GATE/CAT/TANCET) or Govt exams',
    'Final Year: Placement prep & mock interviews',
  ],
};

export const INITIAL_STUDENTS = [
  { name: 'Ananya R', email: 'ananya@vetri360.in', educationLevel: '12th', course: 'B.E / B.Tech (Engineering)', community: 'BC', referredBy: 'Karthik R / AG-014' },
  { name: 'Praveen K', email: 'praveen@vetri360.in', educationLevel: '10th', course: '11th — Bio-Maths (PCMB) School', community: 'MBC', referredBy: 'Admin (Direct)' },
  { name: 'Divya M', email: 'divya@vetri360.in', educationLevel: 'Diploma', course: 'B.E / B.Tech (Lateral Entry — 2nd Year)', community: 'SC', referredBy: 'Anitha / AG-002' },
];

export const INITIAL_BOOKINGS = [
  { id: 'bk-1', studentName: 'Ananya R', sessionType: 'TNEA Choice Filling', date: '2026-12-16', timeSlot: '10:30 AM', mode: 'Video Call', status: 'Pending' },
  { id: 'bk-2', studentName: 'Praveen K', sessionType: '11th Stream Discovery', date: '2026-12-17', timeSlot: '04:00 PM', mode: 'Phone Call', status: 'Scheduled' },
];

export const INITIAL_APPROVALS = [
  { id: 'ap-1', studentName: 'Ananya R', kind: 'Pro Course', title: 'AI Agent Development', status: 'Pending' },
  { id: 'ap-2', studentName: 'Divya M', kind: 'Job', title: 'Diploma Apprentice (NATS)', status: 'Pending' },
];

export const TEAM_MEMBERS = [
  {
    id: 'TM-001',
    name: 'Aravind S',
    role: 'Lead Career Counsellor',
    email: 'counsellor@vetri360.in',
    area: 'Perambalur',
    specialisation: 'Engineering (TNEA / JEE) & Medical (NEET)',
    status: 'Active',
  },
  {
    id: 'TM-002',
    name: 'Priya Narayanan',
    role: 'Academic Counsellor',
    email: 'priya.team@vetri360.in',
    area: 'Trichy',
    specialisation: 'Commerce, CA / CMA & Arts Streams',
    status: 'Active',
  },
  {
    id: 'TM-003',
    name: 'Senthil Kumar',
    role: 'Scholarship & Admission Coordinator',
    email: 'senthil.team@vetri360.in',
    area: 'Ariyalur',
    specialisation: 'TN Govt Scholarships, 7.5% Quota & Applications',
    status: 'Active',
  },
];

export const INITIAL_MENTORS = [
  { id: 'AG-001', name: 'Vetri360 Head Office', level: 'Master', reportsTo: '—', area: 'Perambalur', leads: 120, admissions: 34, commissionPct: 3, status: 'Active' },
  { id: 'AG-002', name: 'Anitha', level: 'Main', reportsTo: 'Vetri360 Head Office', area: 'Ariyalur', leads: 64, admissions: 18, commissionPct: 6, status: 'Active' },
  { id: 'AG-003', name: 'Ramesh', level: 'Main', reportsTo: 'Vetri360 Head Office', area: 'Trichy', leads: 58, admissions: 15, commissionPct: 6, status: 'Active' },
  { id: 'AG-004', name: 'Divya', level: 'Sub', reportsTo: 'Anitha', area: 'Jayankondam', leads: 22, admissions: 6, commissionPct: 10, status: 'Active' },
  { id: 'AG-005', name: 'Murali', level: 'Sub', reportsTo: 'Anitha', area: 'Udayarpalayam', leads: 17, admissions: 4, commissionPct: 10, status: 'Pending' },
  { id: 'AG-006', name: 'Suresh', level: 'Sub', reportsTo: 'Ramesh', area: 'Lalgudi', leads: 19, admissions: 5, commissionPct: 10, status: 'Active' },
  { id: 'AG-014', name: 'Karthik R', level: 'Sub', reportsTo: 'Vetri360 Head Office', area: 'Perambalur', leads: 31, admissions: 9, commissionPct: 10, status: 'Active' },
];

export const INITIAL_MENTORSHIP_REGS = [
  { id: 'mt-1', studentName: 'Kavya S', studentEmail: 'kavya.s@vetri360.in', title: '12th batch · Online', createdAt: '2026-12-15', status: 'Pending' },
  { id: 'mt-2', studentName: 'Praveen K', studentEmail: 'praveen.k@vetri360.in', title: 'UG batch · Online', createdAt: '2026-12-05', status: 'Approved' },
];

export const INITIAL_TEAM_ACTIVITIES = [
  { id: 'act-pc-1', category: 'procourses', studentName: 'Ananya R', studentEmail: 'ananya@vetri360.in', title: 'AI Agent Development', meta: '₹1,499 · 6 weeks', createdAt: '2026-12-14', status: 'Pending' },
  { id: 'act-pc-2', category: 'procourses', studentName: 'Praveen K', studentEmail: 'praveen@vetri360.in', title: 'Full Stack Web (MERN)', meta: '₹1,499 · 8 weeks', createdAt: '2026-12-12', status: 'Approved' },
  { id: 'act-ev-1', category: 'events', studentName: 'Kavya S', studentEmail: 'kavya.s@vetri360.in', title: 'TN Career & College Summit', meta: 'Free · Trichy', createdAt: '2026-12-13', status: 'Pending' },
  { id: 'act-ev-2', category: 'events', studentName: 'Surya M', studentEmail: 'surya.m@vetri360.in', title: 'AI Buildathon 2026', meta: '₹199 · Online', createdAt: '2026-12-10', status: 'Approved' },
  { id: 'act-jb-1', category: 'jobs', studentName: 'Divya M', studentEmail: 'divya@vetri360.in', title: 'Diploma Apprentice', meta: 'Hosur · Mech / EEE diploma', createdAt: '2026-12-15', status: 'Pending' },
  { id: 'act-jb-2', category: 'jobs', studentName: 'Harini B', studentEmail: 'harini.b@vetri360.in', title: 'Junior Medical Coder', meta: 'Trichy / Remote · ₹2.4–3.6 LPA', createdAt: '2026-12-14', status: 'Pending' },
  { id: 'act-hv-1', category: 'hostelvisits', studentName: 'Ananya R', studentEmail: 'ananya@vetri360.in', title: 'Thillai Ladies PG', meta: 'Trichy · Visit 2026-12-18', createdAt: '2026-12-15', status: 'Pending' },
  { id: 'act-hv-2', category: 'hostelvisits', studentName: 'Praveen K', studentEmail: 'praveen@vetri360.in', title: 'Cauvery Boys Hostel', meta: 'Trichy · Visit 2026-12-19', createdAt: '2026-12-14', status: 'Approved' },
];

export const INITIAL_MOCK_SCORES = [
  { id: 'mk-1', studentName: 'Ananya R', studentEmail: 'ananya@vetri360.in', title: 'Computer Science', meta: '4 / 5', createdAt: '2026-12-15', ans: { 0: 1, 1: 1, 2: 2, 3: 0, 4: 2 } },
  { id: 'mk-2', studentName: 'Harini B', studentEmail: 'harini.b@vetri360.in', title: 'Biology (NEET)', meta: '5 / 5', createdAt: '2026-12-14', ans: { 0: 1, 1: 2, 2: 2, 3: 0, 4: 2 } },
  { id: 'mk-3', studentName: 'Praveen K', studentEmail: 'praveen@vetri360.in', title: 'Maths (TNEA / JEE)', meta: '3 / 4', createdAt: '2026-12-13', ans: { 0: 1, 1: 1, 2: 2, 3: 1 } },
];

export const INITIAL_SHORTLISTED = [
  { id: 'sl-1', studentName: 'Ananya R', studentEmail: 'ananya@vetri360.in', title: 'CEG Campus, Anna University', meta: 'B.E / B.Tech CSE · TNEA', createdAt: '2026-12-15' },
  { id: 'sl-2', studentName: 'Harini B', studentEmail: 'harini.b@vetri360.in', title: 'Madras Medical College', meta: 'MBBS · NEET-UG', createdAt: '2026-12-14' },
  { id: 'sl-3', studentName: 'Praveen K', studentEmail: 'praveen@vetri360.in', title: 'PSG College of Technology', meta: 'B.E AI & ML · TNEA', createdAt: '2026-12-12' },
];
