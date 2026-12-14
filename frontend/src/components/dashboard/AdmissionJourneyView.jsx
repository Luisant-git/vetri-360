import { useState } from 'react';
import {
  Target,
  BookmarkCheck,
  FileCheck2,
  CalendarClock,
  Scale,
  IndianRupee,
  Plus,
  Trash2,
  CheckCircle2,
  Compass,
} from 'lucide-react';
import {
  COMPARE_COLLEGES,
  DOCUMENT_LISTS,
  SAMPLE_MEDICAL_COLLEGES,
  SAMPLE_TNEA_COLLEGES,
} from '../../data/journeyData';
import { loadCatalog } from '../../utils/adminCatalog';
import { COMMUNITIES, GROUP_LABELS } from '../../data/forYouData';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import {
  recordStudentActivity,
  removeStudentActivity,
} from '../../utils/studentActivityLog';
import CollegeFeesView from './CollegeFeesView';

const JOURNEY_TABS = [
  { id: 'predict', label: 'College predictor', ta: 'கல்லூரி கணிப்பான்', icon: Target },
  { id: 'apptrack', label: 'Shortlisted colleges', ta: 'தேர்ந்தெடுத்த கல்லூரிகள்', icon: BookmarkCheck },
  { id: 'docs', label: 'Required documents', ta: 'தேவையான ஆவணங்கள்', icon: FileCheck2 },
  { id: 'cdates', label: 'Counselling calendar', ta: 'கலந்தாய்வு அட்டவணை', icon: CalendarClock },
  { id: 'compare', label: 'Compare colleges', ta: 'கல்லூரி ஒப்பீடு', icon: Scale },
  { id: 'fees', label: 'College fees', ta: 'கல்லூரி கட்டணம்', icon: IndianRupee },
];

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveLS(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage errors
  }
}

function renderAgencyWithLinks(text) {
  const str = String(text || '');
  const urlRegex = /(https?:\/\/[^\s)]+|[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:gov\.in|ac\.in|co\.in|org|net|in|com|edu)(?:\/[^\s)]*)?)/gi;
  const parts = str.split(urlRegex);
  if (parts.length === 1) return str;
  return parts.map((part, idx) => {
    if (!part) return null;
    const isMatch = /^(https?:\/\/[^\s)]+|[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:gov\.in|ac\.in|co\.in|org|net|in|com|edu)(?:\/[^\s)]*)?)$/i.test(part);
    if (!isMatch) return <span key={idx}>{part}</span>;
    const href = /^https?:\/\//i.test(part) ? part : `https://${part}`;
    return (
      <a
        key={idx}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-accent-600"
      >
        {part}
      </a>
    );
  });
}

