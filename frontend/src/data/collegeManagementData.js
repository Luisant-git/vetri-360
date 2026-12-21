/**
 * Frontend-only mock data & helpers for the complete Vetri360
 * College Management Module (2026–2027 schema).
 *
 * NOTE: Strictly UI-only mock data. When backend APIs are ready,
 * replace `INITIAL_COLLEGES` and the local preview/template helpers
 * with async service calls (e.g. `src/services/collegeApi.js`).
 */

export const COLLEGE_TYPES = [
  'Government',
  'Government Aided',
  'Private',
  'Deemed',
  'State Private University',
  'Central University',
];

export const AVAILABILITY_STATUSES = [
  'Available',
  'Not Available',
  'Not Applicable',
];

export const TRANSPORT_TYPES = [
  'Bus Stop',
  'Bus Stand',
  'Railway Station',
  'Airport',
];

export const COLLEGE_DISTRICTS = [
  'Ariyalur',
  'Chengalpattu',
  'Chennai',
  'Coimbatore',
  'Cuddalore',
  'Erode',
  'Kanchipuram',
  'Karur',
  'Madurai',
  'Namakkal',
  'Perambalur',
  'Pudukkottai',
  'Salem',
  'Thanjavur',
  'Tiruchirappalli',
  'Tirunelveli',
  'Vellore',
];

export const INDIAN_STATES = [
  'Tamil Nadu',
  'Karnataka',
  'Kerala',
  'Andhra Pradesh',
  'Telangana',
  'Puducherry',
];

export const INITIAL_COLLEGES = [];

export const VETRI_IMPORT_FIELDS = [
  { key: 'id', label: 'College ID', required: true },
  { key: 'name', label: 'College Name', required: true },
  { key: 'district', label: 'District', required: true },
  { key: 'state', label: 'State', required: false },
  { key: 'type', label: 'College Type', required: false },
  { key: 'affiliation', label: 'Affiliation / University', required: false },
  { key: 'collegeGroup', label: 'College Group', required: false },
  { key: 'description', label: 'Description / Introduction', required: false },
  { key: 'email', label: 'Official Email', required: false },
  { key: 'phone', label: 'Contact Number', required: false },
  { key: 'website', label: 'Official Website', required: false },
  { key: 'address', label: 'Full Address', required: false },
  { key: 'pincode', label: 'Pincode', required: false },
  { key: 'latitude', label: 'Latitude', required: false },
  { key: 'longitude', label: 'Longitude', required: false },
  { key: 'googleMapsUrl', label: 'Google Maps URL', required: false },
  { key: 'tneaCode', label: 'TNEA Code', required: false },
  { key: 'naacGrade', label: 'NAAC Grade', required: false },
  { key: 'nirfRanking', label: 'NIRF Ranking', required: false },
  { key: 'nbaAccreditation', label: 'NBA Accreditation', required: false },
  { key: 'campusHostel', label: 'Campus Hostel', required: false },
  { key: 'nearbyPgCount', label: 'Nearby PG Count', required: false },
  { key: 'placementsJson', label: 'Placements JSON', required: false },
  { key: 'transportJson', label: 'Transport JSON', required: false },
  { key: 'medicalJson', label: 'Medical JSON', required: false },
  { key: 'nearbyPgsJson', label: 'Nearby PGs JSON', required: false },
];

export const MOCK_IMPORT_SOURCE_COLUMNS = [
  'Record ID',
  'Institution Name',
  'District',
  'State',
  'Category Type',
  'University / Affiliation',
  'Email Address',
  'Phone',
  'Website URL',
  'TNEA Code',
  'NAAC Grade',
  'NIRF Rank',
  'Notes (Unmapped)',
];

export const MOCK_AUTO_COLUMN_MAP = {
  'Record ID': 'id',
  'Institution Name': 'name',
  'District': 'district',
  'State': 'state',
  'Category Type': 'type',
  'University / Affiliation': 'affiliation',
  'Email Address': 'email',
  'Phone': 'phone',
  'Website URL': 'website',
  'TNEA Code': 'tneaCode',
  'NAAC Grade': 'naacGrade',
  'NIRF Rank': 'nirfRanking',
  'Notes (Unmapped)': '',
};

