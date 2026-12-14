import { useState } from 'react';
import { ArrowLeft, Award, Code2, Calendar, CheckCircle2, Eye, Search, X } from 'lucide-react';
import { loadCatalog } from '../../utils/adminCatalog';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import {
  getStudentApprovalStatus,
  recordStudentActivity,
} from '../../utils/studentActivityLog';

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

export default function LearnView() {
  const { tr } = useLang();
  const { showToast } = useToast();
  const [subTab, setSubTab] = useState('courses');
  const [query, setQuery] = useState('');
  const [enrolled, setEnrolled] = useState(() =>
    loadLS('vetri360_enrolled_courses', []),
  );
  const [registeredEvents, setRegisteredEvents] = useState(() =>
    loadLS('vetri360_registered_events', []),
  );
  const [selectedItem, setSelectedItem] = useState(null);

  const handleEnroll = (title) => {
    if (enrolled.includes(title)) return;
    const next = [...enrolled, title];
    setEnrolled(next);
    saveLS('vetri360_enrolled_courses', next);
    recordStudentActivity({ type: 'course', title });
    showToast(`Enrolled in ${title}`);
  };

  const handleRegisterEvent = (title) => {
    if (registeredEvents.includes(title)) return;
    const next = [...registeredEvents, title];
    setRegisteredEvents(next);
    saveLS('vetri360_registered_events', next);
    recordStudentActivity({ type: 'event', title });
    showToast(`Registered for ${title}`);
  };

  const proCourses = loadCatalog('courses');
  const eventsData = loadCatalog('events');
  const q = query.trim().toLowerCase();
  const filteredCourses = proCourses.filter(
    (c) => !q || `${c.title} ${c.details}`.toLowerCase().includes(q),
  );
  const filteredEvents = eventsData.filter(
    (e) => !q || `${e.title} ${e.details}`.toLowerCase().includes(q),
  );

  if (selectedItem) {
    const isCourse = selectedItem.kind === 'course';
    const item = selectedItem.data;
    const isDone = isCourse
      ? enrolled.includes(item.title)
      : registeredEvents.includes(item.title);
    const st = isDone
      ? getStudentApprovalStatus(isCourse ? 'course' : 'event', item.title)
      : null;

    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => setSelectedItem(null)}
          className="inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-white px-4 py-2 text-xs font-bold text-brand-800 transition hover:bg-brand-50 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>
            {isCourse
              ? tr('Back to Pro skill courses', 'படிப்புகளுக்குத் திரும்பு')
              : tr('Back to Events & internships', 'நிகழ்வுகளுக்குத் திரும்பு')}
          </span>
        </button>

        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <span className="text-3xl">{item.icon}</span>
              <div className="mt-2 text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
                {isCourse ? 'Pro Skill Course' : 'Event / Workshop'}
              </div>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
                {item.title}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{item.details}</p>
            </div>

            <div className="text-right">
              <div className="font-display text-2xl font-extrabold text-brand-900">
                ₹{(isCourse ? item.price : item.fee).toLocaleString('en-IN')}
              </div>
              {isCourse && item.mrp && (
                <div className="text-xs text-slate-400 line-through">
                  ₹{item.mrp.toLocaleString('en-IN')}
                </div>
              )}
              <div className="mt-3">
                {isDone ? (
                  <span
                    className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
                      st === 'Approved'
                        ? 'bg-emerald-50 text-emerald-700'
                        : st === 'Rejected'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>
                      {isCourse ? 'Enrolled' : 'Registered'} · {st}
                    </span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      isCourse
                        ? handleEnroll(item.title)
                        : handleRegisterEvent(item.title)
                    }
                    className="rounded-xl bg-accent-500 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-accent-600 cursor-pointer"
                  >
                    {isCourse ? 'Enroll now' : 'Register now'}
                  </button>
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
                  {item.eligibility}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-800">
                  Requirements
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                  {(item.requirements || []).map((req) => (
                    <li key={req} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-800">
                  Skills covered
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(item.skills || []).map((sk) => (
                    <span
                      key={sk}
                      className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              {item.certificate && (
                <div className="rounded-xl border border-brand-100 bg-brand-50/50 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-brand-900">
                    <Award className="h-4 w-4 text-accent-600" />
                    <span>Outcome &amp; Certificate</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{item.certificate}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header + Sub-tabs + Search */}
      <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
        <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
          <Code2 className="h-3.5 w-3.5" />
          <span>{tr('Pro Courses & Events', 'தொழில்முறை படிப்புகள் & நிகழ்வுகள்')}</span>
        </div>
        <h2 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
          {tr('Pro courses & events', 'தொழில்முறை படிப்புகள் & நிகழ்வுகள்')}
        </h2>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          {tr(
            'Skill courses with verifiable certificates, plus hackathons, workshops, and internships.',
            'சான்றிதழுடன் கூடிய திறன் படிப்புகள், ஹேக்கத்தான், பயிற்சிப் பட்டறைகள் மற்றும் இன்டர்ன்ஷிப்.',
          )}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSubTab('courses')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                subTab === 'courses'
                  ? 'bg-brand-900 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-brand-50'
              }`}
            >
              <Code2 className="h-3.5 w-3.5 text-accent-400" />
              <span>{tr('Pro skill courses', 'திறன் படிப்புகள்')} ({PRO_COURSES.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('events')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                subTab === 'events'
                  ? 'bg-brand-900 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-brand-50'
              }`}
            >
              <Calendar className="h-3.5 w-3.5 text-accent-400" />
              <span>{tr('Events & internships', 'நிகழ்வுகள் & இன்டர்ன்ஷிப்')} ({EVENTS_DATA.length})</span>
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                subTab === 'courses'
                  ? 'Search Python, AI, Medical Coding…'
                  : 'Search Hackathon, Workshop…'
              }
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-8 text-sm outline-none focus:border-brand-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-2.5 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {subTab === 'courses' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((c) => {
            const isEnrolled = enrolled.includes(c.title);
            return (
              <div
                key={c.title}
                className="flex flex-col justify-between rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
              >
                <div>
                  <span className="text-2xl">{c.icon}</span>
                  <h3 className="mt-2 font-display text-base font-extrabold text-brand-900">
                    {c.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">{c.details}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div>
                    <span className="font-display text-base font-extrabold text-brand-900">
                      ₹{c.price.toLocaleString('en-IN')}
                    </span>
                    <span className="ml-1.5 text-xs text-slate-400 line-through">
                      ₹{c.mrp.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedItem({ kind: 'course', data: c })}
                      title="View course details"
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-brand-50 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5 text-brand-700" />
                      <span>View details</span>
                    </button>
                    {isEnrolled ? (
                    (() => {
                      const st = getStudentApprovalStatus('course', c.title);
                      const cls =
                        st === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : st === 'Rejected'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-700';
                      const label =
                        st === 'Approved'
                          ? 'Enrolled · Approved'
                          : st === 'Rejected'
                            ? 'Rejected'
                            : 'Enrolled · Pending';
                      return (
                        <span className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${cls}`}>
                          <CheckCircle2 className="h-3 w-3" /> {label}
                        </span>
                      );
                      })()
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleEnroll(c.title)}
                      className="rounded-xl bg-accent-500 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-accent-600 cursor-pointer"
                    >
                      Enroll
                    </button>
                  )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((ev) => {
            const isReg = registeredEvents.includes(ev.title);
            return (
              <div
                key={ev.title}
                className="flex flex-col justify-between rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
              >
                <div>
                  <span className="text-2xl">{ev.icon}</span>
                  <h3 className="mt-2 font-display text-base font-extrabold text-brand-900">
                    {ev.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">{ev.details}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="font-display text-base font-extrabold text-brand-900">
                    ₹{ev.fee.toLocaleString('en-IN')}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedItem({ kind: 'event', data: ev })}
                      title="View event details"
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-brand-50 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5 text-brand-700" />
                      <span>View details</span>
                    </button>
                    {isReg ? (
                    (() => {
                      const st = getStudentApprovalStatus('event', ev.title);
                      const cls =
                        st === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : st === 'Rejected'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-amber-50 text-amber-700';
                      const label =
                        st === 'Approved'
                          ? 'Registered · Approved'
                          : st === 'Rejected'
                            ? 'Rejected'
                            : 'Registered · Pending';
                      return (
                        <span className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${cls}`}>
                          <CheckCircle2 className="h-3 w-3" /> {label}
                        </span>
                      );
                      })()
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRegisterEvent(ev.title)}
                      className="rounded-xl bg-accent-500 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-accent-600 cursor-pointer"
                    >
                      Register
                    </button>
                  )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
