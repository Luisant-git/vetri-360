import { useState } from 'react';
import { Briefcase, CheckCircle2, Search, X } from 'lucide-react';
import { JOBS_DATA } from '../../data/learnJobsData';
import { useLang } from '../../context/LanguageContext';

const JOB_TYPES = [
  'All',
  'Private',
  'Govt (TNPSC)',
  'Internship',
  'Apprenticeship',
  'Paid student job',
];

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function JobsView({ onBookMockInterview }) {
  const { tr } = useLang();
  const [typeFilter, setTypeFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [savedJobs, setSavedJobs] = useState(() =>
    loadLS('vetri360_saved_jobs', []),
  );
  const [assistRequested, setAssistRequested] = useState(false);

  const toggleSaveJob = (title) => {
    const next = savedJobs.includes(title)
      ? savedJobs.filter((j) => j !== title)
      : [...savedJobs, title];
    setSavedJobs(next);
    try {
      localStorage.setItem('vetri360_saved_jobs', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const q = query.trim().toLowerCase();
  const filteredJobs = JOBS_DATA.filter(
    (j) =>
      (typeFilter === 'All' || j.type === typeFilter) &&
      (!q || `${j.title} ${j.meta} ${j.type}`.toLowerCase().includes(q)),
  );

  return (
    <div className="space-y-6">
      {/* Header + Search + Filters */}
      <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
          {tr('Internships & Jobs', 'பயிற்சி & வேலைவாய்ப்புகள்')}
        </span>
        <h2 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
          {tr('Internship & job updates', 'பயிற்சி & வேலைவாய்ப்பு தகவல்கள்')}
        </h2>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          {tr(
            'Free updates. Job support (resume, mock interview) is free; placement assist is paid only after you get the offer letter.',
            'இலவச வேலைவாய்ப்பு தகவல்கள். ரெஸ்யூம் & மாதிரி நேர்முகத் தேர்வு இலவசம்; வேலை கிடைத்த பிறகே கட்டணம்.',
          )}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search role, Chennai, TNPSC…"
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-8 text-sm outline-none focus:border-brand-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear job search"
                className="absolute right-2.5 top-2.5 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {JOB_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  typeFilter === t
                    ? 'bg-brand-900 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-brand-50'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Job Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredJobs.map((job) => {
          const isSaved = savedJobs.includes(job.title);
          return (
            <div
              key={job.title}
              className="flex flex-col justify-between rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
            >
              <div>
                <span className="inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-800">
                  {job.type}
                </span>
                <h3 className="mt-2.5 font-display text-base font-extrabold text-brand-900">
                  {job.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{job.meta}</p>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => toggleSaveJob(job.title)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    isSaved
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-accent-500 text-white hover:bg-accent-600'
                  }`}
                >
                  {isSaved ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Saved &amp; Applied
                    </>
                  ) : (
                    <>
                      <Briefcase className="h-3.5 w-3.5" /> Save &amp; apply
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Support Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
          <h4 className="font-display text-sm font-extrabold text-brand-900">
            Mock interview
          </h4>
          <p className="mt-1 text-xs text-slate-600">
            Practice with a Vetri360 mentor or AI before your placement interview.
          </p>
          <button
            type="button"
            onClick={onBookMockInterview}
            className="mt-3 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-800 hover:bg-brand-100 cursor-pointer"
          >
            Ask AI / Book
          </button>
        </div>

        <div className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm">
          <h4 className="font-display text-sm font-extrabold text-brand-900">
            Placement assist (paid)
          </h4>
          <p className="mt-1 text-xs text-slate-600">
            Dedicated placement support — pay only after you receive your offer letter.
          </p>
          {assistRequested ? (
            <span className="mt-3 inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" /> Request sent
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setAssistRequested(true)}
              className="mt-3 rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-800 hover:bg-brand-100 cursor-pointer"
            >
              Request assist
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