export const MOCK_IMPORT_PREVIEW_ROWS = [
  {
    rowNumber: 2,
    id: 'CLG-1009',
    name: 'Kumaraguru College of Technology',
    district: 'Coimbatore',
    state: 'Tamil Nadu',
    type: 'Private',
    affiliation: 'Anna University',
    email: 'info@kct.ac.in',
    phone: '0422-2661-100',
    website: 'https://www.kct.ac.in',
    tneaCode: '2712',
    naacGrade: 'A+',
    nirfRanking: 'NIRF 2025 Engg: Band 101–150',
    status: 'Valid',
    errors: [],
    warnings: [],
  },
  {
    rowNumber: 3,
    id: 'CLG-1010',
    name: 'KAP Viswanatham Government Medical College',
    district: 'Tiruchirappalli',
    state: 'Tamil Nadu',
    type: 'Government',
    affiliation: 'TN Dr. MGR Medical University',
    email: '',
    phone: '',
    website: 'https://www.kapvgmc.ac.in',
    tneaCode: 'N/A',
    naacGrade: '',
    nirfRanking: '',
    status: 'Warning',
    errors: [],
    warnings: ['Official Email missing', 'Phone missing'],
  },
  {
    rowNumber: 4,
    id: 'CLG-1002',
    name: 'PSG College of Technology',
    district: 'Coimbatore',
    state: 'Tamil Nadu',
    type: 'Government Aided',
    affiliation: 'Anna University',
    email: 'principal@psgtech.edu',
    phone: '0422-2572-177',
    website: 'https://www.psgtech.edu',
    tneaCode: '2006',
    naacGrade: 'A+',
    nirfRanking: 'Rank 67',
    status: 'Duplicate',
    errors: ['Duplicate College ID: CLG-1002 already exists.'],
    warnings: [],
  },
  {
    rowNumber: 5,
    id: 'CLG-1011',
    name: '',
    district: 'Salem',
    state: 'Tamil Nadu',
    type: 'Private',
    affiliation: 'Anna University',
    email: 'invalid-email',
    phone: '',
    website: 'https://example.edu.in',
    tneaCode: '',
    naacGrade: '',
    nirfRanking: '',
    status: 'Error',
    errors: ['College Name is required.', 'Invalid email format.'],
    warnings: [],
  },
  {
    rowNumber: 6,
    id: 'CLG-1012',
    name: 'Government College of Engineering, Salem',
    district: 'Salem',
    state: 'Tamil Nadu',
    type: 'Government',
    affiliation: 'Anna University',
    email: 'principal@gcesalem.edu.in',
    phone: '0427-2346-102',
    website: 'invalid-url',
    tneaCode: '2615',
    naacGrade: 'A',
    nirfRanking: '',
    status: 'Error',
    errors: ['Website URL must start with http:// or https://.'],
    warnings: [],
  },
  {
    rowNumber: 7,
    id: 'CLG-1013',
    name: 'Government Arts College, Ariyalur',
    district: 'Ariyalur',
    state: 'Tamil Nadu',
    type: 'Government',
    affiliation: 'Bharathidasan University',
    email: 'gacariyalur@gmail.com',
    phone: '04329-222-050',
    website: 'https://www.gacariyalur.ac.in',
    tneaCode: 'N/A',
    naacGrade: 'B+',
    nirfRanking: '',
    status: 'Valid',
    errors: [],
    warnings: [],
  },
];

export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function generateSampleCsvTemplate() {
  const headers = [
    'Record ID',
    'Institution Name',
    'District',
    'State',
    'Category Type',
    'University / Affiliation',
    'Email Address',
    'Phone',
    'Website URL',
    'TNEA Code',
    'NAAC Grade',
    'NIRF Rank',
  ];
  const sampleRow = [
    'CLG-1099',
    'Sample Engineering College',
    'Coimbatore',
    'Tamil Nadu',
    'Private',
    'Anna University',
    'admissions@samplecollege.edu.in',
    '0422-1234-567',
    'https://www.samplecollege.edu.in',
    '2999',
    'A',
    'Not Available',
  ];
  return `${headers.join(',')}\n${sampleRow.map((v) => `"${v}"`).join(',')}`;
}

export function computeImportSummary(rows = []) {
  return rows.reduce(
    (acc, row) => {
      acc.total += 1;
      if (row.status === 'Valid') acc.valid += 1;
      else if (row.status === 'Warning') acc.warning += 1;
      else if (row.status === 'Duplicate') acc.duplicate += 1;
      else acc.failed += 1;
      return acc;
    },
    { total: 0, valid: 0, warning: 0, duplicate: 0, failed: 0 },
  );
}

