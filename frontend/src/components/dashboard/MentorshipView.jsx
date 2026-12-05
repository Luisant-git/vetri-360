import { useState } from 'react';
import { Users, CheckCircle2, Trash2 } from 'lucide-react';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import {
  getStudentApprovalStatus,
  recordStudentActivity,
  removeStudentActivity,
} from '../../utils/studentActivityLog';

const LEVELS = ['10th', '11th', '12th', 'Diploma', 'UG', 'PG'];

const PLANS = {
  '10th': [
    ['Week 1', 'Result & reality check', ['Marks analysis', 'Strengths and weak subjects', 'Interest + aptitude test']],
    ['Week 2', 'Choose your path', ['11th groups: Bio-Maths, CS, Pure Science, Commerce, Arts, Vocational', 'Polytechnic Diploma (3 yrs)', 'ITI trades']],
    ['Week 3', 'Career map', ['Which group opens which careers', 'Govt school 7.5% advantage', 'Parent Q&A in Tamil']],
    ['Week 4', 'Final plan', ['School / polytechnic shortlist', 'Admission dates', '11th study plan']],
  ],
  '11th': [
    ['Session 1', 'Know your target', ['Pick target exams: NEET / JEE / CUET / CLAT / NATA', 'Board + entrance balance']],
    ['Session 2', 'Study system', ['Weekly timetable', 'Mock-test plan']],
    ['Session 3', 'Skill start', ['One free skill module', 'Holiday workshop']],
    ['Session 4', 'Parent review', ['Progress report', 'Budget for 12th & college']],
  ],
  '12th': [
    ['Week 1', 'Course match', ['Eligible courses for your group', 'Interest + aptitude report', 'Govt vs private']],
    ['Week 2', 'Money plan', ['Scholarships for your community', 'First-graduate concession', 'Education loan basics']],
    ['Week 3', 'Counselling prep', ['Cut-off & mock counselling', 'Choice-filling order', 'Certificates: community, income, nativity']],
    ['Week 4', 'Apply & track', ['Applications through Vetri360', 'Deadline reminders on WhatsApp', 'Hostel & travel plan']],
  ],
  Diploma: [
    ['Option 1', 'Lateral entry', ['BE/BTech 2nd year via lateral entry counselling', 'Cut-off & college match']],
    ['Option 2', 'Jobs', ['Apprenticeship (NATS)', 'Core company & PSU openings', 'Resume + interview prep']],
    ['Option 3', 'Upskill', ['AutoCAD, embedded, PLC, full stack', 'Certificate courses on Vetri360']],
    ['Option 4', 'Business', ['Service / repair start-up ideas', 'List services on Entrepreneur Hub']],
  ],
  UG: [
    ['Year 1–2', 'Build skills', ['Pick 1 skill course', 'Internship in holidays', 'Hackathons & symposiums']],
    ['Year 3', 'Choose direction', ['PG (CUET-PG, TANCET), MBA (CAT/TANCET), GATE', 'Govt exams: TNPSC, SSC, banking', 'Study abroad basics']],
    ['Final year', 'Get placed', ['Placement training & TCS Ninja prep', 'Mock interviews', 'Job feed + referrals']],
    ['Alternative', 'Start-up', ['Entrepreneur Hub', 'Govt start-up schemes overview']],
  ],
  PG: [
    ['Path 1', 'Research', ['PhD admissions, NET/SET, fellowships', 'Research proposal writing']],
    ['Path 2', 'Corporate', ['Domain certifications', 'Portfolio + LinkedIn', 'Placement support']],
    ['Path 3', 'Teaching', ['Assistant professor eligibility (NET/SET)', 'TRB exams']],
    ['Path 4', 'Business / consulting', ['Become a Vetri360 mentor-agent', 'Entrepreneur Hub listing']],
  ],
};

const PROCESS_STEPS = [
  ['Register', 'Marks, interests, budget'],
  ['Test', '30-min aptitude + interest'],
  ['Group class', 'Batch of 30, Tamil + English'],
  ['1-to-1 call', 'Parent joins, plan PDF'],
  ['1-year follow-up', 'WhatsApp reminders'],
];

