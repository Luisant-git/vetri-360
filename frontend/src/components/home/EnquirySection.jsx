import { useState } from 'react';
import { Phone, CheckCircle2, Send } from 'lucide-react';
import { CLASS_LEVELS, SERVICE_OPTIONS } from '../../data/landingData';
import SectionHeader from '../common/SectionHeader';

const INITIAL_FORM = {
  studentName: '',
  mobile: '',
  city: '',
  classLevel: '',
  service: '',
};

export default function EnquirySection() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setForm(INITIAL_FORM);
  };

  return (
    <section id="enquire" className="bg-brand-50/70 py-20 sm:py-24">
      <div className="grid w-full items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-14 xl:px-20">
        {/* Left Info */}
        <div className="lg:col-span-5">
          <SectionHeader
            eyebrow="Free First Session"
            title="Tell us about the student"
            description="We will call you to confirm a convenient time. Your first 1-on-1 counselling session is completely free."
            align="left"
          />

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="tel:+919629014099"
              className="inline-flex items-center gap-2.5 rounded-xl border border-brand-200 bg-white px-4 py-3 text-sm font-bold text-brand-900 shadow-sm transition hover:border-accent-500 hover:text-accent-600"
            >
              <Phone className="h-4 w-4 text-accent-500" />
              <span>96290 14099</span>
            </a>
            <a
              href="tel:+919952324277"
              className="inline-flex items-center gap-2.5 rounded-xl border border-brand-200 bg-white px-4 py-3 text-sm font-bold text-brand-900 shadow-sm transition hover:border-accent-500 hover:text-accent-600"
            >
              <Phone className="h-4 w-4 text-accent-500" />
              <span>99523 24277</span>
            </a>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-brand-100 bg-white p-6 shadow-xl shadow-brand-900/5 sm:p-8"
          >
            {submitted && (
              <div
                role="status"
                className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                <span>
                  Thank you! Your enquiry is received — our counsellor will call
                  you shortly.
                </span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Student Name *
                </span>
                <input
                  type="text"
                  name="studentName"
                  required
                  value={form.studentName}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-sm text-slate-900 outline-none transition focus:border-brand-700 focus:bg-white focus:ring-3 focus:ring-brand-500/15"
                />
              </label>

              <label className="block">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Mobile Number *
                </span>
                <input
                  type="tel"
                  name="mobile"
                  required
                  value={form.mobile}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-sm text-slate-900 outline-none transition focus:border-brand-700 focus:bg-white focus:ring-3 focus:ring-brand-500/15"
                />
              </label>

              <label className="block">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  City / District
                </span>
                <input
                  type="text"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="e.g. Perambalur, Chennai"
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-sm text-slate-900 outline-none transition focus:border-brand-700 focus:bg-white focus:ring-3 focus:ring-brand-500/15"
                />
              </label>

              <label className="block">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Class / Level
                </span>
                <select
                  name="classLevel"
                  value={form.classLevel}
                  onChange={handleChange}
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-sm text-slate-900 outline-none transition focus:border-brand-700 focus:bg-white focus:ring-3 focus:ring-brand-500/15"
                >
                  <option value="">Select class / level</option>
                  {CLASS_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Interested In
                </span>
                <select
                  name="service"
                  value={form.service}
                  onChange={handleChange}
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 text-sm text-slate-900 outline-none transition focus:border-brand-700 focus:bg-white focus:ring-3 focus:ring-brand-500/15"
                >
                  <option value="">Choose a service</option>
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <button
              type="submit"
              className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-500 to-accent-600 px-6 text-sm font-bold text-white shadow-lg shadow-accent-500/25 transition hover:-translate-y-0.5 hover:shadow-xl cursor-pointer sm:w-auto"
            >
              <Send className="h-4 w-4" />
              <span>Send Enquiry</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
