import { useMemo, useState } from 'react';
import { Star, Sparkles } from 'lucide-react';
import {
  computeJothidam,
  DASA_EN,
  DASA_TA,
  formatDeg,
  getBhuktisInWindow,
  JT_PLACES,
  JT_YMS,
  NAK_EN,
  NAK_TA,
  RASI_EN,
  RASI_LORD_EN,
  RASI_LORD_TA,
  RASI_TA,
} from '../../utils/jothidamEngine';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { COURSES, STAGE_COURSE_OPTIONS } from '../../data/forYouData';

const CLASS_OPTIONS = [
  { value: 'Class 6', en: 'Class 6', ta: '6ஆம் வகுப்பு' },
  { value: 'Class 7', en: 'Class 7', ta: '7ஆம் வகுப்பு' },
  { value: 'Class 8', en: 'Class 8', ta: '8ஆம் வகுப்பு' },
  { value: 'Class 9', en: 'Class 9', ta: '9ஆம் வகுப்பு' },
  { value: 'Class 10', en: 'Class 10', ta: '10ஆம் வகுப்பு' },
  { value: 'Class 11', en: 'Class 11', ta: '11ஆம் வகுப்பு' },
  { value: 'Class 12', en: 'Class 12', ta: '12ஆம் வகுப்பு' },
  { value: 'Diploma', en: 'Diploma / Polytechnic', ta: 'டிப்ளமோ / பாலிடெக்னிக்' },
  { value: 'UG', en: 'College – UG', ta: 'கல்லூரி – இளநிலை (UG)' },
  { value: 'PG', en: 'College – PG', ta: 'கல்லூரி – முதுநிலை (PG)' },
  { value: 'Competitive', en: 'Competitive Exam Prep', ta: 'போட்டித் தேர்வு தயாரிப்பு' },
  { value: 'Other', en: 'Other', ta: 'மற்றவை' },
];

function mapEducationLevelToClass(level, group) {
  if (level === '10th' || group === 'ten') return 'Class 10';
  if (level === '11th') return 'Class 11';
  if (level === '12th') return 'Class 12';
  if (level === 'Diploma') return 'Diploma';
  if (level === 'UG') return 'UG';
  if (level === 'PG') return 'PG';
  return 'Class 12';
}

const MARKS_OPTIONS = [
  { value: '', en: 'Not specified', ta: 'குறிப்பிடவில்லை' },
  { value: '90+', en: 'Above 90%', ta: '90%க்கு மேல்' },
  { value: '75-90', en: '75–90%', ta: '75–90%' },
  { value: '60-75', en: '60–75%', ta: '60–75%' },
  { value: '<60', en: 'Below 60%', ta: '60%க்கு கீழ்' },
];

