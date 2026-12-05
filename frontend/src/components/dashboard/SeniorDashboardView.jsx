import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Star,
} from 'lucide-react';
import { INITIAL_REVIEWS, REVIEW_LABELS } from '../../data/campusData';
import { useToast } from '../../context/ToastContext';

const SENIOR_HUBS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'reviews', label: 'College reviews', icon: MessageSquare },
];

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function SeniorDashboardView({ user, onSignOut }) {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { hub: urlHub } = useParams();
  const validHubs = new Set(SENIOR_HUBS.map((h) => h.id));
  const activeHub = urlHub && validHubs.has(urlHub) ? urlHub : 'overview';
  const setActiveHub = (nextHub) => {
    navigate(nextHub === 'overview' ? '/dashboard' : `/dashboard/${nextHub}`);
  };

  const [reviews, setReviews] = useState(() =>
    loadLS('vetri360_reviews', INITIAL_REVIEWS),
  );
  const [revForm, setRevForm] = useState({
    college: user?.college || '',
    year: '2nd year',
    ratings: [5, 4, 4, 5],
    text: '',
  });

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!revForm.college.trim() || !revForm.text.trim()) {
      showToast('Please enter college name and review text.', 'error');
      return;
    }
    const next = [
      {
        id: `rev-${Date.now()}`,
        name: user?.name || 'Senior',
        college: revForm.college.trim(),
        year: revForm.year,
        ratings: [...revForm.ratings],
        text: revForm.text.trim(),
        status: 'Verified',
        createdAt: new Date().toISOString().slice(0, 10),
        isUser: true,
      },
      ...reviews,
    ];
    setReviews(next);
    try {
      localStorage.setItem('vetri360_reviews', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    setRevForm((p) => ({ ...p, text: '' }));
    showToast('Senior college review published');
  };

  return (
    <div className="flex w-full flex-1 flex-col lg:flex-row">
      {/* Docked Scrollable Left Sidebar */}
      <aside className="w-full shrink-0 border-b border-slate-200/80 bg-white lg:sticky lg:top-18 lg:flex lg:h-[calc(100vh-4.5rem)] lg:w-64 lg:flex-col lg:justify-between lg:border-b-0 lg:border-r">
        <div className="p-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
          <div className="border-b border-slate-100 px-2 pb-4">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-brand-800">
              <GraduationCap className="h-3 w-3 text-accent-600" />
              <span>Senior Portal</span>
            </div>
            <div className="mt-2 truncate font-display text-sm font-extrabold text-brand-900">
              {user?.name || 'College Senior'}
            </div>
            <div className="mt-0.5 truncate text-[11px] text-slate-500">
              {user?.email || 'senior@vetri360.in'}
            </div>
          </div>

          <div className="mt-4 px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Senior Workspace
          </div>

          <nav
            className="flex gap-1 overflow-x-auto pb-1 lg:block lg:space-y-0.5 lg:overflow-visible lg:pb-0"
            aria-label="Senior portal sections"
          >
            {SENIOR_HUBS.map((hub) => {
              const Icon = hub.icon;
              const active = activeHub === hub.id;
              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => setActiveHub(hub.id)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition cursor-pointer lg:w-full ${
                    active
                      ? 'bg-brand-900 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-brand-50 hover:text-brand-900'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-accent-400' : 'text-brand-600'
                    }`}
                  />
                  <span>{hub.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden border-t border-slate-100 p-4 lg:block">
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-slate-600 transition hover:bg-red-50 hover:text-red-700 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="min-w-0 flex-1 space-y-6 p-5 sm:p-8">
          {activeHub === 'overview' && (
            <>
              <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 p-6 text-white shadow-sm">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-500 px-3 py-1 text-[11px] font-bold text-white">
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>College Senior Mentor</span>
                </span>
                <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Welcome, {user?.name || 'Senior'}
                </h1>
                <p className="mt-1 text-sm text-brand-100/80">
                  {user?.college || 'Partner College'} · {user?.course || 'UG Student'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Total college reviews', value: reviews.length },
                  {
                    label: 'Verified reviews',
                    value: reviews.filter((r) => r.status === 'Verified').length,
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-brand-100 bg-white p-4 shadow-sm"
                  >
                    <div className="text-[11px] font-medium text-slate-500">
                      {kpi.label}
                    </div>
                    <div className="mt-1 font-display text-2xl font-extrabold text-brand-900">
                      {kpi.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setActiveHub('reviews')}
                  className="rounded-2xl border border-brand-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md cursor-pointer"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-brand-900">
                    College reviews
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    Share your honest campus, hostel, and placement review for juniors.
                  </p>
                </button>
              </div>
            </>
          )}

          {activeHub === 'reviews' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>Campus Feedback</span>
                </div>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
                  College reviews
                </h1>
                <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                  Post a verified senior review to guide incoming 12th students.
                </p>
              </div>

              <form
                onSubmit={handleSubmitReview}
                className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm"
              >
                <h2 className="font-display text-base font-extrabold text-brand-900">
                  Write a college review
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <label className="block text-xs font-bold text-slate-700">
                    College name
                    <input
                      type="text"
                      value={revForm.college}
                      onChange={(e) =>
                        setRevForm((p) => ({ ...p, college: e.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-brand-500 focus:bg-white"
                    />
                  </label>
                  <label className="block text-xs font-bold text-slate-700">
                    Year
                    <select
                      value={revForm.year}
                      onChange={(e) =>
                        setRevForm((p) => ({ ...p, year: e.target.value }))
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-brand-500 focus:bg-white"
                    >
                      {['1st year', '2nd year', '3rd year', 'Final year', 'Alumni'].map(
                        (y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ),
                      )}
                    </select>
                  </label>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {REVIEW_LABELS.map((lbl, idx) => (
                    <label
                      key={lbl}
                      className="block text-xs font-bold text-slate-700"
                    >
                      {lbl}
                      <select
                        value={revForm.ratings[idx]}
                        onChange={(e) => {
                          const nextRatings = [...revForm.ratings];
                          nextRatings[idx] = Number(e.target.value);
                          setRevForm((p) => ({ ...p, ratings: nextRatings }));
                        }}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-brand-500 focus:bg-white"
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {n} / 5
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>

                <label className="mt-4 block text-xs font-bold text-slate-700">
                  Your review
                  <textarea
                    rows={3}
                    value={revForm.text}
                    onChange={(e) =>
                      setRevForm((p) => ({ ...p, text: e.target.value }))
                    }
                    placeholder="Share honest feedback about teaching, hostel, placements..."
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-brand-500 focus:bg-white"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-4 rounded-xl bg-accent-500 px-5 py-2 text-xs font-bold text-white hover:bg-accent-600 cursor-pointer"
                >
                  Publish review
                </button>
              </form>

              <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
                <h2 className="font-display text-base font-extrabold text-brand-900">
                  Published reviews ({reviews.length})
                </h2>
                <div className="mt-4 divide-y divide-slate-100">
                  {reviews.map((r) => (
                    <div key={r.id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-sm font-bold text-brand-900">
                          {r.college}{' '}
                          <span className="text-xs font-normal text-slate-500">
                            · {r.name} ({r.year})
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          {r.status || 'Verified'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{r.text}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {REVIEW_LABELS.map((lbl, i) => (
                          <span
                            key={lbl}
                            className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700"
                          >
                            <Star className="h-2.5 w-2.5 text-amber-500" />
                            {lbl}: {r.ratings?.[i] ?? 4}/5
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