/**
 * RFC-4180-compatible CSV parser (no external dependencies).
 * Handles UTF-8 BOM, CRLF/LF, quoted fields, commas inside quotes, and escaped quotes.
 */
export function parseCsvText(rawText = '') {
  const text = String(rawText).replace(/^\uFEFF/, '');
  const table = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      table.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      table.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    table.push(row);
  }

  const nonEmpty = table.filter((r) => r.some((cell) => cell !== ''));
  if (nonEmpty.length === 0) {
    return { headers: [], rows: [] };
  }

  const headers = nonEmpty[0].map((h, idx) => h || `Column ${idx + 1}`);
  const rows = nonEmpty.slice(1).map((cells) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cells[idx] ?? '';
    });
    return obj;
  });

  return { headers, rows };
}

export function autoMapColumns(headers = []) {
  const aliases = {
    id: ['college id', 'record id', 'clg id', 'college_id', 'code', 'id'],
    name: ['college name', 'institution name', 'institution', 'college', 'name'],
    district: ['district', 'city'],
    state: ['state'],
    type: ['college type', 'category type', 'category', 'type'],
    affiliation: ['affiliation', 'university'],
    collegeGroup: ['college group', 'group'],
    description: ['description', 'introduction'],
    email: ['official email', 'email address', 'email'],
    phone: ['contact number', 'phone number', 'mobile', 'phone', 'contact'],
    website: ['official website', 'website url', 'website', 'url'],
    address: ['full address', 'address'],
    pincode: ['pincode', 'pin code', 'postal code'],
    latitude: ['latitude', 'lat'],
    longitude: ['longitude', 'lng', 'lon'],
    googleMapsUrl: ['google maps url', 'google maps', 'maps url', 'map url'],
    tneaCode: ['tnea code', 'tnea'],
    naacGrade: ['naac grade', 'naac'],
    nirfRanking: ['nirf rank', 'nirf ranking', 'nirf'],
    nbaAccreditation: ['nba accreditation', 'nba'],
    campusHostel: ['campus hostel', 'hostel availability', 'hostel'],
    nearbyPgCount: ['nearby pg count', 'pg count'],
    placementsJson: ['placements json', 'placement json'],
    transportJson: ['transport json'],
    medicalJson: ['medical json'],
    nearbyPgsJson: ['nearby pgs json', 'nearby pg json'],
  };

  const map = {};
  const usedTargets = new Set();

  headers.forEach((header) => {
    const norm = header.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    let matchedKey = '';
    for (const [key, list] of Object.entries(aliases)) {
      if (usedTargets.has(key)) continue;
      if (list.some((alias) => norm === alias || norm.includes(alias))) {
        matchedKey = key;
        break;
      }
    }
    if (matchedKey) {
      map[header] = matchedKey;
      usedTargets.add(matchedKey);
    } else {
      map[header] = '';
    }
  });

  return map;
}

const PLACEHOLDER_STRINGS = new Set([
  'n/a',
  'na',
  'not available',
  'not applicable',
  'none',
  'nil',
  '-',
  '—',
]);

function normalizeOptionalValue(val) {
  const trimmed = String(val ?? '').trim();
  if (!trimmed) return '';
  if (PLACEHOLDER_STRINGS.has(trimmed.toLowerCase())) return '';
  return trimmed;
}