const DASA_CAREER_PROFILES = {
  0: {
    // Ketu
    enCollege: 'Research, Medical Coding, Biotech, or Spiritual/Allied Sciences',
    enCareer: 'Medical Researcher, Analyst, or Specialist Educator',
    taCollege: 'பயோடெக், மருத்துவ ஆராய்ச்சி அல்லது Allied Sciences',
    taCareer: 'மருத்துவ ஆராய்ச்சியாளர் அல்லது சிறப்பு நிபுணர்',
  },
  1: {
    // Venus
    enCollege: 'B.Des, B.Arch, Visual Communication, or B.Com',
    enCareer: 'UI/UX Designer, Architect, or Creative Director',
    taCollege: 'B.Des, B.Arch, Visual Communication அல்லது B.Com',
    taCareer: 'UI/UX வடிவமைப்பாளர், கட்டிடக் கலைஞர் அல்லது Creative Director',
  },
  2: {
    // Sun
    enCollege: 'MBBS / Medical, Public Administration, or Management (BBA)',
    enCareer: 'Doctor, Civil Servant, or Administrative Leader',
    taCollege: 'MBBS / மருத்துவம், அரசு நிர்வாகம் அல்லது BBA',
    taCareer: 'மருத்துவர், அரசு அதிகாரி அல்லது நிர்வாகத் தலைவர்',
  },
  3: {
    // Moon
    enCollege: 'B.Sc Nursing, Psychology, Allied Health, or Hotel Management',
    enCareer: 'Nursing Officer, Psychologist, or Healthcare Specialist',
    taCollege: 'B.Sc Nursing, உளவியல் அல்லது Allied Health',
    taCareer: 'செவிலியர் (Nursing Officer), உளவியலாளர் அல்லது மருத்துவ நிபுணர்',
  },
  4: {
    // Mars
    enCollege: 'B.E / B.Tech (Mechanical/Civil/ECE), MBBS (Surgery), or Defence',
    enCareer: 'Surgeon, Core Engineer, or Technical Officer',
    taCollege: 'B.E / B.Tech (பொறியியல்), MBBS அல்லது பாதுகாப்புத் துறை',
    taCareer: 'அறுவை சிகிச்சை மருத்துவர் அல்லது பொறியாளர்',
  },
  5: {
    // Rahu
    enCollege: 'B.E / B.Tech (AI, Cyber Security, CSE) or Data Science',
    enCareer: 'AI Engineer, Cyber Security Analyst, or Software Architect',
    taCollege: 'B.E / B.Tech (AI, Cyber Security, CSE) அல்லது Data Science',
    taCareer: 'AI பொறியாளர், சைபர் பாதுகாப்பு நிபுணர் அல்லது மென்பொருள் பொறியாளர்',
  },
  6: {
    // Jupiter
    enCollege: 'B.Sc / B.Ed, BA LLB (Law), MBBS, or Honours Sciences',
    enCareer: 'Teacher / Professor, Advocate, Doctor, or Academic Mentor',
    taCollege: 'B.Sc / B.Ed, சட்டம் (BA LLB) அல்லது மருத்துவம்',
    taCareer: 'ஆசிரியர் / பேராசிரியர், வழக்கறிஞர் அல்லது மருத்துவர்',
  },
  7: {
    // Saturn
    enCollege: 'B.E / B.Tech, CA / CMA, Law, or Core Technical Diploma',
    enCareer: 'Chartered Accountant, Senior Engineer, or Legal Specialist',
    taCollege: 'B.E / B.Tech, CA / CMA அல்லது சட்டம்',
    taCareer: 'பட்டயக் கணக்காளர் (CA), மூத்த பொறியாளர் அல்லது சட்ட நிபுணர்',
  },
  8: {
    // Mercury
    enCollege: 'B.E / B.Tech (CSE/IT), B.Sc Mathematics / Data Science, or B.Com',
    enCareer: 'Software Engineer, Mathematics Teacher, or Data Analyst',
    taCollege: 'B.E / B.Tech (CSE/IT), B.Sc கணிதம் அல்லது B.Com',
    taCareer: 'மென்பொருள் பொறியாளர், கணித ஆசிரியர் அல்லது Data Analyst',
  },
};

function getGroupFallbackProfile(studentGroup, isTa) {
  if (studentGroup === 'arts') {
    return {
      college: isTa
        ? 'BA / BSW / B.Sc Psychology, BA LLB (சட்டம்) அல்லது Visual Communication'
        : 'BA / BSW / B.Sc Psychology, BA LLB (Law), or Visual Communication',
      career: isTa
        ? 'வழக்கறிஞர், உளவியலாளர், ஆசிரியர், அரசு அதிகாரி அல்லது Designer'
        : 'Advocate, Psychologist, Teacher, Civil Servant, or Creative Designer',
    };
  }
  if (studentGroup === 'com' || studentGroup === 'comnm') {
    return {
      college: isTa
        ? 'B.Com, BBA, CA / CMA Foundation அல்லது BA LLB'
        : 'B.Com, BBA, CA / CMA Foundation, or BA LLB',
      career: isTa
        ? 'Chartered Accountant, Financial Analyst அல்லது Business Manager'
        : 'Chartered Accountant, Financial Analyst, or Business Manager',
    };
  }
  if (studentGroup === 'cs') {
    return {
      college: isTa
        ? 'B.E / B.Tech (CSE / IT / AI&DS), BCA அல்லது B.Sc Computer Science'
        : 'B.E / B.Tech (CSE / IT / AI&DS), BCA, or B.Sc Computer Science',
      career: isTa
        ? 'Software Engineer, AI Developer அல்லது Data Scientist'
        : 'Software Engineer, AI Developer, or Data Scientist',
    };
  }
  if (studentGroup === 'ps') {
    return {
      college: isTa
        ? 'MBBS / BDS / AYUSH, B.Sc Nursing, Allied Health அல்லது B.Sc Agriculture'
        : 'MBBS / BDS / AYUSH, B.Sc Nursing, Allied Health, or B.Sc Agriculture',
      career: isTa
        ? 'மருத்துவர், செவிலியர் (Nursing Officer) அல்லது மருத்துவ ஆராய்ச்சியாளர்'
        : 'Doctor, Nursing Officer, or Healthcare Researcher',
    };
  }
  return null;
}

