import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  MessageSquare,
  Compass,
  GraduationCap,
  Award,
  Calendar,
  Star,
  Briefcase,
  Users,
  Pencil,
  X,
  Trophy,
  Code2,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import ForYouView from '../components/dashboard/ForYouView';
import AskVetriAiView from '../components/dashboard/AskVetriAiView';
import AstrologyView from '../components/dashboard/AstrologyView';
import AdmissionJourneyView from '../components/dashboard/AdmissionJourneyView';
import MentorshipView from '../components/dashboard/MentorshipView';
import FundingView from '../components/dashboard/FundingView';
import CampusLifeView from '../components/dashboard/CampusLifeView';
import LearnView from '../components/dashboard/LearnView';
import JobsView from '../components/dashboard/JobsView';
import BookSessionView from '../components/dashboard/BookSessionView';
import AdminTeamDashboardView from '../components/dashboard/AdminTeamDashboardView';
import heroChibiRobot from '../assets/hero-chibi-robot.png';
import { useLang } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import {
  COMMUNITIES,
  COURSES,
  GENDERS,
  getEducationLevelLabel,
  getForYouData,
  getGroupOrBranchLabel,
  GROUP_LABELS,
} from '../data/forYouData';
import { DOCUMENT_LISTS } from '../data/journeyData';

const EDUCATION_LEVELS = [
  { value: '10th', label: 'Completed 10th' },
  { value: '11th', label: 'Completed 11th' },
  { value: '12th', label: 'Completed 12th' },
  { value: 'Diploma', label: 'Completed Diploma' },
  { value: 'UG', label: 'Completed / Studying UG' },
  { value: 'PG', label: 'Completed / Studying PG' },
];

const PROFILE_STAGE_OPTIONS = {
  '10th': [
    ['bm', '11th / integrated – Biology + Maths (PCMB)'],
    ['cs', '11th / integrated – Computer Science + Maths'],
    ['ps', '11th / integrated – Pure Science (PCB)'],
    ['com', '11th / integrated – Commerce'],
    ['arts', '11th / integrated – Arts / Humanities'],
    ['voc', '11th / integrated – Vocational'],
  ],
  '11th': [
    ['bm', '12th – Biology + Maths (PCMB)'],
    ['cs', '12th – Computer Science + Maths'],
    ['ps', '12th – Pure Science (PCB)'],
    ['com', '12th – Commerce with Maths'],
    ['comnm', '12th – Commerce without Maths'],
    ['arts', '12th – Arts / Humanities'],
    ['voc', '12th – Vocational'],
  ],
  '12th': [
    ['bm', 'Biology – Maths (PCMB)'],
    ['cs', 'Computer Science – Maths'],
    ['ps', 'Pure Science (PCB, no Maths)'],
    ['com', 'Commerce with Maths / Business Maths'],
    ['comnm', 'Commerce without Maths'],
    ['arts', 'Arts / Humanities'],
    ['voc', 'Vocational'],
  ],
  Diploma: [
    ['civil', 'Civil Engineering'],
    ['mechanical', 'Mechanical Engineering'],
    ['eee', 'Electrical & Electronics Engineering'],
    ['ece', 'Electronics & Communication Engineering'],
    ['cse', 'Computer Engineering / IT'],
    ['mechatronics', 'Mechatronics'],
    ['nursing', 'Nursing'],
    ['pharmacy', 'Pharmacy'],
  ],
  UG: [
    ['engineering', 'Engineering / Technology'],
    ['medical', 'Medical / Allied Health'],
    ['science', 'Science'],
    ['commerce', 'Commerce / Management'],
    ['arts', 'Arts / Humanities'],
    ['law', 'Law'],
  ],
  PG: [
    ['mtech', 'M.E / M.Tech'],
    ['msc', 'M.Sc'],
    ['mba', 'MBA / Management'],
    ['mca', 'MCA'],
    ['ma', 'MA / Humanities'],
    ['llm', 'LLM / Law'],
  ],
};

const SIDEBAR_HUBS = [
  { id: 'home', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'foryou', label: 'For you (my group)', icon: GraduationCap },
  { id: 'ask', label: 'Ask Vetri360 AI', icon: MessageSquare },
  { id: 'jothidam', label: 'Astrological guidance', icon: Star },
  { id: 'journey', label: 'My admission journey', icon: Compass },
  { id: 'mentorship', label: 'Career mentorship', icon: Users },
  { id: 'campus', label: 'Practice & campus life', icon: Trophy },
  { id: 'funding', label: 'Scholarships & exams', icon: Award },
  { id: 'learn', label: 'Pro courses & events', icon: Code2 },
  { id: 'jobs', label: 'Internships & jobs', icon: Briefcase },
  { id: 'book', label: 'Book a session', icon: Calendar },
];