export function isValidEmailFormat(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPhoneFormat(phone) {
  if (!/^[+\d\s().-]+$/.test(phone)) return false;
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

/**
 * Classifies free-text College Type values (including imported Word/CSV descriptions)
 * without misclassifying "private un-aided" as Government Aided.
 */
export function classifyCollegeOwnership(college = {}) {
  const t = String(college.type || '').toLowerCase();
  const isUnAided = t.includes('un-aided') || t.includes('unaided');
  const isPrivateWord =
    t.includes('private') ||
    t.includes('deemed') ||
    t.includes('self-financing') ||
    t.includes('self financing') ||
    t.includes('self-fin') ||
    isUnAided;

  if (!isPrivateWord) {
    if (
      t.includes('government') ||
      t.includes('govt') ||
      t.includes('central university') ||
      t.includes('public university') ||
      t.includes('state university') ||
      t.includes('aided')
    ) {
      return 'Government';
    }
  }

  if (isPrivateWord) {
    return 'Private';
  }

  return 'Other';
}

export function buildPreviewRowsFromCsv(rawRows = [], columnMap = {}, existingIds = new Set()) {
  // Invert columnMap: targetKey -> sourceHeader
  const targetToHeader = {};
  Object.entries(columnMap).forEach(([header, targetKey]) => {
    if (targetKey && !targetToHeader[targetKey]) {
      targetToHeader[targetKey] = header;
    }
  });

  const getVal = (rawRow, key) => {
    const h = targetToHeader[key];
    return h ? String(rawRow[h] ?? '').trim() : '';
  };

  const seenInFile = new Set();

  return rawRows.map((rawRow, idx) => {
    const rowNumber = idx + 2;
    const id = getVal(rawRow, 'id');
    const name = getVal(rawRow, 'name');
    const district = getVal(rawRow, 'district');
    const state = getVal(rawRow, 'state') || 'Tamil Nadu';
    const type = getVal(rawRow, 'type');
    const affiliation = getVal(rawRow, 'affiliation');
    // Never store placeholder strings like "N/A" or "Not Available" in actual email/phone values
    const email = normalizeOptionalValue(getVal(rawRow, 'email'));
    const phone = normalizeOptionalValue(getVal(rawRow, 'phone'));
    const website = getVal(rawRow, 'website');
    const collegeGroup = getVal(rawRow, 'collegeGroup');
    const description = getVal(rawRow, 'description');
    const address = getVal(rawRow, 'address');
    const pincode = getVal(rawRow, 'pincode');
    const latitude = getVal(rawRow, 'latitude');
    const longitude = getVal(rawRow, 'longitude');
    const googleMapsUrl = getVal(rawRow, 'googleMapsUrl');
    const tneaCode = getVal(rawRow, 'tneaCode');
    const naacGrade = getVal(rawRow, 'naacGrade');
    const nirfRanking = getVal(rawRow, 'nirfRanking');
    const nbaAccreditation = getVal(rawRow, 'nbaAccreditation');
    const campusHostel = getVal(rawRow, 'campusHostel');
    const nearbyPgCountRaw = getVal(rawRow, 'nearbyPgCount');
    const safeJson = (txt) => {
      if (!txt) return [];
      try {
        const parsed = JSON.parse(txt);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    };
    const placements = safeJson(getVal(rawRow, 'placementsJson'));
    const transport = safeJson(getVal(rawRow, 'transportJson'));
    const medicalFacilities = safeJson(getVal(rawRow, 'medicalJson'));
    const nearbyPgs = safeJson(getVal(rawRow, 'nearbyPgsJson'));
    const nearbyPgCount = nearbyPgCountRaw !== '' ? Number(nearbyPgCountRaw) || nearbyPgs.length : nearbyPgs.length;

    const errors = [];
    const warnings = [];
    let isDuplicate = false;

    if (!id) errors.push('College ID is required.');
    if (!name) errors.push('College Name is required.');
    if (!district) errors.push('District is required.');

    if (id) {
      const lowerId = id.toLowerCase();
      if (existingIds.has(lowerId)) {
        isDuplicate = true;
        errors.push(`Duplicate College ID: ${id} already exists.`);
      } else if (seenInFile.has(lowerId)) {
        isDuplicate = true;
        errors.push(`Duplicate College ID in uploaded file: ${id}.`);
      } else {
        seenInFile.add(lowerId);
      }
    }

    // Validate optional email and phone formats only when provided
    if (email && !isValidEmailFormat(email)) {
      errors.push('Invalid email format.');
    }
    if (phone && !isValidPhoneFormat(phone)) {
      errors.push('Invalid phone number format.');
    }
    if (website && !/^https?:\/\//i.test(website)) {
      errors.push('Website URL must start with http:// or https://.');
    }

    // Missing optional fields produce warnings, never errors
    if (!email) warnings.push('Email missing (optional)');
    if (!phone) warnings.push('Phone missing (optional)');

    let status = 'Valid';
    if (isDuplicate) status = 'Duplicate';
    else if (errors.length > 0) status = 'Error';
    else if (warnings.length > 0) status = 'Warning';

    return {
      rowNumber,
      id,
      name,
      district,
      state,
      type,
      affiliation,
      collegeGroup,
      description,
      email,
      phone,
      website,
      address,
      pincode,
      latitude,
      longitude,
      googleMapsUrl,
      tneaCode,
      naacGrade,
      nirfRanking,
      nbaAccreditation,
      campusHostel,
      nearbyPgCount,
      placements,
      transport,
      medicalFacilities,
      nearbyPgs,
      status,
      errors,
      warnings,
    };
  });
}