function loadRegistrations() {
  try {
    const raw = localStorage.getItem('vetri360_mentorship');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function MentorshipView({ student }) {
  const { tr } = useLang();
  const { showToast } = useToast();
  const [level, setLevel] = useState(student?.group === 'ten' ? '10th' : '12th');
  const [name, setName] = useState(student?.name || '');
  const [mode, setMode] = useState('Online');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [registrations, setRegistrations] = useState(() => loadRegistrations());

  const currentPlan = PLANS[level] || PLANS['12th'];

  const handleRegister = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const next = [
      {
        id: `${Date.now()}`,
        name: name.trim(),
        level,
        mode,
        date,
        status: 'Registered',
      },
      ...registrations,
    ];
    setRegistrations(next);
    try {
      localStorage.setItem('vetri360_mentorship', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    recordStudentActivity({
      type: 'mentorship',
      title: `${level} batch · ${mode}`,
      meta: date,
    });
    showToast(`Registered for ${level} mentorship batch`);
  };

  const handleRemove = (id) => {
    const target = registrations.find((r) => r.id === id);
    const next = registrations.filter((r) => r.id !== id);
    setRegistrations(next);
    try {
      localStorage.setItem('vetri360_mentorship', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    if (target) {
      removeStudentActivity('mentorship', `${target.level} batch · ${target.mode}`);
    }
    showToast('Mentorship registration removed', 'info');
  };

  return (
    <div className="space-y-6">
      {/* Page Header + Level Tabs */}
      <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-accent-600">
          <Users className="h-3.5 w-3.5" />
          <span>{tr('Free for registered students', 'பதிவு செய்த மாணவர்களுக்கு இலவசம்')}</span>
        </div>
        <h2 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
          {tr('Career mentorship program', 'தொழில் வழிகாட்டுதல் திட்டம்')}
        </h2>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          {tr(
            'After every annual exam a Vetri360 mentor walks you through the next step.',
            'ஒவ்வொரு ஆண்டுத் தேர்வுக்குப் பிறகும் Vetri360 வழிகாட்டி அடுத்த படியை உங்களுக்கு விளக்குவார்.',
          )}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                level === lvl
                  ? 'bg-brand-900 text-white shadow-xs'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-brand-50'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* 4-Part Level Plan */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {currentPlan.map(([tag, title, bullets]) => (
          <div
            key={tag}
            className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
          >
            <span className="inline-block rounded-full bg-accent-50 px-2.5 py-0.5 text-[11px] font-bold text-accent-700">
              {tag}
            </span>
            <h3 className="mt-2.5 font-display text-base font-extrabold text-brand-900">
              {title}
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-600">
              {bullets.map((b) => (
                <li key={b} className="flex items-start gap-1.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* 5-Step Process */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {PROCESS_STEPS.map(([stepTitle, stepDesc], idx) => (
          <div
            key={stepTitle}
            className="rounded-2xl border border-brand-100 bg-brand-50/50 p-4"
          >
            <div className="text-[11px] font-extrabold text-accent-600">
              Step {idx + 1}
            </div>
            <div className="mt-0.5 font-display text-sm font-bold text-brand-900">
              {stepTitle}
            </div>
            <div className="mt-0.5 text-xs text-slate-600">{stepDesc}</div>
          </div>
        ))}
      </div>

      {/* Batch Registration + My Mentorship */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleRegister}
          className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm lg:col-span-6"
        >
          <h3 className="font-display text-base font-extrabold text-brand-900">
            {tr(`Join the next ${level} batch`, `அடுத்த ${level} பிரிவில் இணையுங்கள்`)}
          </h3>
          <div className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {tr('Student Name *', 'மாணவர் பெயர் *')}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Student name"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {tr('Mode', 'முறை')}
                </label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
                >
                  <option>Online</option>
                  <option>Offline · Perambalur</option>
                  <option>Offline · Trichy</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {tr('Preferred date', 'விரும்பும் தேதி')}
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-accent-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-accent-600 cursor-pointer"
            >
              {tr('Register for batch', 'பயிற்சிக்கு பதிவு செய்')}
            </button>
          </div>
        </form>

        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm lg:col-span-6">
          <h3 className="font-display text-base font-extrabold text-brand-900">
            {tr('My mentorship', 'என் வழிகாட்டுதல்')} ({registrations.length})
          </h3>
          {registrations.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              {tr('Not registered yet.', 'இன்னும் பதிவு செய்யவில்லை.')}
            </p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100">
              {registrations.map((reg) => (
                <div
                  key={reg.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      {reg.level} batch · {reg.mode}
                    </div>
                    <div className="text-xs text-slate-500">
                      {reg.name} · {reg.date}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {(() => {
                      const st = getStudentApprovalStatus(
                        'mentorship',
                        `${reg.level} batch · ${reg.mode}`,
                      );
                      const cls =
                        st === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : st === 'Rejected'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-700';
                      return (
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${cls}`}>
                          <CheckCircle2 className="h-3 w-3" /> {st}
                        </span>
                      );
                    })()}
                    <button
                      type="button"
                      onClick={() => handleRemove(reg.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      aria-label="Remove registration"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
