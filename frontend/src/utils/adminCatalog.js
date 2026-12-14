import { HOSTELS_DATA, MOCK_SETS } from '../data/campusData';
import {
  COURSES_DATA,
  EXAMS_DATA,
  SCHOLARSHIPS_DATA,
} from '../data/forYouData';
import { COUNSELLING_WINDOWS } from '../data/journeyData';
import { EVENTS_DATA, JOBS_DATA, PRO_COURSES } from '../data/learnJobsData';

const SAMPLE_COLLEGE_FEES = [
  {
    name: 'Dhanalakshmi Srinivasan University - Trichy',
    region: 'tn',
    district: 'Tiruchirappalli',
    notes: 'NH 45, Samayapuram, Tiruchirappalli - 621112, TN · Hostel & Exam Fees Additional',
    sections: [
      {
        title: 'SCHOOL OF ENGINEERING AND TECHNOLOGY (4 YEARS) – Merit-Based Fee Per Semester',
        columns: ['PROGRAMME', '80-100% (HSC)', '70-79% (HSC)', '60-69% (HSC)', '59% & Below (HSC)'],
        tableRows: [
          ['B.Tech – CSE', '₹85,000', '₹90,000', '₹1,10,000', '₹1,25,000'],
          ['B.Tech – AI & DS', '₹85,000', '₹90,000', '₹1,10,000', '₹1,25,000'],
          ['B.Tech – Cyber Security', '₹85,000', '₹90,000', '₹1,10,000', '₹1,25,000'],
        ],
      },
      {
        title: 'SCHOOL OF NURSING',
        columns: ['PROGRAMME', 'TUITION FEE PER YEAR'],
        tableRows: [
          ['B.Sc. Nursing (4 Years)', '₹2,25,000'],
          ['GNM (3 Years)', '₹75,000'],
        ],
      },
    ],
  },
  {
    name: 'Saranathan College of Engineering',
    region: 'tn',
    district: 'Tiruchirappalli',
    category: 'ENGINEERING (4 YEARS)',
    notes: 'TNEA Counselling & Management Quota',
    columns: ['PROGRAMME', 'Sem 1', 'Sem 2'],
    tableRows: [
      ['B.E – CSE / ECE / IT', '₹45,000', '₹40,000'],
      ['B.E – Mechanical / Civil', '₹35,000', '₹35,000'],
    ],
  },
  {
    name: 'Thanthai Hans Roever College',
    region: 'tn',
    district: 'Perambalur',
    notes: 'Perambalur Campus',
    sections: [
      {
        title: 'ARTS & SCIENCE',
        columns: ['PROGRAMME', 'Sem 1', 'Sem 2'],
        tableRows: [
          ['B.Sc Computer Science / BCA', '₹16,000', '₹16,000'],
          ['B.Sc Mathematics / Physics', '₹14,000', '₹14,000'],
        ],
      },
      {
        title: 'COMMERCE & MANAGEMENT',
        columns: ['PROGRAMME', 'Sem 1', 'Sem 2'],
        tableRows: [
          ['B.Com / B.Com (CA)', '₹13,000', '₹13,000'],
          ['BBA', '₹15,000', '₹15,000'],
        ],
      },
    ],
  },
  {
    name: 'Government Polytechnic College',
    region: 'tn',
    district: 'Ariyalur',
    category: 'DIPLOMA (3 YEARS)',
    notes: 'Govt merit & scholarship eligible',
    columns: ['PROGRAMME', 'Sem 1', 'Sem 2'],
    tableRows: [['Diploma – Mechanical / EEE / CSE', '₹6,000', '₹6,000']],
  },
  {
    name: 'Diana College of Nursing & Pharmacy',
    region: 'blr',
    district: 'Bengaluru',
    category: 'NURSING & PHARMACY',
    notes: 'Includes Food & Accommodation',
    columns: ['PROGRAMME', '1st Year', '2nd Year'],
    tableRows: [
      ['B.Sc Nursing (4 Years)', '₹2,60,000', '₹1,25,000'],
      ['B.Pharmacy (4 Years)', '₹2,30,000', '₹1,35,000'],
    ],
  },
];

const CATALOG_CONFIG = {
  courses: { key: 'vetri360_catalog_courses', seed: PRO_COURSES },
  events: { key: 'vetri360_catalog_events', seed: EVENTS_DATA },
  jobs: { key: 'vetri360_catalog_jobs', seed: JOBS_DATA },
  hostels: { key: 'vetri360_catalog_hostels', seed: HOSTELS_DATA },
  mocks: { key: 'vetri360_catalog_mocks', seed: MOCK_SETS },
  foryou_courses: { key: 'vetri360_catalog_foryou_courses', seed: COURSES_DATA },
  exams: { key: 'vetri360_catalog_exams', seed: EXAMS_DATA },
  scholarships: { key: 'vetri360_catalog_scholarships', seed: SCHOLARSHIPS_DATA },
  counselling_dates: {
    key: 'vetri360_catalog_counselling_dates',
    seed: COUNSELLING_WINDOWS,
  },
  college_fees: {
    key: 'vetri360_catalog_college_fees',
    seed: SAMPLE_COLLEGE_FEES,
  },
};

export function loadCatalog(kind) {
  const cfg = CATALOG_CONFIG[kind];
  if (!cfg) return [];
  try {
    const raw = localStorage.getItem(cfg.key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        if (
          kind === 'college_fees' &&
          parsed.length > 0 &&
          !parsed.some((item) => Array.isArray(item?.sections))
        ) {
          return cfg.seed;
        }
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return cfg.seed;
}

export function saveCatalog(kind, items) {
  const cfg = CATALOG_CONFIG[kind];
  if (!cfg) return;
  try {
    localStorage.setItem(cfg.key, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}
