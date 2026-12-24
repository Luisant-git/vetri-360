import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Phone, X } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { useLang } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import {
  DUMMY_LOGIN_ACCOUNTS,
  DUMMY_STUDENT_REGISTER,
  MENTOR_LOGIN_ACCOUNTS,
} from '../data/dummyStudentData';
import { INITIAL_AGENTS, SEED_STUDENTS } from '../data/adminData';
import {
  MOBILE_NUMBER_TYPES,
  generateUniqueStudentId,
  validateStudentMobile,
} from '../utils/studentRegistration';
import {
  EDUCATION_LEVELS,
  STAGE_COURSE_OPTIONS,
  STAGE_FIELD_LABELS,
} from '../data/forYouData';

const WELCOME_POINTS = [
  {
    title: 'Real cut-off data',
    description:
      'TNEA & TN medical 2023–2026, by college, branch and community.',
  },
  {
    title: 'AI counsellor in Tamil',
    description: 'Ask by text or voice. Yazhini answers in Tamil and English.',
  },
  {
    title: 'Fees & scholarships',
    description:
      '234 college fee structures and 67 scholarships, filtered for you.',
  },
];

const COMMUNITIES = ['OC', 'BC', 'BCM', 'MBC', 'SC', 'SCA', 'ST'];
const GENDERS = ['Male', 'Female', 'Others'];

const ROLES = [
  {
    id: 'student',
    label: 'Student',
    description: 'Plan courses, colleges and scholarships',
  },
  {
    id: 'team',
    label: 'Team',
    description: 'Leads, admissions and follow-ups',
  },
  {
    id: 'admin',
    label: 'Admin',
    description: 'Mentors, payments and reports',
  },
];

function inferGroupFromCourse(educationLevel, course) {
  const c = (course || '').toLowerCase();
  if (!c) return '';
  if (educationLevel === 'UG') {
    if (c.includes('m.e') || c.includes('m.tech')) return 'mtech';
    if (c.includes('mba')) return 'mba';
    if (c.includes('mca')) return 'mca';
    if (c.includes('m.sc')) return 'msc';
    if (c.includes('llm')) return 'llm';
    if (c.includes('m.com')) return 'commerce';
    return 'engineering';
  }
  if (educationLevel === 'Diploma') {
    if (c.includes('nursing')) return 'nursing';
    if (c.includes('pharm')) return 'pharmacy';
    if (c.includes('computer') || c.includes('it')) return 'cse';
    return 'mechanical';
  }
  if (c.includes('bio-maths')) return 'bm';
  if (c.includes('pure science') || c.includes('mbbs') || c.includes('ayush') || c.includes('nursing') || c.includes('agri')) return 'bm';
  if (c.includes('computer') || c.includes('b.e') || c.includes('b.tech') || c.includes('bca')) return 'cs';
  if (c.includes('commerce') || c.includes('b.com') || c.includes('bba')) return 'com';
  if (c.includes('arts') || c.includes('llb') || c.includes('arch')) return 'arts';
  if (c.includes('diploma')) return 'voc';
  return '';
}

const INITIAL_FORM = {
  name: '',
  educationLevel: '',
  group: '',
  dob: '',
  birthTime: '',
  birthPlace: '',
  referredBy: '',
  community: '',
  gender: '',
  mobileNumber: '',
  mobileNumberType: 'STUDENT',
  email: '',
  password: '',
};

