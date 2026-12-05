import { useState } from 'react';
import { Calendar, Phone, Trash2 } from 'lucide-react';
import {
  SESSION_MODES,
  SESSION_TYPES,
  TIME_SLOTS,
} from '../../data/bookSessionData';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';

const BOOKINGS_KEY = 'vetri360_bookings';

function loadBookings() {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveBookings(list) {
  try {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

function createInitialForm(student, today) {
  return {
    date: today,
    timeSlot: TIME_SLOTS[0],
    sessionType: SESSION_TYPES[0].type,
    mode: SESSION_TYPES[0].defaultMode,
    studentName: student?.name || '',
    phone: '',
    notes: '',
  };
}

export default function BookSessionView({ student }) {
  const { tr } = useLang();
  const { showToast } = useToast();
  const today = getTodayISO();

  const [bookings, setBookings] = useState(loadBookings);
  const [form, setForm] = useState(() => createInitialForm(student, today));
  const [error, setError] = useState('');

  const selectedSession =
    SESSION_TYPES.find((s) => s.type === form.sessionType) || SESSION_TYPES[0];

  const handleSessionTypeChange = (nextType) => {
    const meta = SESSION_TYPES.find((s) => s.type === nextType);
    setForm((prev) => ({
      ...prev,
      sessionType: nextType,
      mode: meta?.defaultMode || prev.mode,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const name = form.studentName.trim();
    const phone = form.phone.trim();
    if (!name || !phone) {
      setError(
        tr(
          'Name and phone / WhatsApp number are required.',
          'பெயர் மற்றும் தொலைபேசி / வாட்ஸ்அப் எண் அவசியம்.',
        ),
      );
      return;
    }

    const nextBooking = {
      id: `bk-${Date.now()}`,
      date: form.date || today,
      timeSlot: form.timeSlot,
      sessionType: form.sessionType,
      mode: form.mode,
      studentName: name,
      phone,
      notes: form.notes.trim(),
      fee: selectedSession.fee,
      durationMin: selectedSession.durationMin,
      status: 'Pending',
      createdAt: today,
    };

    const updated = [nextBooking, ...bookings];
    setBookings(updated);
    saveBookings(updated);
    setForm(createInitialForm(student, today));
    showToast(
      tr(
        'Booking requested! A Vetri360 counsellor will confirm by phone.',
        'முன்பதிவு அனுப்பப்பட்டது! Vetri360 ஆலோசகர் தொலைபேசியில் உறுதிப்படுத்துவார்.',
      ),
    );
  };

  const handleCancelBooking = (id) => {
    const updated = bookings.filter((b) => b.id !== id);
    setBookings(updated);
    saveBookings(updated);
    showToast(tr('Booking cancelled', 'முன்பதிவு ரத்து செய்யப்பட்டது'), 'info');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
        <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
          <Calendar className="h-3.5 w-3.5" />
          <span>{tr('Counselling appointment', 'ஆலோசனை நேரம்')}</span>
        </div>
        <h2 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
          {tr('Book a counselling session', 'ஆலோசனை நேரத்தை முன்பதிவு செய்யுங்கள்')}
        </h2>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          {tr(
            'Pick a slot. A Vetri360 counsellor will confirm by phone.',
            'ஒரு நேரத்தைத் தேர்ந்தெடுக்கவும். Vetri360 ஆலோசகர் தொலைபேசியில் உறுதிப்படுத்துவார்.',
          )}
        </p>
      </div>

      {/* Booking Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block text-xs font-bold text-slate-700">
            {tr('Date', 'தேதி')}
            <input
              type="date"
              min={today}
              value={form.date}
              onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-brand-500 focus:bg-white"
            />
          </label>

          <label className="block text-xs font-bold text-slate-700">
            {tr('Time slot', 'நேர இடைவெளி')}
            <select
              value={form.timeSlot}
              onChange={(e) => setForm((p) => ({ ...p, timeSlot: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-brand-500 focus:bg-white"
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-bold text-slate-700">
            {tr('Session type', 'அமர்வு வகை')}
            <select
              value={form.sessionType}
              onChange={(e) => handleSessionTypeChange(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-brand-500 focus:bg-white"
            >
              {SESSION_TYPES.map((s) => (
                <option key={s.type} value={s.type}>
                  {s.type}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-bold text-slate-700">
            {tr('Mode', 'முறை')}
            <select
              value={form.mode}
              onChange={(e) => setForm((p) => ({ ...p, mode: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-brand-500 focus:bg-white"
            >
              {SESSION_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-bold text-slate-700">
            {tr('Your name', 'உங்கள் பெயர்')} *
            <input
              type="text"
              value={form.studentName}
              onChange={(e) => setForm((p) => ({ ...p, studentName: e.target.value }))}
              placeholder="e.g. Kavya S"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-brand-500 focus:bg-white"
            />
          </label>

          <label className="block text-xs font-bold text-slate-700">
            {tr('Phone / WhatsApp', 'தொலைபேசி / வாட்ஸ்அப்')} *
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="e.g. 98765 43210"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-brand-500 focus:bg-white"
            />
          </label>

          <label className="block text-xs font-bold text-slate-700 sm:col-span-2 lg:col-span-3">
            {tr('Notes', 'குறிப்புகள்')}
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder={tr(
                'Share your 12th group, target exams, or questions for the counsellor...',
                'உங்கள் 12ம் வகுப்பு பிரிவு, தேர்வு இலக்குகள் அல்லது கேள்விகளைப் பகிரவும்...',
              )}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 outline-none focus:border-brand-500 focus:bg-white"
            />
          </label>
        </div>

        {error && (
          <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <div className="mt-5">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-accent-500 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-accent-600 cursor-pointer"
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>{tr('Request booking', 'முன்பதிவு கோருங்கள்')}</span>
          </button>
        </div>
      </form>

      {/* Bookings created */}
      <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
        <h3 className="font-display text-base font-extrabold text-brand-900">
          {tr('Bookings you created', 'நீங்கள் செய்த முன்பதிவுகள்')}
        </h3>

        {bookings.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">
            {tr('None yet.', 'இன்னும் எதுவும் இல்லை.')}
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div>
                  <div className="text-sm font-bold text-brand-900">
                    {b.sessionType}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span>{b.studentName}</span>
                    <span>·</span>
                    <span>{b.mode}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3 w-3 text-slate-400" />
                      {b.phone}
                    </span>
                  </div>
                  {b.notes && (
                    <p className="mt-1 text-[11px] text-slate-500">{b.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700">
                    {b.date} · {b.timeSlot}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      b.status === 'Pending'
                        ? 'bg-amber-50 text-amber-700'
                        : b.status === 'Cancelled'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {b.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCancelBooking(b.id)}
                    title={tr('Cancel booking', 'முன்பதிவை ரத்து செய்')}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
