import { useState } from 'react';
import { ArrowLeft, Briefcase, CheckCircle2, Search, X } from 'lucide-react';
import { loadCatalog } from '../../utils/adminCatalog';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import {
  getStudentApprovalStatus,
  recordStudentActivity,
  removeStudentActivity,
} from '../../utils/studentActivityLog';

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
  const { showToast } = useToast();
  const [typeFilter, setTypeFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [savedJobs, setSavedJobs] = useState(() =>
    loadLS('vetri360_saved_jobs', []),
  );
  const [assistRequested, setAssistRequested] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyJob, setApplyJob] = useState(null);
  const [jobApps, setJobApps] = useState(() =>
    loadLS('vetri360_job_applications', {}),
  );
  const [appForm, setAppForm] = useState({
    resumeName: '',
    resumeDataUrl: '',
    resumeNote: '',
    coverLetter: '',
    certificateName: '',
    certificateDataUrl: '',
    certificateNote: '',
  });

  const readFileAsDataUrl = (file, nameKey, dataKey) => {
    if (!file) {
      setAppForm((prev) => ({ ...prev, [nameKey]: '', [dataKey]: '' }));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('File is over 2 MB; saved filename only (use a smaller file for download).', 'info');
      setAppForm((prev) => ({ ...prev, [nameKey]: file.name, [dataKey]: '' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAppForm((prev) => ({
        ...prev,
        [nameKey]: file.name,
        [dataKey]: typeof reader.result === 'string' ? reader.result : '',
      }));
    };
    reader.readAsDataURL(file);
  };

  const openApplyModal = (job) => {
    setApplyJob(job);
    setAppForm({
      resumeName: '',
      resumeDataUrl: '',
      resumeNote: '',
      coverLetter: '',
      certificateName: '',
      certificateDataUrl: '',
      certificateNote: '',
    });
  };

  const handleSubmitJobApplication = (e) => {
    e.preventDefault();
    if (!applyJob) return;
    if (!appForm.resumeName && !appForm.resumeNote.trim()) {
      showToast('Please attach a resume file or enter your resume summary/link.', 'error');
      return;
    }
    const title = applyJob.title;
    const nextSaved = savedJobs.includes(title) ? savedJobs : [...savedJobs, title];
    setSavedJobs(nextSaved);
    const details = {
      resumeName: appForm.resumeName,
      resumeDataUrl: appForm.resumeDataUrl,
      resumeNote: appForm.resumeNote.trim(),
      coverLetter: appForm.coverLetter.trim(),
      certificateName: appForm.certificateName,
      certificateDataUrl: appForm.certificateDataUrl,
      certificateNote: appForm.certificateNote.trim(),
    };
    const nextApps = { ...jobApps, [title]: details };
    setJobApps(nextApps);
    try {
      localStorage.setItem('vetri360_saved_jobs', JSON.stringify(nextSaved));
      localStorage.setItem('vetri360_job_applications', JSON.stringify(nextApps));
    } catch {
      // ignore storage errors
    }
    recordStudentActivity({ type: 'job', title, details });
    showToast(`Applied to ${title} with your documents`);
    setApplyJob(null);
  };

  const jobsCatalog = loadCatalog('jobs');

  const toggleSaveJob = (jobOrTitle) => {
    const title = typeof jobOrTitle === 'string' ? jobOrTitle : jobOrTitle.title;
    const isRemoving = savedJobs.includes(title);
    if (!isRemoving) {
      const jobObj =
        typeof jobOrTitle === 'object'
          ? jobOrTitle
          : jobsCatalog.find((j) => j.title === title) || { title };
      openApplyModal(jobObj);
      return;
    }
    const next = savedJobs.filter((j) => j !== title);
    setSavedJobs(next);
    const nextApps = { ...jobApps };
    delete nextApps[title];
    setJobApps(nextApps);
    try {
      localStorage.setItem('vetri360_saved_jobs', JSON.stringify(next));
      localStorage.setItem('vetri360_job_applications', JSON.stringify(nextApps));
    } catch {
      // ignore storage errors
    }
    removeStudentActivity('job', title);
    showToast(`Removed ${title}`, 'info');
  };

  const q = query.trim().toLowerCase();
  const filteredJobs = jobsCatalog.filter(
    (j) =>
      (typeFilter === 'All' || j.type === typeFilter) &&
      (!q || `${j.title} ${j.meta} ${j.type}`.toLowerCase().includes(q)),
  );

  const applyModal = applyJob && (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-apply-modal-title"
      onClick={() => setApplyJob(null)}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-brand-100 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setApplyJob(null)}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
          Job Application
        </div>
        <h3
          id="job-apply-modal-title"
          className="mt-1 font-display text-lg font-extrabold text-brand-900"
        >
          {applyJob.title}
        </h3>
        {applyJob.meta && (
          <p className="mt-0.5 text-xs text-slate-500">{applyJob.meta}</p>
        )}

        <form onSubmit={handleSubmitJobApplication} className="mt-4 space-y-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700">
              Resume (PDF / DOC) *
            </label>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) =>
                readFileAsDataUrl(e.target.files?.[0], 'resumeName', 'resumeDataUrl')
              }
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-brand-900 file:px-3 file:py-1 file:text-xs file:font-bold file:text-white"
            />
            {appForm.resumeName && (
              <div className="mt-1 text-[11px] font-semibold text-emerald-700">
                Attached: {appForm.resumeName}
              </div>
            )}
            <input
              type="text"
              value={appForm.resumeNote}
              onChange={(e) =>
                setAppForm((prev) => ({ ...prev, resumeNote: e.target.value }))
              }
              placeholder="Or paste resume Drive link / key skills summary"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700">
              Cover letter
            </label>
            <textarea
              rows={3}
              value={appForm.coverLetter}
              onChange={(e) =>
                setAppForm((prev) => ({ ...prev, coverLetter: e.target.value }))
              }
              placeholder="Write a short note on why you're a good fit for this role..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700">
              Certificates (optional)
            </label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) =>
                readFileAsDataUrl(
                  e.target.files?.[0],
                  'certificateName',
                  'certificateDataUrl',
                )
              }
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-slate-700 file:px-3 file:py-1 file:text-xs file:font-bold file:text-white"
            />
            <input
              type="text"
              value={appForm.certificateNote}
              onChange={(e) =>
                setAppForm((prev) => ({ ...prev, certificateNote: e.target.value }))
              }
              placeholder="e.g. Vetri360 Java Certificate, 4-Week Virtual Internship"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-brand-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setApplyJob(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-accent-500 px-5 py-2 text-xs font-bold text-white hover:bg-accent-600 cursor-pointer"
            >
              Submit Application
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  if (selectedJob) {
    const isSaved = savedJobs.includes(selectedJob.title);
    const st = isSaved ? getStudentApprovalStatus('job', selectedJob.title) : null;

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setSelectedJob(null)}
          className="inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-white px-4 py-2 text-xs font-bold text-brand-800 transition hover:bg-brand-50 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{tr('Back to Internships & jobs', 'வேலைவாய்ப்புகளுக்குத் திரும்பு')}</span>
        </button>

        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold text-brand-800">
                {selectedJob.type}
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-brand-900">
                {selectedJob.title}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{selectedJob.meta}</p>
            </div>

            <div className="text-right">
              {selectedJob.salary && (
                <div className="font-display text-lg font-extrabold text-brand-900">
                  {selectedJob.salary}
                </div>
              )}
              <div className="mt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => toggleSaveJob(selectedJob.title)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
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
                {isSaved && (
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      st === 'Approved'
                        ? 'bg-emerald-50 text-emerald-700'
                        : st === 'Rejected'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {st}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-800">
                  Eligibility
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {selectedJob.eligibility}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-800">
                  Requirements
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                  {(selectedJob.requirements || []).map((req) => (
                    <li key={req} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-800">
                Skills required
              </h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {(selectedJob.skills || []).map((sk) => (
                  <span
                    key={sk}
                    className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {isSaved && jobApps[selectedJob.title] && (
            <div className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 text-xs">
              <div className="font-extrabold uppercase tracking-wider text-emerald-800">
                Your Submitted Application Documents
              </div>
              <div className="mt-2 space-y-1 text-slate-700">
                <div>
                  <span className="font-bold">Resume:</span>{' '}
                  {jobApps[selectedJob.title].resumeName ||
                    jobApps[selectedJob.title].resumeNote ||
                    '—'}
                  {jobApps[selectedJob.title].resumeName &&
                    jobApps[selectedJob.title].resumeNote &&
                    ` (${jobApps[selectedJob.title].resumeNote})`}
                </div>
                {jobApps[selectedJob.title].coverLetter && (
                  <div>
                    <span className="font-bold">Cover letter:</span>{' '}
                    {jobApps[selectedJob.title].coverLetter}
                  </div>
                )}
                {(jobApps[selectedJob.title].certificateName ||
                  jobApps[selectedJob.title].certificateNote) && (
                  <div>
                    <span className="font-bold">Certificates:</span>{' '}
                    {[
                      jobApps[selectedJob.title].certificateName,
                      jobApps[selectedJob.title].certificateNote,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        {applyModal}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header + Search + Filters */}
      <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
        <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
          <Briefcase className="h-3.5 w-3.5" />
          <span>{tr('Internships & Jobs', 'பயிற்சி & வேலைவாய்ப்புகள்')}</span>
        </div>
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
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-800">
                    {job.type}
                  </span>
                  {isSaved && (() => {
                    const st = getStudentApprovalStatus('job', job.title);
                    const cls =
                      st === 'Approved'
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70'
                        : st === 'Rejected'
                          ? 'bg-red-50 text-red-700 ring-1 ring-red-200/70'
                          : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/70';
                    return (
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap ${cls}`}>
                        <CheckCircle2 className="h-3 w-3" /> {st}
                      </span>
                    );
                  })()}
                </div>
                <h3 className="mt-2.5 font-display text-base font-extrabold text-brand-900">
                  {job.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{job.meta}</p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedJob(job)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-bold text-slate-700 whitespace-nowrap transition hover:bg-brand-50 cursor-pointer"
                >
                  View details
                </button>
                <button
                  type="button"
                  onClick={() => toggleSaveJob(job.title)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition cursor-pointer ${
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
      {applyModal}
    </div>
  );
}