function buildSubjectForecast(
  likes,
  cls,
  marks,
  targetCourse,
  studentGroup,
  chart,
  currentDasaLord,
  lang,
) {
  const q = `${likes || ''} ${targetCourse || ''}`.toLowerCase();
  const isTa = lang === 'ta';
  const canMedical = !studentGroup || ['bm', 'ps'].includes(studentGroup);
  const canEngineering = !studentGroup || ['bm', 'cs'].includes(studentGroup);

  const dasaIdx = currentDasaLord ?? chart.dasa.startLord;
  const dasaName = isTa ? DASA_TA[dasaIdx] : DASA_EN[dasaIdx];
  const rasiName = isTa ? RASI_TA[chart.rasi] : RASI_EN[chart.rasi];
  const nakName = isTa ? NAK_TA[chart.nak] : NAK_EN[chart.nak];
  const astroProfile = DASA_CAREER_PROFILES[dasaIdx] || DASA_CAREER_PROFILES[8];
  const groupFallback = getGroupFallbackProfile(studentGroup, isTa);
  const isPre11th = ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'].includes(cls);
  const is11th = cls === 'Class 11';
  const isDiploma = cls === 'Diploma';
  const isUg = cls === 'UG';

  if (isPre11th) {
    const chosen = targetCourse || (isTa ? '11-ஆம் வகுப்பு / டிப்ளமோ பிரிவு' : '11th / Diploma stream');
    return {
      shortTerm: isTa
        ? `${rasiName} ராசி & ${dasaName} தசையின்படி அடுத்த 6–8 மாதங்களில் (${cls}): நீங்கள் தேர்ந்தெடுத்த "${chosen}" பிரிவில் சேர்ந்து படிப்பது உங்களுக்கு மிகவும் சாதகமாகவும் சிறப்பாகவும் இருக்கும்.`
        : `Based on ${rasiName} & ${dasaName} Dasa — Next 6–8 months (${cls}): Choosing "${chosen}" is a great fit for you right now; your chart strongly supports this 11th / Diploma foundation.`,
      longTerm: isTa
        ? `${nakName} நட்சத்திர பலத்தால் 12-ஆம் வகுப்பு / டிப்ளமோ முடித்த பிறகு: ${astroProfile.taCareer} போன்ற உயர்ந்த துறைகளில் சிறந்து விளங்குவீர்கள்.`
        : `With ${nakName} Nakshatra strength — After 12th / Diploma (3–5 years): Strong alignment to grow into ${astroProfile.enCareer}.`,
    };
  }

  if (is11th) {
    const chosen = targetCourse || astroProfile.enCollege;
    return {
      shortTerm: isTa
        ? `${rasiName} ராசி & ${dasaName} தசையின்படி அடுத்த 8 மாதங்களில் (11-ஆம் வகுப்பு): 12-ஆம் வகுப்பு பொதுத்தேர்வு மற்றும் "${chosen}" இலக்குக்கான நுழைவுத் தேர்வுகளில் கவனம் செலுத்த சாதகமான காலம்.`
        : `Based on ${rasiName} & ${dasaName} Dasa — Next 8 months (Class 11): Strong period to build your 12th board & entrance foundation toward "${chosen}".`,
      longTerm: isTa
        ? `${nakName} நட்சத்திர பலத்தால் அடுத்த 4–5 ஆண்டுகளில்: ${astroProfile.taCareer} ஆக உயர அதிக வாய்ப்புள்ளது.`
        : `With ${nakName} Nakshatra strength — In 4–5 years: Well-aligned to grow into ${astroProfile.enCareer}.`,
    };
  }

  if (isDiploma) {
    const chosen = targetCourse || 'B.E / B.Tech (Lateral Entry — 2nd Year)';
    return {
      shortTerm: isTa
        ? `${rasiName} ராசி & ${dasaName} தசையின்படி அடுத்த 8 மாதங்களில் (டிப்ளமோ): "${chosen}" அல்லது நேரடி தொழில்நுட்பப் பணியில் சேர சாதகமான காலம்.`
        : `Based on ${rasiName} & ${dasaName} Dasa — Next 8 months (Diploma): Favourable period for "${chosen}" or core technical placement.`,
      longTerm: isTa
        ? `${nakName} நட்சத்திர பலத்தால் அடுத்த 3–4 ஆண்டுகளில்: ${astroProfile.taCareer} ஆக உயர அதிக வாய்ப்புள்ளது.`
        : `With ${nakName} Nakshatra strength — In 3–4 years: Strong growth toward ${astroProfile.enCareer}.`,
    };
  }

  if (isUg) {
    const chosen = targetCourse || 'M.E / M.Tech / MBA / MCA';
    return {
      shortTerm: isTa
        ? `${rasiName} ராசி & ${dasaName} தசையின்படி அடுத்த 8 மாதங்களில் (UG): "${chosen}" முதுநிலை (PG) படிப்பு அல்லது சிறந்த வேலைவாய்ப்பைப் பெற சாதகமான காலம்.`
        : `Based on ${rasiName} & ${dasaName} Dasa — Next 8 months (UG): Great alignment for "${chosen}" PG admission or campus placement.`,
      longTerm: isTa
        ? `${nakName} நட்சத்திர பலத்தால் அடுத்த 3–5 ஆண்டுகளில்: ${astroProfile.taCareer} ஆக உயர அதிக வாய்ப்புள்ளது.`
        : `With ${nakName} Nakshatra strength — In 3–5 years: Strong trajectory toward ${astroProfile.enCareer}.`,
    };
  }

  if (canMedical && (q.includes('nurs') || q.includes('allied') || q.includes('pharm'))) {
    return {
      shortTerm: isTa
        ? `${rasiName} ராசி & ${dasaName} தசையின்படி அடுத்த 8 மாதங்களில்: நீங்கள் ஒரு சிறந்த மருத்துவக் கல்லூரியில் B.Sc Nursing / Allied Health படிப்பில் சேர அதிக வாய்ப்புள்ளது.`
        : `Based on ${rasiName} & ${dasaName} Dasa — In 8 months: You are well-aligned to study B.Sc Nursing / Allied Health in a reputed college.`,
      longTerm: isTa
        ? `${nakName} நட்சத்திர பலத்தால் அடுத்த 4 ஆண்டுகளில்: நீங்கள் ஒரு திறமையான செவிலியர் (Nursing Officer) அல்லது மருத்துவப் பணியாளராக உயரலாம்.`
        : `With ${nakName} Nakshatra strength — In 4 years: You will grow into a Registered Nurse, Nursing Officer, or Healthcare Specialist.`,
    };
  }

  if (canMedical && (q.includes('med') || q.includes('mbbs') || q.includes('bio') || q.includes('ayush') || q.includes('உயிரியல்'))) {
    return {
      shortTerm: isTa
        ? `${rasiName} ராசி & ${dasaName} தசையின்படி அடுத்த 8 மாதங்களில்: NEET / மருத்துவக் கலந்தாய்வு மூலம் நீங்கள் மருத்துவம் (MBBS / BDS / AYUSH) அல்லது B.Sc Nursing கல்லூரியில் சேர வாய்ப்புள்ளது.`
        : `Based on ${rasiName} & ${dasaName} Dasa — In 8 months: You are aligned to join MBBS / BDS / AYUSH or B.Sc Nursing in college.`,
      longTerm: isTa
        ? `${nakName} நட்சத்திர பலத்தால் அடுத்த 5 ஆண்டுகளில்: நீங்கள் எதிர்காலத்தில் ஒரு மருத்துவராக (Doctor) அல்லது மருத்துவ ஆராய்ச்சியாளராக உயர அதிக வாய்ப்புள்ளது.`
        : `With ${nakName} Nakshatra strength — In 5 years: You will become a Doctor or Medical Specialist in the future.`,
    };
  }

  if (canEngineering && (q.includes('comp') || q.includes('cs') || q.includes('eng') || q.includes('b.e') || q.includes('b.tech') || q.includes('கணினி'))) {
    return {
      shortTerm: isTa
        ? `${rasiName} ராசி & ${dasaName} தசையின்படி அடுத்த 8 மாதங்களில்: TNEA / நுழைவுத் தேர்வு மூலம் நீங்கள் B.E / B.Tech (CSE / IT) அல்லது BCA கல்லூரியில் சேருவீர்கள்.`
        : `Based on ${rasiName} & ${dasaName} Dasa — In 8 months: You are aligned to join B.E / B.Tech (CSE / IT) or BCA in college.`,
      longTerm: isTa
        ? `${nakName} நட்சத்திர பலத்தால் அடுத்த 4 ஆண்டுகளில்: நீங்கள் ஒரு Software Engineer, AI Developer அல்லது Tech Lead ஆக உயர அதிக வாய்ப்புள்ளது.`
        : `With ${nakName} Nakshatra strength — In 4 years: You will become a Software Engineer, AI Developer, or Tech Specialist.`,
    };
  }

  if (q.includes('math') || q.includes('teach') || q.includes('கணிதம்')) {
    return {
      shortTerm: isTa
        ? `${rasiName} ராசி & ${dasaName} தசையின்படி அடுத்த 8 மாதங்களில்: நீங்கள் B.Sc கணிதம், B.Ed${canEngineering ? ' அல்லது B.E / B.Tech' : ''} கல்லூரியில் சேர்ந்து படிப்பைத் தொடங்குவீர்கள்.`
        : `Based on ${rasiName} & ${dasaName} Dasa — In 8 months: You are aligned to join B.Sc Mathematics, B.Ed${canEngineering ? ', or B.E / B.Tech' : ''} in college.`,
      longTerm: isTa
        ? `${nakName} நட்சத்திர பலத்தால் அடுத்த 4 ஆண்டுகளில்: நீங்கள் ஒரு சிறந்த கணித ஆசிரியர் (Teacher / Lecturer) அல்லது Data Analyst ஆக உயர வாய்ப்புள்ளது.`
        : `With ${nakName} Nakshatra strength — In 4 years: You will become a Mathematics Teacher / Lecturer, Data Analyst, or Specialist.`,
    };
  }

  // If the student's 12th group is NOT eligible for Medical/Engineering (e.g. Arts, Commerce, CS for Med),
  // ensure the Dasa fallback never recommends an ineligible degree.
  const rawCollege = isTa ? astroProfile.taCollege : astroProfile.enCollege;
  const rawCareer = isTa ? astroProfile.taCareer : astroProfile.enCareer;
  const hasIneligibleMed = !canMedical && /mbbs|medical|nursing|மருத்துவ|செவிலியர்/i.test(`${rawCollege} ${rawCareer}`);
  const hasIneligibleEng = !canEngineering && /b\.e|b\.tech|engineer|பொறியியல்/i.test(`${rawCollege} ${rawCareer}`);

  const finalCollege =
    (hasIneligibleMed || hasIneligibleEng) && groupFallback
      ? groupFallback.college
      : rawCollege;
  const finalCareer =
    (hasIneligibleMed || hasIneligibleEng) && groupFallback
      ? groupFallback.career
      : rawCareer;

  return {
    shortTerm: isTa
      ? `${rasiName} ராசி & ${dasaName} தசையின்படி அடுத்த 8 மாதங்களில் (${cls}): உங்கள் 12-ஆம் வகுப்பு பிரிவிற்கு ஏற்ப ${finalCollege} போன்ற படிப்புகளில் கல்லூரியில் சேர சாதகமான காலம்.`
      : `Based on ${rasiName} & ${dasaName} Dasa — In 8 months (${cls}${marks ? `, ${marks}` : ''}): Eligible & favourable period to join ${finalCollege} in college.`,
    longTerm: isTa
      ? `${nakName} நட்சத்திர பலத்தால் அடுத்த 4–5 ஆண்டுகளில்: நீங்கள் ஒரு சிறந்த ${finalCareer} ஆக உயர அதிக வாய்ப்புள்ளது.`
      : `With ${nakName} Nakshatra alignment — In 4–5 years: Strong potential to grow into a ${finalCareer}.`,
  };
}