const DASHBOARD_CARDS = [
  {
    id: 'ask',
    title: 'Ask Vetri360 AI',
    description:
      'One chat for everything: cut-offs, fees, scholarships, exams, careers (Tamil / English).',
    icon: MessageSquare,
  },
  {
    id: 'journey',
    title: 'My admission journey',
    description:
      'Real TNEA & medical cut-offs 2023–26, predictor, tracker, documents, alerts.',
    icon: Compass,
  },
  {
    id: 'mentorship',
    title: 'Career mentorship',
    description:
      'Connect with mentors and explore guided career pathways.',
    icon: Users,
  },
  {
    id: 'foryou',
    title: 'Admission finder',
    description: 'Course match, cut-off, scholarships, exams, colleges.',
    icon: GraduationCap,
  },
  {
    id: 'funding',
    title: 'Scholarships & exams',
    description: 'Scholarship eligibility, entrance exam dates and portals.',
    icon: Award,
  },
  {
    id: 'jothidam',
    title: 'Astrological career guidance',
    description:
      'Birth-chart based educational and career stream alignment.',
    icon: Sparkles,
  },
  {
    id: 'campus',
    title: 'Practice & campus life',
    description:
      'Group-based mock tests, student reviews & seniors, and hostel finder.',
    icon: Trophy,
  },
  {
    id: 'jobs',
    title: 'Internships & jobs',
    description: 'Job updates and job support.',
    icon: Briefcase,
  },
  {
    id: 'book',
    title: 'Book a session',
    description: 'Schedule a 1-on-1 counselling slot with a Vetri360 counsellor.',
    icon: Calendar,
  },
];