export default function AdmissionJourneyView({ student, onAskCounsellor }) {
  const { tr } = useLang();
  const { showToast } = useToast();
  const [tab, setTab] = useState('predict');

  const studentGroup = student?.group || '';
  const isPre12th =
    student?.educationLevel === '10th' ||
    student?.educationLevel === '11th' ||
    studentGroup === 'ten';
  const [showCollegePreview, setShowCollegePreview] = useState(false);
  const canEngineering = !studentGroup || ['bm', 'cs'].includes(studentGroup);
  const canMedical = !studentGroup || ['bm', 'ps'].includes(studentGroup);

  // Predictor state
  const [predMode, setPredMode] = useState(() =>
    !canEngineering && canMedical ? 'med' : 'tnea',
  );
  const [maths, setMaths] = useState('');
  const [physics, setPhysics] = useState('');
  const [chemistry, setChemistry] = useState('');
  const [cutoffScore, setCutoffScore] = useState('184.5');
  const [neetScore, setNeetScore] = useState('590');
  const [community, setCommunity] = useState(student?.community || 'BC');
  const [district, setDistrict] = useState('All');

  // Shortlisted colleges state
  const [apps, setApps] = useState(() => loadLS('vetri360_apps', []));
  const [appForm, setAppForm] = useState({
    college: '',
    course: student?.course || '',
    note: '',
  });

  // Documents state
  const [docType, setDocType] = useState('Engineering (TNEA)');
  const [docStatus, setDocStatus] = useState(() =>
    loadLS('vetri360_docs', {}),
  );

  // Calendar reminders state
  const [reminders, setReminders] = useState(() =>
    loadLS('vetri360_reminders', []),
  );
  const [remTitle, setRemTitle] = useState('');
  const [remDate, setRemDate] = useState('');

  // Compare state (filtered by student's 12th group + stream)
  const eligibleCompareColleges = COMPARE_COLLEGES.filter(
    (c) => !studentGroup || c.groups.includes(studentGroup),
  );
  const availableStreams = [
    'All',
    ...new Set(eligibleCompareColleges.map((c) => c.stream)),
  ];
  const defaultStream = (() => {
    const course = (student?.course || '').toLowerCase();
    if ((course.includes('med') || course.includes('mbbs') || course.includes('nurs')) && availableStreams.includes('Medical')) {
      return 'Medical';
    }
    if ((course.includes('b.e') || course.includes('b.tech') || course.includes('eng')) && availableStreams.includes('Engineering')) {
      return 'Engineering';
    }
    if ((course.includes('arts') || course.includes('b.com') || course.includes('bca') || course.includes('bba')) && availableStreams.includes('Arts & Science')) {
      return 'Arts & Science';
    }
    return 'All';
  })();

  const [compareStream, setCompareStream] = useState(defaultStream);
  const filteredCompareColleges =
    compareStream === 'All'
      ? eligibleCompareColleges
      : eligibleCompareColleges.filter((c) => c.stream === compareStream);
  const [cmpIds, setCmpIds] = useState([0, 1, 2]);

  const computedTneaCutoff =
    maths !== '' && physics !== '' && chemistry !== ''
      ? Number(maths) + Number(physics) / 2 + Number(chemistry) / 2
      : Number(cutoffScore || 0);

  const addApplication = (college, course, note = '') => {
    if (apps.some((a) => a.college.toLowerCase() === college.toLowerCase())) {
      return;
    }
    const next = [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        college,
        course: course || 'B.E / B.Tech',
        note,
      },
      ...apps,
    ];
    setApps(next);
    saveLS('vetri360_apps', next);
    recordStudentActivity({
      type: 'shortlist',
      title: college,
      meta: [course || 'B.E / B.Tech', note].filter(Boolean).join(' · '),
    });
    showToast(`Shortlisted ${college}`);
  };

  const removeApp = (id) => {
    const target = apps.find((a) => a.id === id);
    const next = apps.filter((a) => a.id !== id);
    setApps(next);
    saveLS('vetri360_apps', next);
    if (target?.college) {
      removeStudentActivity('shortlist', target.college);
    }
    showToast('Removed from shortlist', 'info');
  };

  const setDocItemStatus = (docName, st) => {
    const next = { ...docStatus, [docName]: st };
    setDocStatus(next);
    saveLS('vetri360_docs', next);
    showToast(`${docName}: ${st}`);
  };

  const addReminder = (title, date) => {
    if (!title.trim()) return;
    const next = [
      { id: `${Date.now()}`, title: title.trim(), date: date || '2026-06-15' },
      ...reminders,
    ];
    setReminders(next);
    saveLS('vetri360_reminders', next);
    showToast(`Alert added: ${title.trim()}`);
  };

  const removeReminder = (id) => {
    const next = reminders.filter((r) => r.id !== id);
    setReminders(next);
    saveLS('vetri360_reminders', next);
    showToast('Alert removed', 'info');
  };

  // Compute prediction results
  const getChance = (userScore, required, diffSafe, diffTarget) => {
    const diff = userScore - required;
    if (diff >= diffSafe) return { label: 'Safe', cls: 'bg-emerald-50 text-emerald-700' };
    if (diff >= diffTarget) return { label: 'Target', cls: 'bg-amber-50 text-amber-700' };
    return { label: 'Dream', cls: 'bg-brand-50 text-brand-700' };
  };

  const tneaMatches = SAMPLE_TNEA_COLLEGES.filter(
    (c) => district === 'All' || c.district === district,
  ).map((c) => {
    const req = c.cutoffs[community] ?? c.cutoffs.BC;
    return { ...c, required: req, chance: getChance(computedTneaCutoff, req, 2, -5) };
  });

  const medMatches = SAMPLE_MEDICAL_COLLEGES.filter(
    (c) => district === 'All' || c.district === district,
  ).map((c) => {
    const req = c.cutoffs[community] ?? c.cutoffs.BC;
    return { ...c, required: req, chance: getChance(Number(neetScore || 0), req, 15, -25) };
  });

  const counsellingWindows = loadCatalog('counselling_dates');
  const currentDocs = DOCUMENT_LISTS[docType] || [];
  const docsReadyCount = currentDocs.filter(
    (d) => docStatus[d.name] === 'have' || docStatus[d.name] === 'up',
  ).length;
  const docsPct = currentDocs.length
    ? Math.round((docsReadyCount / currentDocs.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Page Header + Sub-Tab Navigation */}
      <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
        <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
          <Compass className="h-3.5 w-3.5" />
          <span>{tr('Admission Workspace', 'சேர்க்கை வழிகாட்டி')}</span>
        </div>
        <h2 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
          {tr('My admission journey', 'என் சேர்க்கை பயணம்')}
        </h2>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          {isPre12th
            ? tr(
                'Explore 11th school & Diploma streams, shortlist schools or polytechnics, check required documents, and track admission dates.',
                '11-ஆம் வகுப்பு பள்ளி & டிப்ளமோ பிரிவுகள், தேவையான ஆவணங்கள் மற்றும் சேர்க்கை தேதிகள் அனைத்தும் ஒரே இடத்தில்.',
              )
            : tr(
                'Predict colleges, track applications, check required documents, set counselling alerts, and compare colleges side by side.',
                'கல்லூரி கணிப்பு, விண்ணப்ப நிலை, தேவையான ஆவணங்கள், கலந்தாய்வு தேதிகள் மற்றும் கல்லூரி ஒப்பீடு அனைத்தும் ஒரே இடத்தில்.',
              )}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {JOURNEY_TABS.filter(
            (t) => !isPre12th || !['compare', 'fees'].includes(t.id),
          ).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            const tabLabel = isPre12th
              ? t.id === 'predict'
                ? tr('School & Diploma guide', 'பள்ளி & டிப்ளமோ வழிகாட்டி')
                : t.id === 'apptrack'
                  ? tr('Shortlisted schools', 'தேர்ந்தெடுத்த பள்ளிகள்')
                  : t.id === 'cdates'
                    ? tr('Admission calendar', 'சேர்க்கை அட்டவணை')
                    : tr(t.label, t.ta)
              : tr(t.label, t.ta);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-brand-900 text-white shadow-sm'
                    : 'border border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-brand-50 hover:text-brand-900'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-accent-400' : 'text-brand-600'}`} />
                <span>{tabLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: COLLEGE PREDICTOR (or 10th/11th Pathway Guide) */}
      {tab === 'predict' && isPre12th && !showCollegePreview && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-extrabold text-brand-900">
                  {student?.educationLevel === '11th'
                    ? tr('11th → 12th Board & Target Stream Roadmap', '11th → 12th & இலக்கு வழிகாட்டி')
                    : tr('10th → 11th / Diploma Admission Guide', '10th → 11th / டிப்ளமோ சேர்க்கை வழிகாட்டி')}
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  {student?.educationLevel === '11th'
                    ? tr(
                        'Since you completed 11th, focus on your 12th board subjects & entrance prep before TNEA / NEET college counselling.',
                        '11-ஆம் வகுப்பு முடித்ததால் முதலில் 12-ஆம் வகுப்பு தேர்வுகளில் கவனம் செலுத்துங்கள்.',
                      )
                    : tr(
                        'Since you completed 10th, TNEA / NEET college cutoffs apply after 12th. Here are the top 11th & Diploma pathways right now.',
                        '10-ஆம் வகுப்பு முடித்ததால் இப்போது 11-ஆம் வகுப்பு பிரிவு அல்லது டிப்ளமோ படிப்பைத் தேர்ந்தெடுக்கலாம்.',
                      )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCollegePreview(true)}
                className="rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2 text-xs font-bold text-brand-800 transition hover:bg-brand-100 cursor-pointer"
              >
                {tr('Preview 12th college predictor', '12th கல்லூரி கணிப்பானைப் பார்')}
              </button>
            </div>

            {student?.course && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-xs font-semibold text-emerald-900">
                Your selected interested course:{' '}
                <span className="font-extrabold">{student.course}</span>
              </div>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  title: '11th — Bio-Maths (PCMB)',
                  badge: 'Medical + Engineering',
                  note: 'Keeps both MBBS/NEET and B.E/TNEA paths open after 12th.',
                },
                {
                  title: '11th — Computer Science + Maths',
                  badge: 'Engineering & IT',
                  note: 'Best for B.E CSE/IT, AI, BCA, B.Sc CS, and TNEA.',
                },
                {
                  title: '11th — Commerce with Maths / CA',
                  badge: 'Business & Finance',
                  note: 'Leads to B.Com, BBA, CA, CMA, CS, and Banking.',
                },
                {
                  title: '11th — Arts & Humanities',
                  badge: 'Law & Govt Exams',
                  note: 'Leads to BA LLB, UPSC/TNPSC, Journalism, and Teaching.',
                },
                {
                  title: '3-Year Polytechnic Diploma',
                  badge: 'Direct Skill + Lateral UG',
                  note: 'Join Mechanical, ECE, EEE, or CSE Diploma directly after 10th.',
                },
              ].map((path) => (
                <div
                  key={path.title}
                  className="rounded-2xl border border-brand-100 bg-slate-50/60 p-4"
                >
                  <span className="inline-block rounded-full bg-brand-100 px-2.5 py-0.5 text-[10px] font-bold text-brand-800">
                    {path.badge}
                  </span>
                  <h4 className="mt-2 font-display text-sm font-extrabold text-brand-900">
                    {path.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {path.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'predict' && (!isPre12th || showCollegePreview) && (
        <div className="space-y-5">
          {isPre12th && showCollegePreview && (
            <div className="flex items-center justify-between rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-xs">
              <span className="font-semibold text-brand-900">
                Previewing 12th College Predictor (for future planning after 12th).
              </span>
              <button
                type="button"
                onClick={() => setShowCollegePreview(false)}
                className="font-bold text-accent-600 hover:underline cursor-pointer"
              >
                Back to 10th / 11th guide
              </button>
            </div>
          )}
          <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-lg font-extrabold text-brand-900">
                {tr('College predictor', 'கல்லூரி கணிப்பான்')}
              </h3>
              <div className="flex gap-2">
                {[
                  ...(canEngineering
                    ? [{ id: 'tnea', label: tr('Engineering (TNEA)', 'பொறியியல் (TNEA)') }]
                    : []),
                  ...(canMedical
                    ? [{ id: 'med', label: tr('Medical (NEET)', 'மருத்துவம் (NEET)') }]
                    : []),
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPredMode(m.id)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                      predMode === m.id
                        ? 'bg-accent-500 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {predMode === 'tnea' ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Maths /100
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={maths}
                      onChange={(e) => setMaths(e.target.value)}
                      placeholder="e.g. 92"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Physics /100
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={physics}
                      onChange={(e) => setPhysics(e.target.value)}
                      placeholder="e.g. 88"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Chemistry /100
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={chemistry}
                      onChange={(e) => setChemistry(e.target.value)}
                      placeholder="e.g. 90"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      {tr('or Cut-off /200', 'அல்லது கட்-ஆஃப் /200')}
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="200"
                      step="0.5"
                      value={maths !== '' && physics !== '' && chemistry !== '' ? computedTneaCutoff : cutoffScore}
                      onChange={(e) => {
                        setMaths('');
                        setPhysics('');
                        setChemistry('');
                        setCutoffScore(e.target.value);
                      }}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-brand-900 outline-none focus:border-brand-500"
                    />
                  </div>
                </>
              ) : (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    NEET Score /720
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="720"
                    value={neetScore}
                    onChange={(e) => setNeetScore(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-brand-900 outline-none focus:border-brand-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {tr('Community', 'சமூகப் பிரிவு')}
                </label>
                <select
                  value={community}
                  onChange={(e) => setCommunity(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
                >
                  {COMMUNITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {tr('District', 'மாவட்டம்')}
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
                >
                  <option value="All">All districts</option>
                  {['Chennai', 'Coimbatore', 'Tiruchirappalli', 'Madurai', 'Vellore', 'Perambalur'].map(
                    (d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(predMode === 'tnea' ? tneaMatches : medMatches)
              .slice(0, 5)
              .map((col) => (
              <div
                key={col.name}
                className="flex flex-col justify-between rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${col.chance.cls}`}>
                      {col.chance.label}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {community} ~ {col.required}
                    </span>
                  </div>
                  <h4 className="mt-2.5 font-display text-sm font-extrabold text-brand-900">
                    {col.name}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500">
                    {col.branch || col.course} · {col.district} · {col.type}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs font-bold text-slate-700">{col.fee}</span>
                  {apps.some((a) => a.college.toLowerCase() === col.name.toLowerCase()) ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" /> {tr('Shortlisted', 'சேர்க்கப்பட்டது')}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        addApplication(
                          col.name,
                          col.branch || col.course,
                          `${col.district} · ${col.fee}`,
                        );
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-800 transition hover:bg-brand-100 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" /> {tr('Shortlist', 'சேர்க்க')}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: SHORTLISTED COLLEGES */}
      {tab === 'apptrack' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!appForm.college.trim()) return;
              addApplication(appForm.college.trim(), appForm.course.trim(), appForm.note.trim());
              setAppForm((p) => ({ ...p, college: '', note: '' }));
            }}
            className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm"
          >
            <h3 className="font-display text-base font-extrabold text-brand-900">
              {isPre12th
                ? tr('Add school / Diploma college to shortlist', 'பள்ளி / டிப்ளமோ கல்லூரியைச் சேர்க்கவும்')
                : tr('Add to shortlist', 'கல்லூரியைச் சேர்க்கவும்')}
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                required
                value={appForm.college}
                onChange={(e) => setAppForm((p) => ({ ...p, college: e.target.value }))}
                placeholder={
                  isPre12th
                    ? tr('School / Polytechnic name *', 'பள்ளி / பாலிடெக்னிக் பெயர் *')
                    : tr('College name *', 'கல்லூரி பெயர் *')
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
              <input
                type="text"
                required
                value={appForm.course}
                onChange={(e) => setAppForm((p) => ({ ...p, course: e.target.value }))}
                placeholder={
                  isPre12th
                    ? tr('Stream (e.g. 11th Bio-Maths) *', 'பிரிவு (எ.கா. 11th Bio-Maths) *')
                    : tr('Course (e.g. B.E CSE) *', 'படிப்பு *')
                }
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
              <input
                type="text"
                value={appForm.note}
                onChange={(e) => setAppForm((p) => ({ ...p, note: e.target.value }))}
                placeholder={tr('Note (optional)', 'குறிப்பு (விருப்பம்)')}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
              <button
                type="submit"
                className="rounded-xl bg-accent-500 px-4 py-2 text-xs font-bold text-white transition hover:bg-accent-600 cursor-pointer"
              >
                {tr('Add to shortlist', 'பட்டியலில் சேர்')}
              </button>
            </div>
          </form>

          {apps.length === 0 ? (
            <div className="rounded-2xl border border-brand-100 bg-white p-6 text-sm text-slate-600 shadow-sm">
              {tr(
                'No shortlisted colleges yet. Add one above or click "+ Shortlist" in the College predictor.',
                'இன்னும் கல்லூரிகள் சேர்க்கப்படவில்லை. மேலே சேர்க்கவும் அல்லது கல்லூரி கணிப்பானில் "+ சேர்க்க" கிளிக் செய்யவும்.',
              )}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {apps.map((app) => (
                <div
                  key={app.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
                >
                  <div>
                    <h4 className="font-display text-base font-extrabold text-brand-900">
                      {app.college}
                    </h4>
                    <p className="mt-0.5 text-xs font-medium text-brand-700">
                      {app.course}
                    </p>
                    {app.note && (
                      <p className="mt-1 text-xs text-slate-500">{app.note}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeApp(app.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    aria-label="Remove college"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: REQUIRED DOCUMENTS CHECKLIST */}
      {tab === 'docs' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {Object.keys(DOCUMENT_LISTS).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDocType(key)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                      docType === key
                        ? 'bg-brand-900 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-brand-50'
                    }`}
                  >
                    {key}
                  </button>
                ))}
              </div>
              <div className="text-right">
                <span className="font-display text-2xl font-extrabold text-brand-900">
                  {docsPct}%
                </span>
                <span className="ml-2 text-xs text-slate-500">
                  ({docsReadyCount} of {currentDocs.length} {tr('ready', 'தயார்')})
                </span>
              </div>
            </div>

            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-accent-500 transition-all"
                style={{ width: `${docsPct}%` }}
              />
            </div>

            <div className="mt-5 divide-y divide-slate-100">
              {currentDocs.map((doc) => {
                const isReady = docStatus[doc.name] === 'have' || docStatus[doc.name] === 'up';
                return (
                  <label
                    key={doc.name}
                    className="flex cursor-pointer items-center justify-between gap-3 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={isReady}
                        onChange={(e) =>
                          setDocItemStatus(doc.name, e.target.checked ? 'have' : 'need')
                        }
                        className="h-4 w-4 rounded border-slate-300 text-accent-500 focus:ring-accent-500"
                      />
                      <div>
                        <div className={`text-sm font-bold ${isReady ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                          {doc.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {tr('Get from', 'பெறுமிடம்')}: {doc.source}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        isReady
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {isReady ? tr('Ready', 'தயார்') : tr('Need to get', 'பெற வேண்டும்')}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: COUNSELLING CALENDAR */}
      {tab === 'cdates' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addReminder(remTitle, remDate);
                setRemTitle('');
                setRemDate('');
              }}
              className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm"
            >
              <h3 className="font-display text-base font-extrabold text-brand-900">
                {tr('Set a reminder', 'நினைவூட்டல் சேர்')}
              </h3>
              <div className="mt-3 space-y-3">
                <input
                  type="text"
                  required
                  value={remTitle}
                  onChange={(e) => setRemTitle(e.target.value)}
                  placeholder="e.g. TNEA choice filling"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                />
                <div className="flex gap-2">
                  <input
                    type="date"
                    required
                    value={remDate}
                    onChange={(e) => setRemDate(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-accent-500 px-4 py-2 text-xs font-bold text-white hover:bg-accent-600 cursor-pointer"
                  >
                    Save reminder
                  </button>
                </div>
              </div>
            </form>

            <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
              <h3 className="font-display text-base font-extrabold text-brand-900">
                {tr('My reminders', 'என் நினைவூட்டல்கள்')} ({reminders.length})
              </h3>
              {reminders.length === 0 ? (
                <p className="mt-2 text-xs text-slate-500">No reminders yet.</p>
              ) : (
                <div className="mt-3 divide-y divide-slate-100">
                  {reminders.map((r) => (
                    <div key={r.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div>
                        <div className="text-sm font-bold text-slate-900">{r.title}</div>
                        <div className="text-xs text-slate-500">{r.date}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeReminder(r.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        aria-label="Delete reminder"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm lg:col-span-6">
            <h3 className="font-display text-base font-extrabold text-brand-900">
              {tr('Usual counselling windows', 'வழக்கமான கலந்தாய்வு காலங்கள்')}
            </h3>
            <div className="mt-3 divide-y divide-slate-100">
              {counsellingWindows.map((w) => (
                <div key={w.event} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{w.event}</div>
                    <div className="text-xs text-slate-500">
                      {renderAgencyWithLinks(w.agency)} · {w.window}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => addReminder(w.event, '2026-06-01')}
                    className="shrink-0 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-[11px] font-bold text-brand-800 hover:bg-brand-100 cursor-pointer"
                  >
                    Remind me
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: COMPARE COLLEGES */}
      {tab === 'compare' && (
        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="text-xs text-slate-600">
              {studentGroup ? (
                <>
                  {tr('Eligible colleges for', 'தகுதியான கல்லூரிகள்:')}{' '}
                  <span className="font-bold text-brand-900">
                    {GROUP_LABELS[studentGroup] || studentGroup}
                  </span>
                </>
              ) : (
                tr('Filter by stream:', 'துறை வாரியாக வடிகட்டு:')
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {availableStreams.map((stream) => (
                <button
                  key={stream}
                  type="button"
                  onClick={() => {
                    setCompareStream(stream);
                    setCmpIds([0, 1, 2]);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    compareStream === stream
                      ? 'bg-brand-900 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-brand-50'
                  }`}
                >
                  {stream === 'All' ? tr('All eligible', 'அனைத்தும்') : stream}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((slot) => {
              const selectedIdx =
                cmpIds[slot] < filteredCompareColleges.length
                  ? cmpIds[slot]
                  : Math.min(slot, Math.max(0, filteredCompareColleges.length - 1));
              return (
                <div key={slot}>
                  <label className="block text-xs font-semibold text-slate-600">
                    College {slot + 1}
                  </label>
                  <select
                    value={selectedIdx}
                    onChange={(e) => {
                      const next = [...cmpIds];
                      next[slot] = Number(e.target.value);
                      setCmpIds(next);
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-brand-900 outline-none focus:border-brand-500"
                  >
                    {filteredCompareColleges.map((c, idx) => (
                      <option key={c.name} value={idx}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="py-2.5 pr-4 font-bold text-slate-500" />
                  {[0, 1, 2].map((slot) => {
                    const idx =
                      cmpIds[slot] < filteredCompareColleges.length
                        ? cmpIds[slot]
                        : Math.min(slot, Math.max(0, filteredCompareColleges.length - 1));
                    return (
                      <th key={slot} className="py-2.5 pr-4 font-display text-sm font-extrabold text-brand-900">
                        {filteredCompareColleges[idx]?.name || '—'}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  ['City', 'city'],
                  ['Stream', 'stream'],
                  ['Type', 'type'],
                  ['Courses', 'courses'],
                  ['Fees / year', 'fees'],
                  ['Entrance', 'entrance'],
                  ['Scholarships', 'scholarships'],
                ].map(([label, key]) => (
                  <tr key={key}>
                    <td className="py-2.5 pr-4 font-bold text-slate-500">{label}</td>
                    {[0, 1, 2].map((slot) => {
                      const idx =
                        cmpIds[slot] < filteredCompareColleges.length
                          ? cmpIds[slot]
                          : Math.min(slot, Math.max(0, filteredCompareColleges.length - 1));
                      return (
                        <td key={slot} className="py-2.5 pr-4 text-slate-800">
                          {filteredCompareColleges[idx]?.[key] || '—'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr>
                  <td className="py-2.5 pr-4 font-bold text-slate-500">
                    {tr('Vetri360 fee discount', 'Vetri360 கட்டணத் தள்ளுபடி')}
                  </td>
                  {[0, 1, 2].map((slot) => {
                    const idx =
                      cmpIds[slot] < filteredCompareColleges.length
                        ? cmpIds[slot]
                        : Math.min(slot, Math.max(0, filteredCompareColleges.length - 1));
                    const discount = filteredCompareColleges[idx]?.discount;
                    return (
                      <td key={slot} className="py-2.5 pr-4">
                        {discount ? (
                          <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            {discount}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
      {/* TAB 6: COLLEGE FEES */}
      {tab === 'fees' && (
        <CollegeFeesView
          student={student}
          apps={apps}
          onShortlist={addApplication}
          onAskCounsellor={onAskCounsellor}
        />
      )}
    </div>
  );
}