export default function AuthPlaceholderPage({ mode = 'register' }) {
  const { t } = useLang();
  const { showToast } = useToast();
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlRefCode = (
    searchParams.get('ref') ||
    searchParams.get('mentor') ||
    searchParams.get('agent') ||
    ''
  ).trim();
  const resolvedReferrer = (() => {
    if (!urlRefCode) return { label: 'Admin (Direct)', isMentorLink: false };
    try {
      const raw = localStorage.getItem('vetri360_agents');
      const list = raw ? JSON.parse(raw) : INITIAL_AGENTS;
      const match = list.find(
        (m) =>
          m.id?.toLowerCase() === urlRefCode.toLowerCase() ||
          m.name?.toLowerCase() === urlRefCode.toLowerCase(),
      );
      if (match) {
        return { label: `${match.name} / ${match.id}`, isMentorLink: true };
      }
    } catch {
      // ignore storage errors
    }
    return { label: urlRefCode, isMentorLink: true };
  })();
  const [role, setRole] = useState('student');
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdName, setCreatedName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    setShowPassword(false);
    if (isRegister) {
      setForm(INITIAL_FORM);
    } else {
      const demo = DUMMY_LOGIN_ACCOUNTS[role] || DUMMY_LOGIN_ACCOUNTS.student;
      setForm({
        ...INITIAL_FORM,
        email: demo.email,
        password: demo.password,
      });
    }
    setError('');
    setSubmitted(false);
    setShowSuccessModal(false);
  }, [mode, isRegister, role]);

  const handleFillTestData = () => {
    setError('');
    setSubmitted(false);
    if (isRegister) {
      setForm({ ...DUMMY_STUDENT_REGISTER });
      return;
    }
    const demo = DUMMY_LOGIN_ACCOUNTS[role] || DUMMY_LOGIN_ACCOUNTS.student;
    setForm((prev) => ({
      ...prev,
      email: demo.email,
      password: demo.password,
    }));
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (error) setError('');
    if (submitted) setSubmitted(false);
  };

  const failValidation = (msg) => {
    setSubmitted(false);
    setError(msg);
    showToast(msg, 'error');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const email = form.email.trim().toLowerCase();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (isRegister) {
      if (form.name.trim().length < 2) {
        failValidation('Please enter your full name (at least 2 characters).');
        return;
      }
      if (!form.educationLevel) {
        failValidation('Please select your completed education level.');
        return;
      }
      const mobileCheck = validateStudentMobile(
        form.mobileNumber,
        form.mobileNumberType,
      );
      if (!mobileCheck.valid) {
        failValidation(mobileCheck.error);
        return;
      }
      if (!emailValid) {
        failValidation('Please enter a valid email address.');
        return;
      }
      if (!form.password || form.password.length < 6) {
        failValidation('Password must be at least 6 characters.');
        return;
      }

      try {
        const profilesRaw = localStorage.getItem('vetri360_profiles');
        const profiles = profilesRaw ? JSON.parse(profilesRaw) : {};
        if (profiles[email]) {
          failValidation('This email is already registered. Please log in.');
          return;
        }

        const resolvedGroup =
          form.group || inferGroupFromCourse(form.educationLevel, form.course);

        const studentId = generateUniqueStudentId([
          ...SEED_STUDENTS,
          ...Object.values(profiles),
        ]);

        const profile = {
          studentId,
          name: form.name.trim(),
          educationLevel: form.educationLevel,
          group: resolvedGroup,
          course: form.course,
          dob: form.dob,
          birthTime: form.birthTime,
          birthPlace: form.birthPlace.trim(),
          referredBy: resolvedReferrer.label,
          community: form.community,
          gender: form.gender,
          mobileNumber: mobileCheck.normalized,
          mobileNumberType: form.mobileNumberType,
          email,
          registeredAt: new Date().toISOString().slice(0, 10),
          role: 'student',
        };
        localStorage.setItem('vetri360_student', JSON.stringify(profile));
        profiles[email] = { ...profile, password: form.password };
        localStorage.setItem('vetri360_profiles', JSON.stringify(profiles));
      } catch {
        // ignore storage errors
      }
      setError('');
      setSubmitted(true);
      setCreatedName(form.name.trim());
      setForm(INITIAL_FORM);
      setShowSuccessModal(true);
      showToast('Student account created!');
      return;
    }

    if (!emailValid) {
      failValidation('Please enter a valid email address.');
      return;
    }
    if (!form.password) {
      failValidation('Please enter your password.');
      return;
    }

    const demoAccount = DUMMY_LOGIN_ACCOUNTS[role];

    if (role === 'team' || role === 'admin') {
      let matchedAccount =
        demoAccount && email === demoAccount.email.toLowerCase()
          ? demoAccount
          : null;

      if (!matchedAccount && role === 'team') {
        if (MENTOR_LOGIN_ACCOUNTS[email]) {
          matchedAccount = MENTOR_LOGIN_ACCOUNTS[email];
        }
      }

      if (!matchedAccount && role === 'team') {
        try {
          const raw = localStorage.getItem('vetri360_team_accounts');
          const customTeam = raw ? JSON.parse(raw) : {};
          if (customTeam[email]) {
            matchedAccount = customTeam[email];
          }
        } catch {
          // ignore storage errors
        }
      }

      if (!matchedAccount) {
        failValidation(`No ${role} account found for this email.`);
        return;
      }
      if (form.password !== matchedAccount.password) {
        failValidation('Incorrect password. Please try again.');
        return;
      }
      try {
        const profilePayload = matchedAccount.profile || {
          name: matchedAccount.name,
          email: matchedAccount.email,
          area: matchedAccount.area,
        };
        localStorage.setItem(
          'vetri360_student',
          JSON.stringify({ ...profilePayload, role }),
        );
      } catch {
        // ignore storage errors
      }
      setError('');
      setSubmitted(true);
      showToast(`Signed in as ${role}`);
      navigate('/dashboard');
      return;
    }

    try {
      const profilesRaw = localStorage.getItem('vetri360_profiles');
      const profiles = profilesRaw ? JSON.parse(profilesRaw) : {};
      const registeredProfile = profiles[email];
      const isDemoStudent =
        demoAccount && demoAccount.email.toLowerCase() === email;

      if (!registeredProfile && !isDemoStudent) {
        failValidation('Email is not registered. Please create an account first.');
        return;
      }

      if (registeredProfile) {
        if (
          registeredProfile.password &&
          form.password !== registeredProfile.password
        ) {
          failValidation('Incorrect password. Please try again.');
          return;
        }
        const { password: _pw, ...safeProfile } = registeredProfile;
        localStorage.setItem(
          'vetri360_student',
          JSON.stringify({ ...safeProfile, role: 'student' }),
        );
      } else if (isDemoStudent) {
        if (form.password !== demoAccount.password) {
          failValidation('Incorrect password. Please try again.');
          return;
        }
        localStorage.setItem(
          'vetri360_student',
          JSON.stringify({ ...demoAccount.profile, role: 'student' }),
        );
      }
    } catch {
      // ignore storage errors
    }
    setError('');
    setSubmitted(true);
    showToast('Signed in as student');
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8FF]">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-brand-100 bg-white shadow-xl shadow-brand-900/5 lg:grid-cols-12">
          {/* Left Welcome / Overview Panel */}
          <aside className="relative flex flex-col justify-between bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 p-8 text-white lg:col-span-5 lg:p-10">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-brand-100">
                <span className="h-2 w-2 rounded-full bg-accent-500" />
                Vetri360
              </span>

              <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-white">
                {t('Your success, 360°')}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-brand-100/85">
                {t('One login for students, counsellors and partner mentors.')}
              </p>

              <ul className="mt-8 space-y-5">
                {WELCOME_POINTS.map((point) => (
                  <li key={point.title} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent-400" />
                    <div>
                      <div className="font-display text-sm font-bold text-white">
                        {t(point.title)}
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-brand-100/80">
                        {t(point.description)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 border-t border-white/10 pt-5">
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-xs font-semibold text-brand-100/85 transition hover:text-accent-400"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{t('Back to Home Page')}</span>
              </Link>
            </div>
          </aside>

          {/* Right Form Panel */}
          <section className="p-7 sm:p-10 lg:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-brand-900 sm:text-3xl">
                  {isRegister ? t('Create student account') : t('Welcome back')}
                </h1>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {isRegister
                    ? t('Register in a minute. Your 12th group helps us show the right courses.')
                    : t('Log in to continue to your dashboard.')}
                </p>
              </div>
              <button
                type="button"
                onClick={handleFillTestData}
                className="rounded-xl border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-800 transition hover:bg-brand-100 cursor-pointer"
              >
                {isRegister ? 'Fill Test Student' : 'Fill Test Login'}
              </button>
            </div>

            {!isRegister && (
              <div
                className="mt-6 grid grid-cols-3 gap-2.5"
                role="group"
                aria-label="Role"
              >
                {ROLES.map((item) => {
                  const active = role === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setRole(item.id);
                        setError('');
                        setSubmitted(false);
                      }}
                      aria-pressed={active}
                      className={`rounded-xl border p-3 text-left transition ${active
                        ? 'border-brand-600 bg-brand-50 ring-1 ring-brand-600'
                        : 'border-slate-200 bg-white hover:border-brand-200'
                        }`}
                    >
                      <div className="font-display text-sm font-bold text-brand-900">
                        {item.label}
                      </div>
                      <div className="mt-0.5 text-[11px] leading-snug text-slate-500">
                        {item.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              {isRegister && (
                <>
                  <div>
                    <label
                      htmlFor="reg-name"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Name *
                    </label>
                    <input
                      id="reg-name"
                      name="name"
                      type="text"
                      required
                      value={form.name}
                      onChange={handleChange('name')}
                      placeholder="Student full name"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                    />
                  </div>

                  {/* Mobile Number & Owner Type */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="reg-mobile"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Mobile Number *
                      </label>
                      <input
                        id="reg-mobile"
                        name="mobileNumber"
                        type="tel"
                        inputMode="numeric"
                        required
                        maxLength={14}
                        value={form.mobileNumber}
                        onChange={handleChange('mobileNumber')}
                        placeholder="10-digit Indian mobile number"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="reg-mobile-type"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Mobile Number Type *
                      </label>
                      <select
                        id="reg-mobile-type"
                        name="mobileNumberType"
                        required
                        value={form.mobileNumberType}
                        onChange={handleChange('mobileNumberType')}
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                      >
                        {MOBILE_NUMBER_TYPES.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <p className="-mt-2 text-[11px] text-slate-500 sm:col-span-2">
                      Students without a personal phone can enter their parent&apos;s or guardian&apos;s mobile number.
                    </p>
                  </div>

                  {/* Educational Details */}
                  <div className="rounded-2xl border border-brand-100 bg-brand-50/40 p-4 space-y-3.5">
                    <div className="text-xs font-bold uppercase tracking-wider text-brand-800">
                      Educational details
                    </div>

                    <div>
                      <label
                        htmlFor="reg-education-level"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Completed education level *
                      </label>
                      <select
                        id="reg-education-level"
                        name="educationLevel"
                        required
                        value={form.educationLevel}
                        onChange={(e) => {
                          setError('');
                          setForm((prev) => ({
                            ...prev,
                            educationLevel: e.target.value,
                            course: '',
                          }));
                        }}
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                      >
                        <option value="">Select completed level…</option>
                        {EDUCATION_LEVELS.map((level) => (
                          <option key={level.value} value={level.value}>
                            {level.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {form.educationLevel && (
                      <div>
                        <label
                          htmlFor="reg-course"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          {STAGE_FIELD_LABELS[form.educationLevel]?.courseLabel ||
                            'Interested course'}
                        </label>
                        <select
                          id="reg-course"
                          name="course"
                          value={form.course}
                          onChange={handleChange('course')}
                          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                        >
                          <option value="">Select interested course…</option>
                          {(STAGE_COURSE_OPTIONS[form.educationLevel] || []).map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="reg-community"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          Community
                        </label>
                        <select
                          id="reg-community"
                          name="com"
                          value={form.community}
                          onChange={handleChange('community')}
                          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                        >
                          <option value="">Prefer not to say</option>
                          {COMMUNITIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="reg-gender"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          Gender
                        </label>
                        <select
                          id="reg-gender"
                          name="gen"
                          value={form.gender}
                          onChange={handleChange('gender')}
                          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                        >
                          <option value="">Prefer not to say</option>
                          {GENDERS.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Astrological Details */}
                  <div className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-4 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-accent-600">
                        Astrological details
                      </span>
                      <span className="text-[11px] text-slate-500">
                        For astrological career guidance
                      </span>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="reg-dob"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          Date of birth
                        </label>
                        <input
                          id="reg-dob"
                          name="dob"
                          type="date"
                          value={form.dob}
                          onChange={handleChange('dob')}
                          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="reg-birth-time"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          Time of birth
                        </label>
                        <input
                          id="reg-birth-time"
                          name="birthTime"
                          type="time"
                          value={form.birthTime}
                          onChange={handleChange('birthTime')}
                          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="reg-birth-place"
                          className="block text-xs font-semibold text-slate-700"
                        >
                          Birth place
                        </label>
                        <input
                          id="reg-birth-place"
                          name="birthPlace"
                          type="text"
                          value={form.birthPlace}
                          onChange={handleChange('birthPlace')}
                          placeholder="e.g. Perambalur"
                          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                        />
                      </div>
                    </div>
                  </div>

                  {resolvedReferrer.isMentorLink && (
                    <div className="rounded-xl border border-brand-200 bg-brand-50/70 px-3.5 py-2 text-xs font-semibold text-brand-900">
                      Registering under Mentor:{' '}
                      <span className="font-extrabold">{resolvedReferrer.label}</span>
                    </div>
                  )}
                </>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Email *
                </label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  value={form.email}
                  onChange={handleChange('email')}
                  placeholder="student@example.com"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Password *
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="auth-password"
                    name="pw"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={
                      isRegister ? 'new-password' : 'current-password'
                    }
                    value={form.password}
                    onChange={handleChange('password')}
                    placeholder="Enter password"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-3.5 pr-10 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {error}
                </div>
              )}

              {submitted && (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
                >
                  {isRegister
                    ? `Welcome${form.name ? `, ${form.name}` : ''}! Your student profile details are captured.`
                    : `Signed in as ${role}. Dashboard integration is ready to connect.`}
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-accent-500 px-5 py-3 text-sm font-bold text-white shadow-md shadow-accent-500/20 transition hover:bg-accent-600"
              >
                {isRegister ? t('Create account') : t('Log in')}
              </button>

              {!isRegister && (
                <div className="rounded-xl border border-brand-100 bg-brand-50/60 px-3.5 py-2.5 text-center text-xs text-slate-600">
                  <span className="font-bold capitalize text-brand-900">{role} demo:</span>{' '}
                  <span className="font-mono text-brand-800">
                    {(DUMMY_LOGIN_ACCOUNTS[role] || DUMMY_LOGIN_ACCOUNTS.student).email}
                  </span>{' '}
                  ·{' '}
                  <span className="font-mono text-brand-800">
                    {(DUMMY_LOGIN_ACCOUNTS[role] || DUMMY_LOGIN_ACCOUNTS.student).password}
                  </span>
                </div>
              )}
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-5 text-xs text-slate-600">
              <div>
                {isRegister
                  ? t('Already have an account? ')
                  : t('New student? ')}
                <Link
                  to={isRegister ? '/login' : '/register'}
                  className="font-bold text-brand-700 underline-offset-4 hover:text-accent-600 hover:underline"
                >
                  {isRegister ? t('Log in') : t('Create an account')}
                </Link>
              </div>

              <div className="inline-flex items-center gap-1.5 text-slate-500">
                <Phone className="h-3.5 w-3.5 text-accent-500" />
                <span>{t('Need help?')}</span>
                <a
                  href="tel:+919629014099"
                  className="font-semibold text-brand-900 hover:text-accent-600"
                >
                  96290 14099
                </a>
                <span>·</span>
                <a
                  href="tel:+919952324277"
                  className="font-semibold text-brand-900 hover:text-accent-600"
                >
                  99523 24277
                </a>
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />

      {showSuccessModal && isRegister && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="account-created-title"
        >
          <div className="relative w-full max-w-md rounded-3xl border border-brand-100 bg-white p-7 text-center shadow-2xl">
            <button
              type="button"
              onClick={() => setShowSuccessModal(false)}
              aria-label="Close popup"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <h2
              id="account-created-title"
              className="mt-4 font-display text-2xl font-extrabold text-brand-900"
            >
              {t('Account Created!')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Welcome to Vetri360{createdName ? `, ${createdName}` : ''}. Your
              student profile has been created successfully.
            </p>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => {
                  setShowSuccessModal(false);
                  navigate('/dashboard');
                }}
                className="w-full rounded-xl bg-accent-500 px-5 py-3 text-sm font-bold text-white shadow-md shadow-accent-500/20 transition hover:bg-accent-600"
              >
                {t('Open Student Dashboard')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