function getStoredStudent() {
  try {
    const raw = localStorage.getItem('vetri360_student');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getTimeGreeting(tr) {
  const hour = new Date().getHours();
  if (hour < 12) return tr('Good morning', 'காலை வணக்கம்');
  if (hour < 17) return tr('Good afternoon', 'மதிய வணக்கம்');
  return tr('Good evening', 'மாலை வணக்கம்');
}

export default function StudentDashboardPage() {
  const { tr, t } = useLang();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { hub: urlHub } = useParams();
  const [student, setStudent] = useState(() => getStoredStudent());
  const validStudentHubs = new Set(SIDEBAR_HUBS.map((h) => h.id));
  const activeHub = urlHub && validStudentHubs.has(urlHub) ? urlHub : 'home';
  const setActiveHub = (nextHub) => {
    navigate(nextHub === 'home' ? '/dashboard' : `/dashboard/${nextHub}`);
  };
  const [editingGroup, setEditingGroup] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState({});

  const studentName = student?.name || 'Student';
  const studentEmail = student?.email || 'student@vetri360.in';
  const hasGroup = Boolean(student?.group);
  const groupLabel = hasGroup
    ? getGroupOrBranchLabel(student?.educationLevel, student?.group)
    : '';

  const saveStudent = (updated) => {
    setStudent(updated);
    try {
      localStorage.setItem('vetri360_student', JSON.stringify(updated));
      if (updated.email) {
        const profilesRaw = localStorage.getItem('vetri360_profiles');
        const profiles = profilesRaw ? JSON.parse(profilesRaw) : {};
        profiles[updated.email.toLowerCase()] = updated;
        localStorage.setItem('vetri360_profiles', JSON.stringify(profiles));
      }
    } catch {
      // ignore storage errors
    }
  };

  const updateEducationLevel = (nextLevel) => {
    if (!nextLevel) return;
    saveStudent({ ...(student || {}), educationLevel: nextLevel, group: '' });
    showToast(`Education level updated to ${nextLevel}`);
  };

  const updateGroup = (nextGroup) => {
    if (!nextGroup) return;
    saveStudent({ ...(student || {}), group: nextGroup });
    setEditingGroup(false);
    showToast(
      `Group / branch updated to ${getGroupOrBranchLabel(student?.educationLevel, nextGroup)}`,
    );
  };

  const handleGroupChange = (e) => updateGroup(e.target.value);

  const openEditProfile = () => {
    setProfileDraft({
      educationLevel: student?.educationLevel || '',
      group: student?.group || '',
      course: student?.course || '',
      community: student?.community || '',
      gender: student?.gender || '',
      dob: student?.dob || '',
      birthTime: student?.birthTime || '',
      birthPlace: student?.birthPlace || '',
    });
    setEditingProfile(true);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    saveStudent({
      ...(student || {}),
      educationLevel: profileDraft.educationLevel,
      group: profileDraft.group,
      course: profileDraft.course,
      community: profileDraft.community,
      gender: profileDraft.gender,
      dob: profileDraft.dob,
      birthTime: profileDraft.birthTime,
      birthPlace: (profileDraft.birthPlace || '').trim(),
    });
    setEditingProfile(false);
    showToast('Student details updated');
  };

  const currentHubMeta =
    SIDEBAR_HUBS.find((h) => h.id === activeHub) ||
    DASHBOARD_CARDS.find((c) => c.id === activeHub);

  // Live group-filtered KPIs
  const { courses: groupCourses, scholarships: groupScholarships } =
    getForYouData(student);
  const shortlistedApps = (() => {
    try {
      const raw = localStorage.getItem('vetri360_apps');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  })();
  const savedDocs = (() => {
    try {
      const raw = localStorage.getItem('vetri360_docs');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();
  const defaultDocCategory =
    student?.group === 'ps'
      ? 'Medical (NEET / AHS)'
      : ['bm', 'cs'].includes(student?.group)
        ? 'Engineering (TNEA)'
        : 'Arts & Science';
  const groupDocList = DOCUMENT_LISTS[defaultDocCategory] || [];
  const readyDocsCount = groupDocList.filter(
    (d) => savedDocs[d.name] === 'have' || savedDocs[d.name] === 'up',
  ).length;
  const docsReadyPct = groupDocList.length
    ? Math.round((readyDocsCount / groupDocList.length) * 100)
    : 0;
  const readinessPct = Math.min(
    100,
    (student?.group ? 30 : 10) +
    (student?.course ? 20 : 0) +
    (shortlistedApps.length > 0 ? 20 : 0) +
    Math.round(docsReadyPct * 0.3),
  );
  const points =
    10 +
    (student?.group ? 10 : 0) +
    shortlistedApps.length * 5 +
    readyDocsCount * 2;

  const handleSignOut = () => {
    try {
      localStorage.removeItem('vetri360_student');
    } catch {
      // ignore storage errors
    }
    navigate('/login');
  };

  if (student?.role === 'admin' || student?.role === 'team') {
    return (
      <div className="flex min-h-screen flex-col bg-[#FAF8FF]">
        <Navbar />
        <AdminTeamDashboardView user={student} onSignOut={handleSignOut} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8FF]">
      <Navbar />

      <div className="flex w-full flex-1 flex-col lg:flex-row">
        {/* Docked Left Sidebar */}
        <aside className="w-full shrink-0 border-b border-slate-200/80 bg-white lg:sticky lg:top-18 lg:flex lg:h-[calc(100vh-4.5rem)] lg:w-64 lg:flex-col lg:justify-between lg:border-b-0 lg:border-r">
          <div className="p-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
            <div className="border-b border-slate-100 px-2 pb-4">
              <div className="truncate font-display text-sm font-extrabold text-brand-900">
                {studentName}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-slate-500">
                {studentEmail}
              </div>
            </div>

            <div className="mt-4 px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {tr('Student Portal', 'மாணவர் தளம்')}
            </div>
            <nav
              className="flex gap-1 overflow-x-auto pb-1 lg:block lg:space-y-0.5 lg:overflow-visible lg:pb-0"
              aria-label="Student portal sections"
            >
              {SIDEBAR_HUBS.map((hub) => {
                const Icon = hub.icon;
                const isActive = activeHub === hub.id;
                return (
                  <button
                    key={hub.id}
                    type="button"
                    onClick={() => setActiveHub(hub.id)}
                    className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition cursor-pointer lg:w-full ${isActive
                        ? 'bg-brand-900 text-white shadow-sm'
                        : 'text-slate-700 hover:bg-brand-50 hover:text-brand-900'
                      }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${isActive ? 'text-accent-400' : 'text-brand-600'
                        }`}
                    />
                    <span>{t(hub.label)}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="hidden border-t border-slate-100 p-4 lg:block">
            {student?.referredBy && (
              <div className="mb-3 rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                <span className="font-semibold text-slate-800">Referred by:</span>{' '}
                {student.referredBy}
              </div>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-slate-600 transition hover:bg-red-50 hover:text-red-700 cursor-pointer"
            >
              <span>{tr('Sign out', 'வெளியேறு')}</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          <main className="min-w-0 flex-1 space-y-6 p-5 sm:p-8">
            {/* Unified Welcome & Group Banner (Dashboard only) */}
            {activeHub === 'home' && (
              <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 p-6 text-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={heroChibiRobot}
                      alt="Vetri360 AI mascot"
                      className="h-16 w-16 shrink-0 object-contain drop-shadow-md sm:h-20 sm:w-20"
                    />
                    <div>
                      <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                        {getTimeGreeting(tr)}, {studentName}
                      </h1>
                      <p className="mt-1 text-sm text-brand-100/80">
                        {tr('Your personal career workspace', 'உங்கள் தனிப்பட்ட தொழில் வழிகாட்டி தளம்')}
                      </p>
                    </div>
                  </div>
                  <Link
                    to="/"
                    className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
                  >
                    {tr('Explore Home', 'முகப்பு பக்கம்')}
                  </Link>
                </div>

                <div className="mt-5 border-t border-white/15 pt-4">
                  {(hasGroup || student?.educationLevel || student?.course) && !editingGroup ? (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        {student?.educationLevel && (
                          <span className="rounded-full bg-accent-500 px-3 py-1 text-xs font-bold text-white">
                            {getEducationLevelLabel(student.educationLevel)}
                          </span>
                        )}
                        {hasGroup &&
                          !(student?.educationLevel === '10th' && student?.course) && (
                            <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-bold text-white">
                              {groupLabel}
                            </span>
                          )}
                        {student?.course && (
                          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-brand-50">
                            Interested: {student.course}
                          </span>
                        )}
                        {student?.community && (
                          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-brand-50">
                            {student.community}
                          </span>
                        )}
                        {student?.dob && (
                          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-brand-50">
                            DOB: {student.dob}
                            {student.birthPlace ? ` · ${student.birthPlace}` : ''}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setEditingGroup(true)}
                          className="text-xs font-semibold text-brand-100 underline-offset-4 transition hover:text-accent-400 hover:underline cursor-pointer"
                        >
                          {hasGroup ? t('Change group') : tr('Select group', 'பிரிவைத் தேர்ந்தெடு')}
                        </button>
                        <button
                          type="button"
                          onClick={openEditProfile}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-white/20 cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>{tr('Edit details', 'விவரங்களை மாற்று')}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs text-brand-100/90">
                        Select your completed level and group / branch to filter courses, exams and scholarships:
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          aria-label="Select your group or branch"
                          value={student?.group || ''}
                          onChange={handleGroupChange}
                          className="rounded-xl border border-white/20 bg-white px-3.5 py-2 text-xs font-semibold text-brand-900 outline-none focus:ring-2 focus:ring-accent-400"
                        >
                          <option value="">Select your group / branch…</option>
                          {(PROFILE_STAGE_OPTIONS[student?.educationLevel] ||
                            Object.entries(GROUP_LABELS)
                          ).map(([val, label]) => (
                            <option key={val} value={val}>
                              {label}
                            </option>
                          ))}
                        </select>
                        {editingGroup && (
                          <button
                            type="button"
                            onClick={() => setEditingGroup(false)}
                            className="rounded-lg px-2.5 py-2 text-xs font-semibold text-brand-100 hover:bg-white/10 cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeHub === 'foryou' ? (
              <ForYouView
                student={student}
                onSelectGroup={updateGroup}
                onSelectEducationLevel={updateEducationLevel}
              />
            ) : activeHub === 'ask' ? (
              <AskVetriAiView student={student} />
            ) : activeHub === 'jothidam' ? (
              <AstrologyView student={student} />
            ) : activeHub === 'journey' ? (
              <AdmissionJourneyView
                student={student}
                onAskCounsellor={() => setActiveHub('ask')}
              />
            ) : activeHub === 'mentorship' ? (
              <MentorshipView student={student} />
            ) : activeHub === 'funding' ? (
              <FundingView student={student} />
            ) : activeHub === 'campus' ? (
              <CampusLifeView student={student} />
            ) : activeHub === 'learn' ? (
              <LearnView />
            ) : activeHub === 'jobs' ? (
              <JobsView onBookMockInterview={() => setActiveHub('ask')} />
            ) : activeHub === 'book' ? (
              <BookSessionView student={student} />
            ) : activeHub === 'home' ? (
              <>
                {/* KPI Summary Row */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                  {[
                    { label: 'Career readiness', value: `${readinessPct}%` },
                    { label: 'Careers to explore', value: String(groupCourses.length) },
                    { label: 'Scholarships listed', value: String(groupScholarships.length) },
                    { label: 'Shortlisted', value: String(shortlistedApps.length) },
                    { label: 'Documents ready', value: `${docsReadyPct}%` },
                    { label: 'Points', value: String(points) },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="rounded-2xl border border-brand-100 bg-white p-4 shadow-sm"
                    >
                      <div className="text-[11px] font-medium text-slate-500">
                        {t(kpi.label)}
                      </div>
                      <div className="mt-1 font-display text-xl font-extrabold text-brand-900">
                        {kpi.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Portal Feature Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {DASHBOARD_CARDS.map((card) => {
                    const Icon = card.icon;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => setActiveHub(card.id)}
                        className="rounded-2xl border border-brand-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md cursor-pointer"
                      >
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                          <Icon className="h-4 w-4" />
                        </div>
                        <h3 className="mt-3 font-display text-base font-bold text-brand-900">
                          {t(card.title)}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {t(card.description)}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <h2 className="font-display text-2xl font-extrabold text-brand-900">
                {t(currentHubMeta?.title || currentHubMeta?.label || activeHub)}
              </h2>
            )}
          </main>
        </div>
      </div>

      {editingProfile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
        >
          <div className="relative w-full max-w-lg rounded-3xl border border-brand-100 bg-white p-6 shadow-2xl sm:p-7">
            <button
              type="button"
              onClick={() => setEditingProfile(false)}
              aria-label="Close"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h2
              id="edit-profile-title"
              className="font-display text-xl font-extrabold text-brand-900"
            >
              {tr('Edit student details', 'மாணவர் விவரங்களை மாற்று')}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {tr(
                'Update your educational and astrological details.',
                'உங்கள் கல்வி மற்றும் ஜோதிட விவரங்களைப் புதுப்பிக்கவும்.',
              )}
            </p>

            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Completed education level
                  </label>
                  <select
                    value={profileDraft.educationLevel || ''}
                    onChange={(e) =>
                      setProfileDraft((p) => ({
                        ...p,
                        educationLevel: e.target.value,
                        group: '',
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500"
                  >
                    <option value="">Select completed level…</option>
                    {EDUCATION_LEVELS.map((level) => (
                      <option key={level.value} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Group / branch
                  </label>
                  <select
                    value={profileDraft.group || ''}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, group: e.target.value }))
                    }
                    disabled={!profileDraft.educationLevel}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500 disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="">Select group / branch…</option>
                    {(PROFILE_STAGE_OPTIONS[profileDraft.educationLevel] || []).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Interested course
                  </label>
                  <select
                    value={profileDraft.course || ''}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, course: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500"
                  >
                    <option value="">Select course…</option>
                    {COURSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Community
                  </label>
                  <select
                    value={profileDraft.community || ''}
                    onChange={(e) =>
                      setProfileDraft((p) => ({
                        ...p,
                        community: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500"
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
                  <label className="block text-xs font-semibold text-slate-700">
                    Gender
                  </label>
                  <select
                    value={profileDraft.gender || ''}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, gender: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500"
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

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Date of birth
                  </label>
                  <input
                    type="date"
                    value={profileDraft.dob || ''}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, dob: e.target.value }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Time of birth
                  </label>
                  <input
                    type="time"
                    value={profileDraft.birthTime || ''}
                    onChange={(e) =>
                      setProfileDraft((p) => ({
                        ...p,
                        birthTime: e.target.value,
                      }))
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Birth place
                  </label>
                  <input
                    type="text"
                    value={profileDraft.birthPlace || ''}
                    onChange={(e) =>
                      setProfileDraft((p) => ({
                        ...p,
                        birthPlace: e.target.value,
                      }))
                    }
                    placeholder="e.g. Perambalur"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {t('Cancel')}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-accent-500 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-accent-600 cursor-pointer"
                >
                  {tr('Save changes', 'மாற்றங்களைச் சேமி')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
