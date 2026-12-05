import { useMemo, useState } from 'react';
import { Award, FileText, ExternalLink, Search, X } from 'lucide-react';
import {
  COMMUNITIES,
  EXAMS_DATA,
  GENDERS,
  GROUP_LABELS,
  SCHOLARSHIPS_DATA,
} from '../../data/forYouData';
import { useLang } from '../../context/LanguageContext';

export default function FundingView({ student }) {
  const { tr } = useLang();
  const [subTab, setSubTab] = useState('schol');

  // Scholarship Finder filters
  const [community, setCommunity] = useState(student?.community || '');
  const [govSchool, setGovSchool] = useState('any');
  const [gender, setGender] = useState(student?.gender || '');
  const [income, setIncome] = useState('250000');
  const [scholQuery, setScholQuery] = useState('');

  // Entrance Exams filters
  const [examGroup, setExamGroup] = useState(student?.group || 'all');
  const [examCategory, setExamCategory] = useState('All');
  const [examQuery, setExamQuery] = useState('');

  const matchedScholarships = useMemo(() => {
    const incNum = Number(income);
    const q = scholQuery.trim().toLowerCase();
    return SCHOLARSHIPS_DATA.filter((s) => {
      if (community && s.communities && !s.communities.includes(community)) {
        return false;
      }
      if (govSchool === 'no' && s.govSchool) return false;
      if (govSchool === 'yes' && s.govSchool === false) return false;
      if (gender && s.gender && s.gender !== gender) return false;
      if (s.maxIncome != null && incNum > s.maxIncome) return false;
      if (
        q &&
        !`${s.name} ${s.criteria} ${s.amount} ${s.whoCanApply?.course || ''} ${s.whoCanApply?.department || ''}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [community, govSchool, gender, income, scholQuery]);

  const examCategories = [
    'All',
    ...new Set(EXAMS_DATA.map((e) => e.category)),
  ];

  const matchedExams = useMemo(() => {
    const q = examQuery.trim().toLowerCase();
    return EXAMS_DATA.filter((e) => {
      if (examGroup !== 'all' && !e.groups.includes(examGroup)) return false;
      if (examCategory !== 'All' && e.category !== examCategory) return false;
      if (
        q &&
        !`${e.name} ${e.courses} ${e.acceptedBy}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [examGroup, examCategory, examQuery]);

  return (
    <div className="space-y-6">
      {/* Page Header + Sub-tabs */}
      <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
        <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
          <Award className="h-3.5 w-3.5" />
          <span>{tr('Scholarships & Entrance Exams', 'உதவித்தொகை & நுழைவுத் தேர்வுகள்')}</span>
        </div>
        <h2 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
          {tr('Scholarships & entrance exams', 'உதவித்தொகை & நுழைவுத் தேர்வுகள்')}
        </h2>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          {tr(
            'Filter Tamil Nadu & Central scholarships and explore entrance exam eligibility, dates, fees, and official portals.',
            'உங்கள் தகுதிக்கு ஏற்ப உதவித்தொகைகள் மற்றும் நுழைவுத் தேர்வு விவரங்களைத் தேடி விண்ணப்பிக்கவும்.',
          )}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab('schol')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
              subTab === 'schol'
                ? 'bg-brand-900 text-white'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-brand-50'
            }`}
          >
            <Award className="h-3.5 w-3.5 text-accent-400" />
            <span>{tr('Scholarships', 'உதவித்தொகைகள்')}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('exams')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
              subTab === 'exams'
                ? 'bg-brand-900 text-white'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-brand-50'
            }`}
          >
            <FileText className="h-3.5 w-3.5 text-accent-400" />
            <span>{tr('Entrance exams', 'நுழைவுத் தேர்வுகள்')}</span>
          </button>
        </div>
      </div>

      {subTab === 'schol' ? (
        <div className="space-y-5">
          {/* Interactive Scholarship Filters */}
          <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
            <h3 className="font-display text-base font-extrabold text-brand-900">
              {tr('Filter scholarships', 'உதவித்தொகைகளை வடிகட்டவும்')}
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {tr('Search scholarship', 'உதவித்தொகை தேடு')}
                </label>
                <div className="relative mt-1">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={scholQuery}
                    onChange={(e) => setScholQuery(e.target.value)}
                    placeholder="e.g. Pudhumai, Pragati, Post-Matric"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-8 text-sm outline-none focus:border-brand-500"
                  />
                  {scholQuery && (
                    <button
                      type="button"
                      onClick={() => setScholQuery('')}
                      aria-label="Clear scholarship search"
                      className="absolute right-2.5 top-2.5 rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {tr('Community', 'சமூகப் பிரிவு')}
                </label>
                <select
                  value={community}
                  onChange={(e) => setCommunity(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-brand-900 outline-none focus:border-brand-500"
                >
                  <option value="">{tr('Any', 'எதுவும்')}</option>
                  {COMMUNITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {tr('TN Govt school 6th–12th?', 'அரசுப் பள்ளி 6–12ஆம் வகுப்பு?')}
                </label>
                <select
                  value={govSchool}
                  onChange={(e) => setGovSchool(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-brand-900 outline-none focus:border-brand-500"
                >
                  <option value="any">{tr("Doesn't matter", 'பொருட்படுத்தவில்லை')}</option>
                  <option value="yes">{tr('Yes (TN Govt school)', 'ஆம் (தமிழ்நாடு அரசுப் பள்ளி)')}</option>
                  <option value="no">{tr('No (Private / Aided)', 'இல்லை')}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {tr('Gender', 'பாலினம்')}
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-brand-900 outline-none focus:border-brand-500"
                >
                  <option value="">{tr('Any', 'எதுவும்')}</option>
                  {GENDERS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {tr('Annual family income', 'ஆண்டு குடும்ப வருமானம்')}
                </label>
                <select
                  value={income}
                  onChange={(e) => setIncome(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-brand-900 outline-none focus:border-brand-500"
                >
                  <option value="250000">Up to ₹2.5 lakh</option>
                  <option value="800000">Up to ₹8 lakh</option>
                  <option value="99999999">Above ₹8 lakh</option>
                </select>
              </div>
            </div>
          </div>

          {/* Filtered Scholarship Cards */}
          <div className="space-y-3">
            <div className="text-xs font-semibold text-slate-500">
              {matchedScholarships.length} scholarship
              {matchedScholarships.length === 1 ? '' : 's'} matching your filters
            </div>

            {matchedScholarships.map((s) => (
              <div
                key={s.name}
                className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-display text-base font-extrabold text-brand-900">
                        {s.name}
                      </h4>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        {s.amount}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{s.criteria}</p>
                  </div>

                  {s.portalUrl && (
                    <a
                      href={s.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-accent-500 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-accent-600"
                    >
                      <span>{tr('Apply on Portal', 'தளத்தில் விண்ணப்பி')}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                {s.whoCanApply && (
                  <div className="mt-4 rounded-xl border border-brand-100/80 bg-brand-50/40 p-4">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-brand-800">
                      {tr('Who can apply', 'யார் விண்ணப்பிக்கலாம்')}
                    </div>
                    <dl className="mt-2 grid gap-x-6 gap-y-1.5 text-xs sm:grid-cols-2">
                      <div>
                        <dt className="inline font-bold text-slate-800">Course: </dt>
                        <dd className="inline text-slate-600">{s.whoCanApply.course}</dd>
                      </div>
                      <div>
                        <dt className="inline font-bold text-slate-800">Community: </dt>
                        <dd className="inline text-slate-600">{s.whoCanApply.community}</dd>
                      </div>
                      <div>
                        <dt className="inline font-bold text-slate-800">Gender: </dt>
                        <dd className="inline text-slate-600">{s.whoCanApply.gender}</dd>
                      </div>
                      <div>
                        <dt className="inline font-bold text-slate-800">Income limit: </dt>
                        <dd className="inline text-slate-600">{s.whoCanApply.incomeLimit}</dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="inline font-bold text-slate-800">Other: </dt>
                        <dd className="inline text-slate-600">{s.whoCanApply.other}</dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="inline font-bold text-slate-800">Department: </dt>
                        <dd className="inline text-slate-600">{s.whoCanApply.department}</dd>
                      </div>
                    </dl>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Entrance Exams Tab */
        <div className="space-y-5">
          <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
            <h3 className="font-display text-base font-extrabold text-brand-900">
              {tr('Filter entrance exams', 'நுழைவுத் தேர்வுகளை வடிகட்டவும்')}
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {tr('Search exam or course', 'தேர்வு அல்லது படிப்பு தேடு')}
                </label>
                <div className="relative mt-1">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={examQuery}
                    onChange={(e) => setExamQuery(e.target.value)}
                    placeholder="e.g. NEET, TNEA, Law"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-8 text-sm outline-none focus:border-brand-500"
                  />
                  {examQuery && (
                    <button
                      type="button"
                      onClick={() => setExamQuery('')}
                      aria-label="Clear exam search"
                      className="absolute right-2.5 top-2.5 rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {tr('12th group', '12-ஆம் வகுப்பு பிரிவு')}
                </label>
                <select
                  value={examGroup}
                  onChange={(e) => setExamGroup(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-brand-900 outline-none focus:border-brand-500"
                >
                  <option value="all">{tr('All 12th groups', 'அனைத்து பிரிவுகள்')}</option>
                  {Object.entries(GROUP_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  {tr('Category', 'பிரிவு')}
                </label>
                <select
                  value={examCategory}
                  onChange={(e) => setExamCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-brand-900 outline-none focus:border-brand-500"
                >
                  {examCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-semibold text-slate-500">
              {matchedExams.length} exam{matchedExams.length === 1 ? '' : 's'} matching your filters
            </div>

            {matchedExams.map((exam) => (
              <div
                key={exam.name}
                className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-800">
                        {exam.category}
                      </span>
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                        {exam.schedule}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                        {exam.fee}
                      </span>
                    </div>
                    <h4 className="mt-2 font-display text-base font-extrabold text-brand-900">
                      {exam.name}
                    </h4>
                    <p className="mt-0.5 text-xs font-medium text-slate-700">
                      {exam.courses}
                    </p>
                  </div>

                  {exam.portalUrl && (
                    <a
                      href={exam.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-accent-500 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-accent-600"
                    >
                      <span>{tr('Apply / Official Portal', 'அதிகாரப்பூர்வ தளம்')}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                <dl className="mt-4 grid gap-2 rounded-xl border border-brand-100/80 bg-brand-50/40 p-4 text-xs">
                  <div>
                    <dt className="inline font-bold text-slate-800">Eligibility: </dt>
                    <dd className="inline text-slate-600">{exam.eligibility}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-slate-800">Benefits: </dt>
                    <dd className="inline text-slate-600">{exam.benefits}</dd>
                  </div>
                  <div>
                    <dt className="inline font-bold text-slate-800">Accepted by: </dt>
                    <dd className="inline text-slate-600">{exam.acceptedBy}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