function matchPlaceIndex(birthPlace) {
  if (!birthPlace) return '0';
  const q = birthPlace.trim().toLowerCase();
  const idx = JT_PLACES.findIndex(([label]) =>
    label.toLowerCase().includes(q),
  );
  return idx >= 0 ? String(idx) : '0';
}

function runCalculation(form) {
  if (!form.dob || !form.tob) return null;
  const [y, mo, d] = form.dob.split('-').map(Number);
  const [hh, mm] = form.tob.split(':').map(Number);
  if (!y || !mo || !d || Number.isNaN(hh) || Number.isNaN(mm)) return null;

  const place = JT_PLACES[Number(form.placeIdx) || 0] || JT_PLACES[0];
  const chart = computeJothidam({
    y,
    mo,
    d,
    hh,
    mm,
    tz: 5.5,
    lat: place[1],
    lon: place[2],
  });

  const now = new Date();
  const age = Math.max(
    10,
    Math.floor((now.getTime() - chart.birth.getTime()) / JT_YMS),
  );

  return {
    name: form.name.trim() || 'Student',
    dob: form.dob,
    tob: form.tob,
    cls: form.cls || 'Class 12',
    course: form.course || '',
    likes: form.likes?.trim() || '',
    marks: form.marks || '',
    placeName: place[0],
    y,
    mo,
    d,
    age,
    chart,
  };
}

