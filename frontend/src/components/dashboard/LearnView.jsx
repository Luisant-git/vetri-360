import { useState } from 'react';
import { Code2, Calendar, CheckCircle2, Search, X } from 'lucide-react';
import { EVENTS_DATA, PRO_COURSES } from '../../data/learnJobsData';
import { useLang } from '../../context/LanguageContext';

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
  const [subTab, setSubTab] = useState('courses');
  const [query, setQuery] = useState('');
  const [enrolled, setEnrolled] = useState(() =>
    loadLS('vetri360_enrolled_courses', []),
  );
  const [registeredEvents, setRegisteredEvents] = useState(() =>
    loadLS('vetri360_registered_events', []),
  );

  const handleEnroll = (title) => {
    if (enrolled.includes(title)) return;
    const next = [...enrolled, title];
    setEnrolled(next);
    saveLS('vetri360_enrolled_courses', next);
  };

  const handleRegisterEvent = (title) => {
    if (registeredEvents.includes(title)) return;
    const next = [...registeredEvents, title];
    setRegisteredEvents(next);
    saveLS('vetri360_registered_events', next);
  };

  const q = query.trim().toLowerCase();
  const filteredCourses = PRO_COURSES.filter(
    (c) => !q || `${c.title} ${c.details}`.toLowerCase().includes(q),
  );
  const filteredEvents = EVENTS_DATA.filter(
    (e) => !q || `${e.title} ${e.details}`.toLowerCase().includes(q),
  );

  return (
    <div className="space-y-6">
      {/* Header + Sub-tabs + Search */}
      <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
          {tr('Pro Courses & Events', 'தொழில்முறை படிப்புகள் & நிகழ்வுகள்')}
        </span>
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
                  {isEnrolled ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" /> Enrolled
                    </span>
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
                  {isReg ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" /> Registered
                    </span>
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
            );
          })}
        </div>
      )}
    </div>
  );
}
