import { useEffect, useState } from 'react';
import {
  FileCheck,
  MessageCircle,
  Building2,
  PhoneCall,
  CheckCircle2,
  Star,
} from 'lucide-react';
import {
  HOSTELS_DATA,
  INITIAL_REVIEWS,
  MOCK_SETS,
  REVIEW_LABELS,
  SENIORS_DATA,
} from '../../data/campusData';
import { GROUP_LABELS } from '../../data/forYouData';
import { useLang } from '../../context/LanguageContext';

const CAMPUS_TABS = [
  { id: 'mock', label: 'Mock tests', ta: 'மாதிரித் தேர்வுகள்', icon: FileCheck },
  { id: 'reviews', label: 'Reviews & seniors', ta: 'மதிப்புரை & சீனியர்கள்', icon: MessageCircle },
  { id: 'hostel', label: 'Hostel finder', ta: 'விடுதி தேடல்', icon: Building2 },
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

export default function CampusLifeView({ student }) {
  const { tr } = useLang();
  const [tab, setTab] = useState('mock');

  // 1. Mock tests state
  const [mockIdx, setMockIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submittedResult, setSubmittedResult] = useState(null);
  const [mockHistory, setMockHistory] = useState(() =>
    loadLS('vetri360_mock_scores', []),
  );

  // 2. Reviews & seniors state
  const [seniorCalls, setSeniorCalls] = useState(() =>
    loadLS('vetri360_senior_calls', []),
  );
  const [reviews, setReviews] = useState(() =>
    loadLS('vetri360_reviews', INITIAL_REVIEWS),
  );
  const [revForm, setRevForm] = useState({
    college: '',
    year: '1st year',
    ratings: [4, 4, 4, 4],
    text: '',
  });

  // 3. Hostel finder state
  const [hostelType, setHostelType] = useState('All');
  const [hostelLoc, setHostelLoc] = useState('All');
  const [hostelVisits, setHostelVisits] = useState(() =>
    loadLS('vetri360_hostel_visits', []),
  );

  const studentGroup = student?.group || '';
  const groupLabel = GROUP_LABELS[studentGroup] || '';
  const groupMockSets = studentGroup
    ? MOCK_SETS.filter((m) => m.groups?.includes(studentGroup))
    : MOCK_SETS;
  const visibleMockSets = groupMockSets.length > 0 ? groupMockSets : MOCK_SETS;

  useEffect(() => {
    setMockIdx(0);
    setAnswers({});
    setSubmittedResult(null);
  }, [studentGroup]);

  const currentSet = visibleMockSets[mockIdx] || visibleMockSets[0];

  const handleSubmitMock = (e) => {
    e.preventDefault();
    const score = currentSet.questions.reduce(
      (sum, q, qi) => sum + (answers[qi] === q.answer ? 1 : 0),
      0,
    );
    const result = {
      set: currentSet.title,
      score,
      total: currentSet.questions.length,
      ans: { ...answers },
      date: new Date().toISOString().slice(0, 10),
    };
    setSubmittedResult(result);
    const nextHistory = [result, ...mockHistory].slice(0, 20);
    setMockHistory(nextHistory);
    saveLS('vetri360_mock_scores', nextHistory);
  };

  const handleRequestSeniorCall = (seniorName) => {
    if (seniorCalls.includes(seniorName)) return;
    const next = [...seniorCalls, seniorName];
    setSeniorCalls(next);
    saveLS('vetri360_senior_calls', next);
  };

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!revForm.college.trim() || !revForm.text.trim()) return;
    const next = [
      {
        id: `rev-${Date.now()}`,
        name: student?.name || 'Student',
        college: revForm.college.trim(),
        year: revForm.year,
        ratings: [...revForm.ratings],
        text: revForm.text.trim(),
        status: 'Pending verification',
        isUser: true,
      },
      ...reviews,
    ];
    setReviews(next);
    saveLS('vetri360_reviews', next);
    setRevForm({ college: '', year: '1st year', ratings: [4, 4, 4, 4], text: '' });
  };

  const handleRequestHostelVisit = (hostelName) => {
    if (hostelVisits.includes(hostelName)) return;
    const next = [...hostelVisits, hostelName];
    setHostelVisits(next);
    saveLS('vetri360_hostel_visits', next);
  };

  const filteredHostels = HOSTELS_DATA.filter(
    (h) =>
      (hostelType === 'All' || h.type === hostelType) &&
      (hostelLoc === 'All' || h.loc === hostelLoc),
  );

  const isCollegeStudent = Boolean(
    student?.isCollegeStudent ||
      student?.college ||
      ['ug', 'pg', 'diploma'].includes((student?.level || '').toLowerCase()),
  );

  return (
    <div className="space-y-6">
      {/* Header + Sub-tabs */}
      <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
          {tr('Practice & Campus Life', 'பயிற்சி & வளாக வாழ்க்கை')}
        </span>
        <h2 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
          {tr('Practice & campus life', 'பயிற்சி & வளாக வாழ்க்கை')}
        </h2>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          {tr(
            'Practice quick mock tests, read student reviews & talk to seniors, find verified hostels, and earn badges.',
            'மாதிரித் தேர்வுகள் எழுதுங்கள், மாணவர் மதிப்புரைகளைப் பாருங்கள், விடுதி தேடுங்கள் மற்றும் புள்ளிகள் பெறுங்கள்.',
          )}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {CAMPUS_TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-brand-900 text-white shadow-xs'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-brand-50'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-accent-400' : 'text-brand-600'}`} />
                <span>{tr(t.label, t.ta)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: MOCK TESTS */}
      {tab === 'mock' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
            {groupLabel && (
              <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-[11px] font-bold text-brand-800">
                <span>12th group:</span>
                <span>{groupLabel}</span>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {visibleMockSets.map((m, idx) => (
                <button
                  key={m.title}
                  type="button"
                  onClick={() => {
                    setMockIdx(idx);
                    setAnswers({});
                    setSubmittedResult(null);
                  }}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    mockIdx === idx
                      ? 'bg-accent-500 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-brand-50'
                  }`}
                >
                  {m.title}
                </button>
              ))}
            </div>

            {submittedResult ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-brand-200 bg-brand-50/60 p-5">
                  <div className="text-xs font-bold uppercase tracking-wider text-brand-700">
                    {submittedResult.set}
                  </div>
                  <div className="mt-1 font-display text-3xl font-extrabold text-brand-900">
                    {submittedResult.score} / {submittedResult.total}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {submittedResult.score === submittedResult.total
                      ? 'Perfect score! +5 practice points earned.'
                      : submittedResult.score >= 3
                        ? 'Good work! Review the questions you missed below.'
                        : 'Keep practising — review the answers below and try again.'}
                  </p>
                </div>

                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white px-4">
                  {currentSet.questions.map((q, qi) => {
                    const ok = submittedResult.ans[qi] === q.answer;
                    return (
                      <div key={q.q} className="flex items-start justify-between gap-3 py-3">
                        <div>
                          <div className="text-sm font-bold text-slate-900">
                            {qi + 1}. {q.q}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500">
                            {ok
                              ? `✓ Correct: ${q.options[q.answer]}`
                              : `✗ Your answer: ${
                                  submittedResult.ans[qi] != null
                                    ? q.options[submittedResult.ans[qi]]
                                    : '—'
                                } · Correct: ${q.options[q.answer]}`}
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            ok
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {ok ? 'Right' : 'Wrong'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setSubmittedResult(null);
                  }}
                  className="rounded-xl bg-brand-900 px-4 py-2 text-xs font-bold text-white hover:bg-brand-800 cursor-pointer"
                >
                  Try again
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitMock} className="mt-5 space-y-5">
                {currentSet.questions.map((q, qi) => (
                  <fieldset
                    key={q.q}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <legend className="px-1 text-sm font-bold text-brand-900">
                      {qi + 1}. {q.q}
                    </legend>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, oi) => (
                        <label
                          key={opt}
                          className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
                            answers[qi] === oi
                              ? 'border-brand-600 bg-brand-50 text-brand-900'
                              : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`q-${qi}`}
                            checked={answers[qi] === oi}
                            onChange={() =>
                              setAnswers((prev) => ({ ...prev, [qi]: oi }))
                            }
                            className="text-accent-500"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}

                <button
                  type="submit"
                  className="rounded-xl bg-accent-500 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-accent-600 cursor-pointer"
                >
                  Submit answers
                </button>
              </form>
            )}
          </div>

          {mockHistory.length > 0 && (
            <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
              <h3 className="font-display text-base font-extrabold text-brand-900">
                My scores
              </h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-4 font-bold">Date</th>
                      <th className="py-2 pr-4 font-bold">Test</th>
                      <th className="py-2 text-right font-bold">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {mockHistory.slice(0, 10).map((r, i) => (
                      <tr key={i}>
                        <td className="py-2 pr-4 text-slate-500">{r.date}</td>
                        <td className="py-2 pr-4 font-semibold text-slate-900">{r.set}</td>
                        <td className="py-2 text-right font-bold text-brand-900">
                          {r.score} / {r.total}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: REVIEWS & SENIORS */}
      {tab === 'reviews' && (
        <div className="space-y-6">
          {/* Talk to a Senior */}
          <div>
            <h3 className="mb-3 font-display text-base font-extrabold text-brand-900">
              {tr('Talk to a senior', 'சீனியருடன் பேசுங்கள்')}
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              {SENIORS_DATA.map((s) => {
                const requested = seniorCalls.includes(s.name);
                return (
                  <div
                    key={s.name}
                    className="flex flex-col justify-between rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
                  >
                    <div>
                      <div className="font-display text-base font-extrabold text-brand-900">
                        {s.name}
                      </div>
                      <p className="mt-1 text-xs font-semibold text-brand-700">
                        {s.course}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {s.college} · from {s.from}
                      </p>
                    </div>
                    <div className="mt-4">
                      {requested ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Call requested
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleRequestSeniorCall(s.name)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-brand-800 cursor-pointer"
                        >
                          <PhoneCall className="h-3.5 w-3.5 text-accent-400" />
                          <span>Request 15-min call</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reviews List */}
          <div>
            <h3 className="mb-3 font-display text-base font-extrabold text-brand-900">
              {tr('Student reviews', 'மாணவர் மதிப்புரைகள்')}
            </h3>
            <div className="space-y-3">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-display text-sm font-extrabold text-brand-900">
                        {r.college}
                      </h4>
                      <span className="text-xs text-slate-500">
                        {r.name} · {r.year}
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        r.status === 'Live'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {REVIEW_LABELS.map((lab, idx) => (
                      <span
                        key={lab}
                        className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-900"
                      >
                        {lab}:{' '}
                        <Star className="h-3 w-3 fill-accent-500 text-accent-500" />
                        {r.ratings?.[idx] ?? 4}/5
                      </span>
                    ))}
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                    {r.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Write a Review (College students only) */}
          {isCollegeStudent && (
            <form
              onSubmit={handleSubmitReview}
              className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm"
            >
              <h3 className="font-display text-base font-extrabold text-brand-900">
                {tr('Write a review of your college', 'உங்கள் கல்லூரி பற்றி எழுதுங்கள்')}
              </h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={revForm.college}
                  onChange={(e) => setRevForm((p) => ({ ...p, college: e.target.value }))}
                  placeholder="College name *"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                />
                <select
                  value={revForm.year}
                  onChange={(e) => setRevForm((p) => ({ ...p, year: e.target.value }))}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
                >
                  {['1st year', '2nd year', '3rd year', 'Final year', 'Alumni'].map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {REVIEW_LABELS.map((lab, idx) => (
                  <div key={lab}>
                    <label className="block text-[11px] font-semibold text-slate-600">
                      {lab}
                    </label>
                    <select
                      value={revForm.ratings[idx]}
                      onChange={(e) => {
                        const next = [...revForm.ratings];
                        next[idx] = Number(e.target.value);
                        setRevForm((p) => ({ ...p, ratings: next }));
                      }}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold outline-none focus:border-brand-500"
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {'★'.repeat(n)} ({n}/5)
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              <textarea
                required
                rows={3}
                value={revForm.text}
                onChange={(e) => setRevForm((p) => ({ ...p, text: e.target.value }))}
                placeholder="Teaching, labs, placement, hostel, food, safety…"
                className="mt-3 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-brand-500"
              />

              <button
                type="submit"
                className="mt-3 rounded-xl bg-accent-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-accent-600 cursor-pointer"
              >
                Submit review
              </button>
            </form>
          )}
        </div>
      )}

      {/* TAB 3: HOSTEL FINDER */}
      {tab === 'hostel' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
            <h3 className="font-display text-base font-extrabold text-brand-900">
              {tr('Hostel & PG finder', 'விடுதி & PG தேடல்')}
            </h3>
            <div className="mt-4 flex flex-wrap gap-4">
              <div className="flex flex-wrap gap-1.5">
                {['All', 'Boys', 'Girls'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setHostelType(t)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                      hostelType === t
                        ? 'bg-brand-900 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-brand-50'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['All', 'Perambalur', 'Trichy', 'Ariyalur', 'Chennai'].map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setHostelLoc(loc)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                      hostelLoc === loc
                        ? 'bg-accent-500 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-brand-50'
                    }`}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredHostels.map((h) => {
              const visited = hostelVisits.includes(h.name);
              return (
                <div
                  key={h.name}
                  className="flex flex-col justify-between rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
                >
                  <div>
                    <span className="inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-800">
                      {h.type} · {h.loc}
                    </span>
                    <h4 className="mt-2.5 font-display text-base font-extrabold text-brand-900">
                      {h.name}
                    </h4>
                    <p className="mt-1 text-xs text-slate-500">
                      {h.near}
                      <br />
                      {h.food}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="font-display text-sm font-extrabold text-brand-900">
                      ₹{h.rent.toLocaleString('en-IN')}
                      <span className="text-xs font-normal text-slate-500"> / mo</span>
                    </span>
                    {visited ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" /> Visit requested
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRequestHostelVisit(h.name)}
                        className="rounded-lg bg-accent-500 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-accent-600 cursor-pointer"
                      >
                        Request visit
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