export default function AstrologyView({ student }) {
  const { lang, tr } = useLang();
  const { showToast } = useToast();

  const initialForm = useMemo(
    () => ({
      name: student?.name || '',
      gender: student?.gender || 'Female',
      dob: student?.dob || '',
      tob: student?.birthTime || '',
      placeIdx: matchPlaceIndex(student?.birthPlace),
      cls: mapEducationLevelToClass(student?.educationLevel, student?.group),
      course: student?.course || '',
      likes: '',
      marks: '',
    }),
    [student],
  );

  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(() => runCalculation(initialForm));
  const [error, setError] = useState('');

  const handleCalculate = (e) => {
    e.preventDefault();
    if (!form.dob || !form.tob) {
      const msg = tr(
        'Please enter both Date of birth and Time of birth.',
        'பிறந்த தேதி மற்றும் பிறந்த நேரம் இரண்டையும் உள்ளிடவும்.',
      );
      setError(msg);
      showToast(msg, 'error');
      return;
    }
    setError('');
    setResult(runCalculation(form));
    showToast(tr('Birth chart & Dasa–Bhukti updated', 'ஜாதகம் & தசை–புத்தி கணிக்கப்பட்டது'));
  };

  const formatDate = (date) =>
    date.toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  const dasaNames = lang === 'ta' ? DASA_TA : DASA_EN;
  const rasiNames = lang === 'ta' ? RASI_TA : RASI_EN;
  const rasiLords = lang === 'ta' ? RASI_LORD_TA : RASI_LORD_EN;
  const nakNames = lang === 'ta' ? NAK_TA : NAK_EN;

  const bhuktiRows = useMemo(() => {
    if (!result) return [];
    const { y, mo, d, age, chart } = result;
    const start = new Date(y + age, mo - 1, d);
    const end = new Date(y + age + 6, mo - 1, d);
    return getBhuktisInWindow(chart, start, end);
  }, [result]);

  const now = new Date();
  const currentDasa = result?.chart.dasa.periods.find(
    (p) => p.start <= now && p.end > now,
  );
  const currentBhukti = currentDasa?.bhuktis.find(
    (b) => b.start <= now && b.end > now,
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-accent-600">
          <Star className="h-3.5 w-3.5" />
          <span>{tr('Vedic Astrology · Lahiri Ayanamsa', 'வேத ஜோதிடம் · லாஹிரி அயனாம்சம்')}</span>
        </div>
        <h2 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
          {tr('Astrological Career Guidance', 'ஜோதிட கல்வி வழிகாட்டி')}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
          {tr(
            'Computes Rasi, Nakshatra, Lagna and 6-year Vimshottari Dasa–Bhukti periods from your birth details for educational planning.',
            'உங்கள் பிறப்பு விவரங்களின் அடிப்படையில் ராசி, நட்சத்திரம், லக்னம் மற்றும் அடுத்த 6 ஆண்டு தசை–புத்தி காலங்களைக் கணிக்கிறது.',
          )}
        </p>
      </div>

      {/* Birth Details Form */}
      <form
        onSubmit={handleCalculate}
        className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm"
      >
        <h3 className="font-display text-base font-extrabold text-brand-900">
          {tr('Student birth details', 'மாணவர் பிறப்பு விவரங்கள்')}
        </h3>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {tr('Name', 'பெயர்')}
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Student name"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {tr('Date of birth *', 'பிறந்த தேதி *')}
            </label>
            <input
              type="date"
              required
              value={form.dob}
              onChange={(e) => setForm((p) => ({ ...p, dob: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {tr('Time of birth *', 'பிறந்த நேரம் *')}
            </label>
            <input
              type="time"
              required
              value={form.tob}
              onChange={(e) => setForm((p) => ({ ...p, tob: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {tr('Birth place', 'பிறந்த ஊர்')}
            </label>
            <select
              value={form.placeIdx}
              onChange={(e) =>
                setForm((p) => ({ ...p, placeIdx: e.target.value }))
              }
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500"
            >
              {JT_PLACES.map(([label], idx) => (
                <option key={label} value={String(idx)}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {tr('Current class / course', 'தற்போதைய வகுப்பு / படிப்பு')}
            </label>
            <select
              value={form.cls}
              onChange={(e) => setForm((p) => ({ ...p, cls: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500"
            >
              {CLASS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {lang === 'ta' ? opt.ta : opt.en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {tr('Interested course', 'விருப்பமான படிப்பு')}
            </label>
            <select
              value={form.course}
              onChange={(e) => setForm((p) => ({ ...p, course: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500"
            >
              <option value="">{tr('Select course…', 'படிப்பைத் தேர்ந்தெடுக்கவும்…')}</option>
              {(() => {
                const baseList =
                  STAGE_COURSE_OPTIONS[student?.educationLevel] || COURSES;
                const optionsList =
                  form.course && !baseList.includes(form.course)
                    ? [form.course, ...baseList]
                    : baseList;
                return optionsList.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ));
              })()}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {tr('Marks level (optional)', 'மதிப்பெண் நிலை (விருப்பம்)')}
            </label>
            <select
              value={form.marks}
              onChange={(e) => setForm((p) => ({ ...p, marks: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500"
            >
              {MARKS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {lang === 'ta' ? opt.ta : opt.en}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-xl bg-accent-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-accent-600 cursor-pointer"
            >
              {tr('Calculate Rasi & Nakshatra', 'ராசி & நட்சத்திரம் கணி')}
            </button>
          </div>
        </div>

        {error && (
          <p className="mt-3 text-xs font-semibold text-red-600">{error}</p>
        )}
      </form>

      {/* Computed Chart & 6-Year Dasa Forecast */}
      {result && (
        <>
          <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-extrabold text-brand-900">
                {result.name} · {tr('Jathagam Summary', 'ஜாதக விவரம்')}
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                {result.course && (
                  <span className="rounded-full bg-accent-50 px-3 py-1 text-xs font-bold text-accent-700">
                    {result.course}
                  </span>
                )}
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-800">
                  {tr('Age', 'வயது')} {result.age} · {result.placeName}
                </span>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border-2 border-accent-400 bg-amber-50/40 p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-accent-700">
                  {tr('Rasi (Moon Sign)', 'ராசி (சந்திர ராசி)')}
                </div>
                <div className="mt-1 font-display text-lg font-extrabold text-brand-900">
                  {rasiNames[result.chart.rasi]}
                </div>
                <div className="mt-0.5 text-xs text-slate-600">
                  {tr('Lord', 'அதிபதி')}: {rasiLords[result.chart.rasi]}
                </div>
              </div>

              <div className="rounded-2xl border-2 border-accent-400 bg-amber-50/40 p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-accent-700">
                  {tr('Nakshatra & Pada', 'நட்சத்திரம் & பாதம்')}
                </div>
                <div className="mt-1 font-display text-lg font-extrabold text-brand-900">
                  {nakNames[result.chart.nak]} – {result.chart.pada}
                </div>
                <div className="mt-0.5 text-xs text-slate-600">
                  {tr('Lord', 'அதிபதி')}: {dasaNames[result.chart.nak % 9]}
                </div>
              </div>

              <div className="rounded-2xl border border-brand-100 bg-slate-50/60 p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {tr('Lagna (Ascendant)', 'லக்னம்')}
                </div>
                <div className="mt-1 font-display text-lg font-extrabold text-brand-900">
                  {result.chart.lagna != null
                    ? rasiNames[result.chart.lagna]
                    : '—'}
                </div>
                <div className="mt-0.5 text-xs text-slate-600">
                  {result.chart.lagna != null
                    ? `${tr('Lord', 'அதிபதி')}: ${rasiLords[result.chart.lagna]}`
                    : '—'}
                </div>
              </div>

              <div className="rounded-2xl border border-brand-100 bg-slate-50/60 p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {tr('Current Dasa – Bhukti', 'நடப்பு தசை – புத்தி')}
                </div>
                <div className="mt-1 font-display text-lg font-extrabold text-brand-900">
                  {currentDasa && currentBhukti
                    ? `${dasaNames[currentDasa.lord]} – ${dasaNames[currentBhukti.lord]}`
                    : '—'}
                </div>
                <div className="mt-0.5 text-xs text-slate-600">
                  {tr('Moon', 'சந்திரன்')}: {formatDeg(result.chart.moonSid)} ·{' '}
                  {tr('Sun', 'சூரியன்')}: {rasiNames[result.chart.sunRasi]}
                </div>
              </div>
            </div>
          </div>

          {/* 6-Year Educational Guidance & Dasa Table */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm lg:col-span-5">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand-700">
                <Sparkles className="h-3.5 w-3.5 text-accent-500" />
                <span>{tr('Educational & Career Insight', 'கல்வி & தொழில் வழிகாட்டுதல்')}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                {lang === 'ta'
                  ? `${rasiNames[result.chart.rasi]} ராசி (${rasiLords[result.chart.rasi]} அதிபதி) மற்றும் ${nakNames[result.chart.nak]} நட்சத்திரம் ${result.chart.pada}-ஆம் பாதம் கொண்டுள்ள ${result.name}, தற்போது ${currentDasa ? dasaNames[currentDasa.lord] : ''} தசையில் உள்ளார்.`
                  : `With Moon in ${rasiNames[result.chart.rasi]} (ruled by ${rasiLords[result.chart.rasi]}) and ${nakNames[result.chart.nak]} (Pada ${result.chart.pada}), ${result.name} is currently running ${currentDasa ? dasaNames[currentDasa.lord] : ''} Dasa.`}
              </p>
              {(() => {
                const forecast = buildSubjectForecast(
                  result.likes,
                  result.cls,
                  result.marks,
                  result.course,
                  student?.group || '',
                  result.chart,
                  currentDasa?.lord,
                  lang,
                );
                return (
                  <div className="mt-3 space-y-2.5">
                    <div className="rounded-xl border border-brand-100 bg-brand-50/60 p-3 text-xs font-semibold leading-relaxed text-brand-900">
                      {forecast.shortTerm}
                    </div>
                    <div className="rounded-xl border border-accent-200 bg-accent-50/60 p-3 text-xs font-semibold leading-relaxed text-brand-900">
                      {forecast.longTerm}
                    </div>
                  </div>
                );
              })()}
              <p className="mt-4 rounded-xl bg-amber-50/70 p-3 text-[11px] leading-relaxed text-amber-900">
                {tr(
                  'Note: This is traditional Vedic astrology guidance (Lahiri Ayanamsa, Vimshottari Dasa). Final course decisions should combine student interest, marks, and Vetri360 counsellor advice.',
                  'குறிப்பு: இது பாரம்பரிய வேத ஜோதிட அடிப்படையிலான வழிகாட்டல் மட்டுமே. இறுதி படிப்புத் தேர்வு மாணவரின் ஆர்வம், மதிப்பெண்கள் மற்றும் Vetri360 ஆலோசகரின் பரிந்துரையைக் கொண்டே எடுக்கப்பட வேண்டும்.',
                )}
              </p>
            </div>

            <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm lg:col-span-7">
              <h3 className="font-display text-base font-extrabold text-brand-900">
                {tr('Next 6 years Dasa – Bhukti periods', 'அடுத்த 6 ஆண்டுகளுக்கான தசை – புத்தி காலங்கள்')}
              </h3>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-3 font-bold">{tr('Dasa', 'தசை')}</th>
                      <th className="py-2 pr-3 font-bold">{tr('Bhukti', 'புத்தி')}</th>
                      <th className="py-2 pr-3 font-bold">{tr('Start', 'தொடக்கம்')}</th>
                      <th className="py-2 pr-3 font-bold">{tr('End', 'முடிவு')}</th>
                      <th className="py-2 text-right font-bold">{tr('Age', 'வயது')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {bhuktiRows.map((r, i) => {
                      const isCurrent = r.start <= now && r.end > now;
                      const rowAge = Math.floor(
                        (r.start.getTime() - result.chart.birth.getTime()) /
                        JT_YMS,
                      );
                      return (
                        <tr
                          key={`${r.dasa}-${r.bhukti}-${i}`}
                          className={isCurrent ? 'bg-brand-50/70 font-semibold' : ''}
                        >
                          <td className="py-2.5 pr-3 text-slate-900">
                            {dasaNames[r.dasa]}
                          </td>
                          <td className="py-2.5 pr-3 text-slate-800">
                            {dasaNames[r.bhukti]}
                            {isCurrent && (
                              <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                {tr('Current', 'நடப்பு')}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 pr-3 text-slate-600">
                            {formatDate(r.start)}
                          </td>
                          <td className="py-2.5 pr-3 text-slate-600">
                            {formatDate(r.end)}
                          </td>
                          <td className="py-2.5 text-right text-slate-700">
                            {Math.max(0, rowAge)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
