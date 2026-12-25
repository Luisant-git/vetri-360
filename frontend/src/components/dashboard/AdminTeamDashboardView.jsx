import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Award,
  BookmarkCheck,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Code2,
  Copy,
  Download,
  Eye,
  FolderKanban,
  GraduationCap,
  Landmark,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Network,
  Plus,
  Search,
  ShieldCheck,
  SquarePen,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  INITIAL_AGENTS,
  SEED_STUDENTS,
  TEAM_MEMBERS,
} from '../../data/adminData';
import { INITIAL_REVIEWS, MOCK_SETS } from '../../data/campusData';
import { DUMMY_STUDENT_REGISTER } from '../../data/dummyStudentData';
import {
  EDUCATION_LEVELS,
  GROUP_LABELS,
  STAGE_COURSE_OPTIONS,
  STAGE_FIELD_LABELS,
  STAGE_GROUP_OPTIONS,
  getEducationLevelLabel,
  getGroupOrBranchLabel,
} from '../../data/forYouData';
import { EVENTS_DATA, JOBS_DATA, PRO_COURSES } from '../../data/learnJobsData';
import {
  MOBILE_NUMBER_TYPES,
  MOBILE_TYPE_LABELS,
  generateUniqueStudentId,
  validateStudentMobile,
} from '../../utils/studentRegistration';
import {
  createUserApi,
  fetchUsersApi,
  getAuthToken,
  mapBackendUserToFrontend,
  updateUserApi,
  updateUserStatusApi,
} from '../../api/authApi';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import {
  getActiveStudentIdentity,
  loadActivityLog,
} from '../../utils/studentActivityLog';
import { loadCatalog } from '../../utils/adminCatalog';
import AdminMasterCatalogView, { MASTER_TABS } from './AdminMasterCatalogView';
import AdminCollegeManagementView from './colleges/AdminCollegeManagementView';

const ADMIN_HUBS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'team', label: 'Counselling team', icon: UserCheck },
  { id: 'agents', label: 'Mentors', icon: Network },
  { id: 'students', label: 'Students by group', icon: Users },
  { id: 'colleges', label: 'College management', icon: Landmark },
  { id: 'bookings', label: 'Session bookings', icon: Calendar },
  { id: 'mentorship', label: 'Mentorship batches', icon: GraduationCap },
  { id: 'procourses', label: 'Pro courses', icon: Code2 },
  { id: 'events', label: 'Events & workshops', icon: Activity },
  { id: 'jobs', label: 'Job applications', icon: Briefcase },
  { id: 'hostelvisits', label: 'Hostel visits', icon: Building2 },
  { id: 'mockmarks', label: 'Practice mock marks', icon: Award },
  { id: 'shortlisted', label: 'Shortlisted colleges', icon: BookmarkCheck },
  { id: 'reviews', label: 'College reviews', icon: MessageSquare },
];

function matchesDateRange(dateStr, from, to) {
  const d = dateStr && dateStr !== '—' ? dateStr : '';
  if (from && (!d || d < from)) return false;
  if (to && (!d || d > to)) return false;
  return true;
}

function DateSearchFilterBar({
  search,
  onSearchChange,
  fromDate,
  onFromChange,
  toDate,
  onToChange,
  statusFilter,
  onStatusChange,
  placeholder = 'Search student, title...',
}) {
  const hasAny = Boolean(
    search || fromDate || toDate || (statusFilter && statusFilter !== 'All'),
  );
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2.5">
      <div className="relative w-full sm:w-56">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8.5 pr-8 text-xs font-medium text-slate-900 outline-none transition focus:border-brand-500 focus:bg-white"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {onStatusChange && (
        <div className="w-full sm:w-40">
          <SearchableSelect
            compact
            value={statusFilter || 'All'}
            placeholder="All status"
            options={[
              { value: 'All', label: 'All status' },
              { value: 'Pending', label: 'Pending' },
              { value: 'Approved', label: 'Approved' },
              { value: 'Rejected', label: 'Rejected' },
            ]}
            onChange={(val) => onStatusChange(val || 'All')}
          />
        </div>
      )}

      <div className="flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3">
        <span className="text-[11px] font-bold text-slate-400">From</span>
        <input
          type="date"
          aria-label="From date"
          value={fromDate}
          onChange={(e) => onFromChange(e.target.value)}
          className="bg-transparent text-xs font-medium text-slate-800 outline-none"
        />
      </div>

      <div className="flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3">
        <span className="text-[11px] font-bold text-slate-400">To</span>
        <input
          type="date"
          aria-label="To date"
          value={toDate}
          onChange={(e) => onToChange(e.target.value)}
          className="bg-transparent text-xs font-medium text-slate-800 outline-none"
        />
      </div>

      {hasAny && (
        <button
          type="button"
          onClick={() => {
            onSearchChange('');
            onFromChange('');
            onToChange('');
            if (onStatusChange) onStatusChange('All');
          }}
          className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 transition hover:bg-slate-100 cursor-pointer"
        >
          Reset
        </button>
      )}
    </div>
  );
}

function SearchableSelect({ label, value, options, placeholder = 'Select…', compact = false, onChange }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const normalized = (options || []).map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt,
  );
  const q = query.trim().toLowerCase();
  const filtered = q
    ? normalized.filter((opt) => opt.label.toLowerCase().includes(q))
    : normalized;
  const selected = normalized.find((opt) => opt.value === value);

  return (
    <div className="relative">
      {label && (
        <span className="block text-xs font-semibold text-slate-700">
          {label}
        </span>
      )}
      <div
        className={`relative flex items-center rounded-xl border bg-white transition ${
          compact ? 'h-9' : 'mt-1'
        } ${
          open
            ? 'border-brand-600 ring-2 ring-brand-500/20'
            : 'border-slate-200 hover:border-brand-300'
        }`}
      >
        <input
          type="text"
          value={open ? query : selected ? selected.label : ''}
          placeholder={selected ? selected.label : placeholder}
          onFocus={() => {
            setQuery('');
            setOpen(true);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          className={`w-full rounded-l-xl bg-transparent pl-3.5 pr-2 font-medium text-slate-900 outline-none placeholder:text-slate-400 ${
            compact ? 'py-1.5 text-xs' : 'py-3 text-sm'
          }`}
        />
        {(value || query) && (
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setQuery('');
              if (value) onChange('');
            }}
            aria-label="Clear selection"
            className="px-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <span className="h-4 w-px bg-slate-200" />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => {
            if (open) {
              setOpen(false);
            } else {
              setQuery('');
              setOpen(true);
            }
          }}
          aria-label="Toggle options"
          className="px-2.5 py-2 text-slate-500 hover:text-brand-900 cursor-pointer"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      {open && (
        <>
          <div
            className="fixed inset-0 z-20"
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-0 right-0 z-30 mt-1 overflow-hidden rounded-xl border border-brand-200 bg-white shadow-xl">
            <div className="bg-brand-900 px-3 py-2 text-xs font-bold text-white">
              {placeholder}
            </div>
            <div className="max-h-48 overflow-y-auto py-1">
              {filtered.length === 0 ? (
                <div className="px-3 py-2.5 text-center text-[11px] text-slate-400">
                  No matching options
                </div>
              ) : (
                filtered.map((opt) => {
                  const active = opt.value === value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        onChange(opt.value);
                        setQuery('');
                        setOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs transition cursor-pointer ${
                        active
                          ? 'bg-brand-50 font-bold text-brand-900'
                          : 'font-medium text-slate-800 hover:bg-brand-50/70'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {active && (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-accent-500" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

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

function loadRegisteredStudents() {
  const profiles = loadLS('vetri360_profiles', {});
  return Object.values(profiles).filter(
    (p) => p && (!p.role || p.role === 'student') && (p.email || p.studentId),
  );
}

export default function AdminTeamDashboardView({ user, onSignOut }) {
  const { t, tr } = useLang();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { hub: urlHub } = useParams();
  const isAdmin = user?.role === 'admin';
  const validAdminHubs = new Set([...ADMIN_HUBS.map((h) => h.id), 'master']);
  const activeHub = urlHub && validAdminHubs.has(urlHub) ? urlHub : 'overview';
  const [masterOpen, setMasterOpen] = useState(activeHub === 'master');
  const [masterTab, setMasterTab] = useState('courses');
  const setActiveHub = (nextHub) => {
    navigate(nextHub === 'overview' ? '/dashboard' : `/dashboard/${nextHub}`);
  };

  // Students by group state (start empty when authenticated so cached localStorage never flashes)
  const [students, setStudents] = useState(() =>
    getAuthToken() ? [] : loadRegisteredStudents(),
  );
  const [loadingUsers, setLoadingUsers] = useState(() => Boolean(getAuthToken()));
  const [addingStudent, setAddingStudent] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: '',
    email: '',
    mobileNumber: '',
    mobileNumberType: 'STUDENT',
    password: '',
    educationLevel: '12th',
    group: '',
    course: '',
    community: '',
    gender: '',
    dob: '',
    referredBy: isAdmin
      ? 'Admin (Direct)'
      : user?.name
        ? `${user.name} (Counsellor)`
        : 'Admin (Direct)',
  });
  const [studentSearch, setStudentSearch] = useState('');
  const [eduLevelFilter, setEduLevelFilter] = useState('All');
  const [referredByFilter, setReferredByFilter] = useState('All');
  const [groupFilter, setGroupFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [modalStudent, setModalStudent] = useState(null);

  // Team & Mentors state
  const [teamMembers, setTeamMembers] = useState(() =>
    loadLS('vetri360_team_members', TEAM_MEMBERS),
  );
  const [addingCounsellor, setAddingCounsellor] = useState(false);
  const [newCounsellor, setNewCounsellor] = useState({
    name: '',
    role: 'Academic Counsellor',
    specialisation: '',
    area: '',
    email: '',
    password: '',
  });
  const [agents, setAgents] = useState(() =>
    getAuthToken() ? [] : loadLS('vetri360_agents', []),
  );

  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;
    let cancelled = false;
    setLoadingUsers(true);
    fetchUsersApi()
      .then((users) => {
        if (cancelled || !Array.isArray(users)) return;
        const mappedStudents = [];
        const mappedMentors = [];
        const mappedCounsellors = [];

        users.forEach((u) => {
          if (u.role === 'STUDENT') {
            mappedStudents.push(mapBackendUserToFrontend(u));
          } else if (u.role === 'MENTOR' && u.mentorProfile) {
            mappedMentors.push({
              backendUserId: u.id,
              id: u.mentorProfile.mentorCode,
              referralCode: u.mentorProfile.referralCode,
              name: u.fullName,
              email: u.email,
              reportsTo: u.mentorProfile.reportsTo || 'Vetri360 Head Office',
              area: u.mentorProfile.area || '',
              leads: 0,
              admissions: u.mentorProfile.admissionsCount || 0,
              commissionPct: u.mentorProfile.commissionPct ?? 6,
              status:
                u.status === 'ACTIVE'
                  ? 'Active'
                  : u.status === 'PENDING'
                    ? 'Pending'
                    : 'Inactive',
            });
          } else if (u.role === 'COUNSELLOR' && u.counsellorProfile) {
            mappedCounsellors.push({
              backendUserId: u.id,
              id: u.counsellorProfile.counsellorCode,
              name: u.fullName,
              role: u.counsellorProfile.designation || 'Academic Counsellor',
              specialisation: u.counsellorProfile.specialisation || '',
              area: u.counsellorProfile.area || '',
              email: u.email,
              status: u.isActive ? 'Active' : 'Inactive',
            });
          }
        });

        setStudents(mappedStudents);
        setAgents(mappedMentors);
        setTeamMembers(mappedCounsellors);
      })
      .catch(() => {
        // ignore if offline or unauthorized
      })
      .finally(() => {
        if (!cancelled) setLoadingUsers(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  const [agentSearch, setAgentSearch] = useState('');
  const [teamSearch, setTeamSearch] = useState('');
  const [teamAreaFilter, setTeamAreaFilter] = useState('All');
  const [addingAgent, setAddingAgent] = useState(false);
  const [viewingMentor, setViewingMentor] = useState(null);
  const [editingMentor, setEditingMentor] = useState(null);
  const [mentorDraft, setMentorDraft] = useState({});
  const [deletingMentor, setDeletingMentor] = useState(null);
  const [newAgent, setNewAgent] = useState({
    name: '',
    email: '',
    password: '',
    reportsTo: 'Vetri360 Head Office',
    area: '',
    commissionPct: '10',
    status: 'Active',
  });

  // Bookings, Reviews & Student Activity state
  const [bookings, setBookings] = useState(() => loadLS('vetri360_bookings', []));
  const [reviews, setReviews] = useState(() => loadLS('vetri360_reviews', INITIAL_REVIEWS));
  const [enrolledCourses] = useState(() => loadLS('vetri360_enrolled_courses', []));
  const [registeredEvents] = useState(() => loadLS('vetri360_registered_events', []));
  const [savedJobs] = useState(() => loadLS('vetri360_saved_jobs', []));
  const [mockScores] = useState(() => loadLS('vetri360_mock_scores', []));
  const [hostelVisits] = useState(() => loadLS('vetri360_hostel_visits', []));
  const [shortlistedApps] = useState(() => loadLS('vetri360_apps', []));
  const [approvals, setApprovals] = useState(() =>
    loadLS('vetri360_admin_approvals', {}),
  );
  const [activityLog] = useState(() => loadActivityLog());
  const [mentorshipRegs] = useState(() => loadLS('vetri360_mentorship', []));
  const [actSearch, setActSearch] = useState('');
  const [actFromDate, setActFromDate] = useState('');
  const [actToDate, setActToDate] = useState('');
  const [actStatusFilter, setActStatusFilter] = useState('All');
  const [referralFilter, setReferralFilter] = useState('All');
  const [selectedReferrerId, setSelectedReferrerId] = useState('All');
  const [referrerQuery, setReferrerQuery] = useState('');
  const [referrerDropdownOpen, setReferrerDropdownOpen] = useState(false);
  const [selectedAgentReferrals, setSelectedAgentReferrals] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [selectedCounsellor, setSelectedCounsellor] = useState(null);
  const [selectedMockSheet, setSelectedMockSheet] = useState(null);
  const [editingReview, setEditingReview] = useState(null);
  const [reviewDraft, setReviewDraft] = useState({});
  const [confirmReviewAction, setConfirmReviewAction] = useState(null);
  const [confirmBookingAction, setConfirmBookingAction] = useState(null);
  const [modalCourse, setModalCourse] = useState(null);

  const selectHub = (hubId) => {
    setActiveHub(hubId);
    setActSearch('');
    setActFromDate('');
    setActToDate('');
    setActStatusFilter('All');
    setSelectedMockSheet(null);
  };

  const mergedActivity = useMemo(() => {
    const fallbackIdentity = getActiveStudentIdentity();
    const byId = new Map();
    activityLog.forEach((item) => {
      if (!item?.id) return;
      const isStaff =
        item.studentEmail === 'admin@vetri360.in' ||
        item.studentEmail === 'counsellor@vetri360.in';
      byId.set(
        item.id,
        isStaff ? { ...item, ...fallbackIdentity } : item,
      );
    });
    const todayISO = new Date().toISOString().slice(0, 10);
    const addLegacy = (
      type,
      title,
      meta = '',
      createdAt = '',
      customStudent = null,
      extra = {},
    ) => {
      const exists = Array.from(byId.values()).some(
        (x) => x.type === type && x.title === title,
      );
      if (exists) return;
      const identity = customStudent || fallbackIdentity;
      const id = `${type}:${identity.studentEmail}:${title}`;
      byId.set(id, {
        id,
        type,
        title,
        meta,
        ...extra,
        ...identity,
        createdAt: createdAt || todayISO,
        status: 'Pending',
      });
    };
    enrolledCourses.forEach((c) => addLegacy('course', c));
    registeredEvents.forEach((ev) => addLegacy('event', ev));
    savedJobs.forEach((j) => addLegacy('job', j));
    hostelVisits.forEach((h) => addLegacy('hostel', h));
    mockScores.forEach((m) =>
      addLegacy('mock', m.set, `${m.score} / ${m.total}`, m.date, null, {
        ans: m.ans || {},
      }),
    );
    shortlistedApps.forEach((a) =>
      addLegacy(
        'shortlist',
        a.college,
        [a.course, a.note].filter(Boolean).join(' · '),
      ),
    );
    mentorshipRegs.forEach((m) => {
      const matched = students.find(
        (s) => s.name?.toLowerCase() === (m.name || '').toLowerCase(),
      );
      const customStudent = m.name
        ? {
          studentName: m.name,
          studentEmail: matched?.email || fallbackIdentity.studentEmail,
          studentGroup: matched?.group || fallbackIdentity.studentGroup,
        }
        : null;
      addLegacy(
        'mentorship',
        `${m.level} batch · ${m.mode}`,
        m.date,
        m.date,
        customStudent,
      );
    });
    return Array.from(byId.values());
  }, [
    activityLog,
    students,
    enrolledCourses,
    registeredEvents,
    savedJobs,
    hostelVisits,
    mockScores,
    shortlistedApps,
    mentorshipRegs,
  ]);

  const filterActivityList = (list, applyStatus = false) => {
    const q = actSearch.trim().toLowerCase();
    return list.filter((item) => {
      if (applyStatus && actStatusFilter !== 'All') {
        const st = approvals[item.id] || item.status || 'Pending';
        if (st !== actStatusFilter) return false;
      }
      if (!matchesDateRange(item.createdAt, actFromDate, actToDate)) return false;
      if (!q) return true;
      return (
        (item.studentName || '').toLowerCase().includes(q) ||
        (item.studentEmail || '').toLowerCase().includes(q) ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.meta || '').toLowerCase().includes(q)
      );
    });
  };

  const proCourseItems = useMemo(
    () => filterActivityList(mergedActivity.filter((x) => x.type === 'course'), true),
    [mergedActivity, actSearch, actFromDate, actToDate, actStatusFilter, approvals],
  );
  const eventItems = useMemo(
    () => filterActivityList(mergedActivity.filter((x) => x.type === 'event'), true),
    [mergedActivity, actSearch, actFromDate, actToDate, actStatusFilter, approvals],
  );
  const jobItems = useMemo(
    () => filterActivityList(mergedActivity.filter((x) => x.type === 'job'), true),
    [mergedActivity, actSearch, actFromDate, actToDate, actStatusFilter, approvals],
  );
  const hostelVisitItems = useMemo(
    () => filterActivityList(mergedActivity.filter((x) => x.type === 'hostel'), true),
    [mergedActivity, actSearch, actFromDate, actToDate, actStatusFilter, approvals],
  );
  const mockItems = useMemo(
    () => filterActivityList(mergedActivity.filter((x) => x.type === 'mock')),
    [mergedActivity, actSearch, actFromDate, actToDate],
  );
  const shortlistItems = useMemo(
    () =>
      filterActivityList(mergedActivity.filter((x) => x.type === 'shortlist')),
    [mergedActivity, actSearch, actFromDate, actToDate],
  );
  const mentorshipItems = useMemo(
    () =>
      filterActivityList(mergedActivity.filter((x) => x.type === 'mentorship'), true),
    [mergedActivity, actSearch, actFromDate, actToDate, actStatusFilter, approvals],
  );
  const filteredBookings = useMemo(() => {
    const q = actSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      if (!matchesDateRange(b.date || b.createdAt, actFromDate, actToDate)) {
        return false;
      }
      if (!q) return true;
      return (
        (b.studentName || '').toLowerCase().includes(q) ||
        (b.phone || '').toLowerCase().includes(q) ||
        (b.sessionType || '').toLowerCase().includes(q) ||
        (b.mode || '').toLowerCase().includes(q)
      );
    });
  }, [bookings, actSearch, actFromDate, actToDate]);
  const filteredReviews = useMemo(() => {
    const q = actSearch.trim().toLowerCase();
    return reviews.filter((r) => {
      if (!matchesDateRange(r.createdAt, actFromDate, actToDate)) return false;
      if (!q) return true;
      return (
        (r.name || '').toLowerCase().includes(q) ||
        (r.college || '').toLowerCase().includes(q) ||
        (r.text || '').toLowerCase().includes(q)
      );
    });
  }, [reviews, actSearch, actFromDate, actToDate]);

  // Group counts for all 12th groups
  const groupCounts = useMemo(() => {
    const counts = {};
    Object.keys(GROUP_LABELS).forEach((k) => {
      counts[k] = 0;
    });
    students.forEach((s) => {
      const g = s.group || 'other';
      counts[g] = (counts[g] || 0) + 1;
    });
    return counts;
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return students.filter((s) => {
      if (groupFilter !== 'All' && s.group !== groupFilter) return false;
      const itemDate = s.registeredAt || s.dob || '';
      if (fromDate && (!itemDate || itemDate < fromDate)) return false;
      if (toDate && (!itemDate || itemDate > toDate)) return false;
      if (eduLevelFilter !== 'All' && (s.educationLevel || '12th') !== eduLevelFilter) {
        return false;
      }
      if (
        referredByFilter !== 'All' &&
        (s.referredBy || 'Admin (Direct)') !== referredByFilter
      ) {
        return false;
      }
      if (!q) return true;
      const groupName = getGroupOrBranchLabel(s.educationLevel, s.group).toLowerCase();
      const eduName = getEducationLevelLabel(s.educationLevel).toLowerCase();
      return (
        (s.name || '').toLowerCase().includes(q) ||
        (s.email || '').toLowerCase().includes(q) ||
        (s.course || '').toLowerCase().includes(q) ||
        (s.community || '').toLowerCase().includes(q) ||
        (s.birthPlace || '').toLowerCase().includes(q) ||
        (s.referredBy || '').toLowerCase().includes(q) ||
        eduName.includes(q) ||
        groupName.includes(q)
      );
    });
  }, [students, studentSearch, eduLevelFilter, groupFilter, referredByFilter, fromDate, toDate]);

  const getAgentReferredStudents = (agent) =>
    students.filter((s) => {
      const ref = (s.referredBy || '').toLowerCase();
      if (!ref) return false;
      const firstWord = (agent.name || '').trim().split(/\s+/)[0]?.toLowerCase() || '';
      return (
        (agent.id && ref.includes(agent.id.toLowerCase())) ||
        (agent.name && ref.includes(agent.name.toLowerCase())) ||
        (firstWord.length >= 3 && ref.includes(firstWord))
      );
    });

  const filteredAgents = useMemo(() => {
    const q = agentSearch.trim().toLowerCase();
    return agents.filter((a) => {
      if (selectedReferrerId !== 'All' && a.id !== selectedReferrerId) return false;
      const refCount = getAgentReferredStudents(a).length;
      if (referralFilter === 'With referrals' && refCount === 0) return false;
      if (referralFilter === 'No referrals' && refCount > 0) return false;
      if (!q) return true;
      return (
        a.id.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.area.toLowerCase().includes(q) ||
        a.reportsTo.toLowerCase().includes(q)
      );
    });
  }, [agents, agentSearch, referralFilter, selectedReferrerId, students]);

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    const name = newStudent.name.trim();
    const email = newStudent.email.trim().toLowerCase();
    const password = newStudent.password;
    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Please enter a valid student name and email.', 'error');
      return;
    }
    const mobileCheck = validateStudentMobile(
      newStudent.mobileNumber,
      newStudent.mobileNumberType,
    );
    if (!mobileCheck.valid) {
      showToast(mobileCheck.error, 'error');
      return;
    }
    if (!password || password.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }

    const token = getAuthToken();
    if (token) {
      const refMatch = /\/\s*(MN-\d+)$/i.exec(newStudent.referredBy || '');
      try {
        const createdUser = await createUserApi({
          role: 'STUDENT',
          fullName: name,
          email,
          password,
          mobileNumber: mobileCheck.normalized,
          mobileNumberType: newStudent.mobileNumberType,
          educationLevel: newStudent.educationLevel || '12th',
          groupCode: newStudent.group || undefined,
          interestedCourse: newStudent.course.trim() || undefined,
          community: newStudent.community || undefined,
          gender: newStudent.gender || undefined,
          dob: newStudent.dob || undefined,
          referralCode: refMatch ? refMatch[1] : undefined,
        });
        const mapped = mapBackendUserToFrontend(createdUser);
        setStudents((prev) => [mapped, ...prev]);
        setAddingStudent(false);
        setNewStudent({
          name: '',
          email: '',
          mobileNumber: '',
          mobileNumberType: 'STUDENT',
          password: '',
          educationLevel: '12th',
          group: '',
          course: '',
          community: '',
          gender: '',
          dob: '',
          referredBy: isAdmin
            ? 'Admin (Direct)'
            : user?.name
              ? `${user.name} (Counsellor)`
              : 'Admin (Direct)',
        });
        showToast(`Created student account for ${name}`);
      } catch (err) {
        showToast(err.message || 'Failed to create student.', 'error');
      }
      return;
    }

    const profiles = loadLS('vetri360_profiles', {});
    if (profiles[email]) {
      showToast('This email is already registered.', 'error');
      return;
    }
    const studentId = generateUniqueStudentId([
      ...SEED_STUDENTS,
      ...Object.values(profiles),
    ]);
    const profile = {
      studentId,
      name,
      email,
      mobileNumber: mobileCheck.normalized,
      mobileNumberType: newStudent.mobileNumberType,
      password,
      educationLevel: newStudent.educationLevel || '12th',
      group: newStudent.group,
      course: newStudent.course.trim(),
      community: newStudent.community,
      gender: newStudent.gender,
      dob: newStudent.dob,
      referredBy: newStudent.referredBy || 'Admin (Direct)',
      registeredAt: new Date().toISOString().slice(0, 10),
      role: 'student',
    };
    profiles[email] = profile;
    saveLS('vetri360_profiles', profiles);
    setStudents((prev) => [profile, ...prev]);
    setAddingStudent(false);
    setNewStudent({
      name: '',
      email: '',
      mobileNumber: '',
      mobileNumberType: 'STUDENT',
      password: '',
      educationLevel: '12th',
      group: '',
      course: '',
      community: '',
      gender: '',
      dob: '',
      referredBy: isAdmin
        ? 'Admin (Direct)'
        : user?.name
          ? `${user.name} (Counsellor)`
          : 'Admin (Direct)',
    });
    showToast(`Created student account for ${name}`);
  };

  const handleAddCounsellor = async (e) => {
    e.preventDefault();
    const name = newCounsellor.name.trim();
    const email = newCounsellor.email.trim().toLowerCase();
    const area = newCounsellor.area.trim();
    const password = newCounsellor.password;
    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !area) {
      showToast('Counsellor name, valid email, and area are required.', 'error');
      return;
    }
    if (!password || password.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }

    const token = getAuthToken();
    if (token) {
      try {
        const u = await createUserApi({
          role: 'COUNSELLOR',
          fullName: name,
          email,
          password,
          area,
          designation: newCounsellor.role.trim() || 'Academic Counsellor',
          specialisation:
            newCounsellor.specialisation.trim() || 'General Counselling',
        });
        const created = {
          backendUserId: u.id,
          id: u.counsellorProfile?.counsellorCode || `TM-${u.id}`,
          name: u.fullName,
          role: u.counsellorProfile?.designation || 'Academic Counsellor',
          specialisation: u.counsellorProfile?.specialisation || '',
          area: u.counsellorProfile?.area || area,
          email: u.email,
          status: u.isActive ? 'Active' : 'Inactive',
        };
        setTeamMembers((prev) => [created, ...prev]);
        setAddingCounsellor(false);
        setNewCounsellor({
          name: '',
          role: 'Academic Counsellor',
          specialisation: '',
          area: '',
          email: '',
          password: '',
        });
        showToast(`Added counsellor ${name} (${created.id})`);
      } catch (err) {
        showToast(err.message || 'Failed to add counsellor.', 'error');
      }
      return;
    }

    if (teamMembers.some((m) => (m.email || '').toLowerCase() === email)) {
      showToast('A counsellor with this email already exists.', 'error');
      return;
    }
    const maxNum = teamMembers.reduce((mx, m) => {
      const match = /^TM-(\d+)$/.exec(m.id || '');
      return match ? Math.max(mx, Number(match[1])) : mx;
    }, 0);
    const nextId = `TM-${String(maxNum + 1).padStart(3, '0')}`;
    const created = {
      id: nextId,
      name,
      role: newCounsellor.role.trim() || 'Academic Counsellor',
      specialisation: newCounsellor.specialisation.trim() || 'General Counselling',
      area,
      email,
      status: 'Active',
    };
    const updated = [...teamMembers, created];
    setTeamMembers(updated);
    saveLS('vetri360_team_members', updated);

    const teamAccounts = loadLS('vetri360_team_accounts', {});
    teamAccounts[email] = { ...created, password, role: 'team' };
    saveLS('vetri360_team_accounts', teamAccounts);

    setAddingCounsellor(false);
    setNewCounsellor({
      name: '',
      role: 'Academic Counsellor',
      specialisation: '',
      area: '',
      email: '',
      password: '',
    });
    showToast(`Added counsellor ${name} (${nextId})`);
  };

  const handleAgentStatus = async (id, status) => {
    const target = agents.find((a) => a.id === id);
    const token = getAuthToken();
    if (token && target?.backendUserId) {
      try {
        await updateUserStatusApi(target.backendUserId, {
          status: status.toUpperCase(),
        });
      } catch (err) {
        showToast(err.message || 'Failed to update status.', 'error');
        return;
      }
    }
    const updated = agents.map((a) => (a.id === id ? { ...a, status } : a));
    setAgents(updated);
    saveLS('vetri360_agents', updated);
    showToast(`Mentor ${id} marked ${status}`);
  };

  const handleAddAgent = async (e) => {
    e.preventDefault();
    const name = newAgent.name.trim();
    const email = newAgent.email.trim().toLowerCase();
    const password = newAgent.password;
    const area = newAgent.area.trim();
    if (!name || !area || !email || !email.includes('@')) {
      showToast('Mentor name, valid email, and area are required.', 'error');
      return;
    }
    if (!password || password.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }

    const token = getAuthToken();
    if (token) {
      try {
        const u = await createUserApi({
          role: 'MENTOR',
          fullName: name,
          email,
          password,
          area,
          reportsTo: newAgent.reportsTo.trim() || 'Vetri360 Head Office',
          commissionPct: Number(newAgent.commissionPct || 10),
          status: (newAgent.status || 'Active').toUpperCase(),
        });
        const created = {
          backendUserId: u.id,
          id: u.mentorProfile?.mentorCode || `MN-${u.id}`,
          referralCode: u.mentorProfile?.referralCode,
          name: u.fullName,
          email: u.email,
          reportsTo: u.mentorProfile?.reportsTo || 'Vetri360 Head Office',
          area: u.mentorProfile?.area || area,
          leads: 0,
          admissions: u.mentorProfile?.admissionsCount || 0,
          commissionPct: u.mentorProfile?.commissionPct ?? 10,
          status: u.isActive ? 'Active' : 'Inactive',
        };
        setAgents((prev) => [created, ...prev]);
        setAddingAgent(false);
        setNewAgent({
          name: '',
          email: '',
          password: '',
          reportsTo: 'Vetri360 Head Office',
          area: '',
          commissionPct: '10',
          status: 'Active',
        });
        showToast(`Added mentor ${name} (${created.id})`);
      } catch (err) {
        showToast(err.message || 'Failed to add mentor.', 'error');
      }
      return;
    }

    const maxNum = agents.reduce((mx, a) => {
      const m = /^MN-(\d+)$/.exec(a.id || '');
      return m ? Math.max(mx, Number(m[1])) : mx;
    }, 0);
    const nextId = `MN-${String(maxNum + 1).padStart(3, '0')}`;
    const created = {
      id: nextId,
      name,
      email,
      reportsTo: newAgent.reportsTo.trim() || 'Vetri360 Head Office',
      area,
      leads: 0,
      admissions: 0,
      commissionPct: Number(newAgent.commissionPct || 10),
      status: newAgent.status,
    };
    const updated = [...agents, created];
    setAgents(updated);
    saveLS('vetri360_agents', updated);
    try {
      const raw = localStorage.getItem('vetri360_team_accounts');
      const teamAccounts = raw ? JSON.parse(raw) : {};
      teamAccounts[email] = {
        email,
        password,
        profile: {
          name: `${name} (Mentor · ${nextId})`,
          email,
          area,
          isMentor: true,
          mentorId: nextId,
          role: 'team',
        },
      };
      localStorage.setItem('vetri360_team_accounts', JSON.stringify(teamAccounts));
    } catch {
      // ignore storage errors
    }
    setAddingAgent(false);
    setNewAgent({
      name: '',
      email: '',
      password: '',
      reportsTo: 'Vetri360 Head Office',
      area: '',
      commissionPct: '10',
      status: 'Active',
    });
    showToast(`Added mentor ${name} (${nextId}) — can log in under Team`);
  };

  const openEditMentor = (m) => {
    setEditingMentor(m);
    setMentorDraft({
      name: m.name || '',
      reportsTo: m.reportsTo || 'Vetri360 Head Office',
      area: m.area || '',
      commissionPct: String(m.commissionPct ?? 10),
      status: m.status || 'Active',
    });
  };

  const handleSaveMentorEdit = (e) => {
    e.preventDefault();
    if (!editingMentor) return;
    const name = (mentorDraft.name || '').trim();
    const area = (mentorDraft.area || '').trim();
    if (!name || !area) {
      showToast('Mentor name and area are required.', 'error');
      return;
    }
    const updated = agents.map((m) =>
      m.id === editingMentor.id
        ? {
          ...m,
          name,
          reportsTo: (mentorDraft.reportsTo || '').trim() || 'Vetri360 Head Office',
          area,
          commissionPct: Number(mentorDraft.commissionPct || 10),
          status: mentorDraft.status || 'Active',
        }
        : m,
    );
    setAgents(updated);
    saveLS('vetri360_agents', updated);
    showToast(`Updated mentor ${name} (${editingMentor.id})`);
    setEditingMentor(null);
  };

  const handleConfirmDeleteMentor = () => {
    if (!deletingMentor) return;
    const updated = agents.filter((m) => m.id !== deletingMentor.id);
    setAgents(updated);
    saveLS('vetri360_agents', updated);
    if (selectedReferrerId === deletingMentor.id) {
      setSelectedReferrerId('All');
    }
    showToast(`Removed mentor ${deletingMentor.name} (${deletingMentor.id})`, 'info');
    setDeletingMentor(null);
  };

  const handleBookingStatus = (id, status) => {
    const updated = bookings.map((b) => (b.id === id ? { ...b, status } : b));
    setBookings(updated);
    saveLS('vetri360_bookings', updated);
    showToast(`Booking status updated to ${status}`);
  };

  const openDocumentPreview = (dataUrl) => {
    if (!dataUrl) return;
    try {
      const [header, base64] = dataUrl.split(',');
      const mime = header.match(/data:(.*?);base64/)?.[1] || 'application/octet-stream';
      const bin = atob(base64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) {
        bytes[i] = bin.charCodeAt(i);
      }
      const blobUrl = URL.createObjectURL(new Blob([bytes], { type: mime }));
      window.open(blobUrl, '_blank', 'noopener,noreferrer');
    } catch {
      showToast('Unable to preview this file format in browser; use Download.', 'info');
    }
  };

  const confirmBookingModalAction = () => {
    if (!confirmBookingAction) return;
    const { booking, status } = confirmBookingAction;
    handleBookingStatus(booking.id, status);
    setConfirmBookingAction(null);
  };

  const handleVerifyReview = (r) => {
    setConfirmReviewAction({ type: 'verify', review: r });
  };

  const handleDeleteReview = (r) => {
    setConfirmReviewAction({ type: 'delete', review: r });
  };

  const confirmReviewModalAction = () => {
    if (!confirmReviewAction) return;
    const { type, review } = confirmReviewAction;
    if (type === 'verify') {
      const updated = reviews.map((r) =>
        r.id === review.id ? { ...r, status: 'Verified' } : r,
      );
      setReviews(updated);
      saveLS('vetri360_reviews', updated);
      showToast(`Verified review for ${review.college}`);
    } else {
      const updated = reviews.filter((r) => r.id !== review.id);
      setReviews(updated);
      saveLS('vetri360_reviews', updated);
      showToast(`Removed review for ${review.college}`, 'info');
    }
    setConfirmReviewAction(null);
  };

  const openEditReview = (r) => {
    setEditingReview(r);
    setReviewDraft({
      college: r.college || '',
      year: r.year || '1st year',
      text: r.text || '',
      status: r.status || 'Pending verification',
    });
  };

  const handleSaveReviewEdit = (e) => {
    e.preventDefault();
    if (!editingReview) return;
    const updated = reviews.map((r) =>
      r.id === editingReview.id
        ? {
          ...r,
          college: (reviewDraft.college || '').trim() || r.college,
          year: reviewDraft.year || r.year,
          text: (reviewDraft.text || '').trim() || r.text,
          status: reviewDraft.status || r.status,
        }
        : r,
    );
    setReviews(updated);
    saveLS('vetri360_reviews', updated);
    setEditingReview(null);
    showToast('College review updated');
  };

  const handleApproveItem = (key, label, status) => {
    setConfirmAction({ key, label, status });
  };

  const confirmApprovalAction = () => {
    if (!confirmAction) return;
    const { key, label, status } = confirmAction;
    const next = { ...approvals, [key]: status };
    setApprovals(next);
    saveLS('vetri360_admin_approvals', next);
    setConfirmAction(null);
    showToast(
      `${label} marked ${status}`,
      status === 'Approved' ? 'success' : 'info',
    );
  };

  const totalLeads = agents.reduce((sum, a) => sum + (a.leads || 0), 0);
  const totalAdmissions = agents.reduce((sum, a) => sum + (a.admissions || 0), 0);
  const getCounsellorBookings = (counsellor) =>
    bookings.filter(
      (b) =>
        (b.counsellor || TEAM_MEMBERS[0].name) === counsellor.name,
    );

  const selectedCounsellorBookings = selectedCounsellor
    ? getCounsellorBookings(selectedCounsellor)
    : [];
  const pendingReviewsCount = reviews.filter(
    (r) => r.status && r.status !== 'Verified',
  ).length;

  return (
    <div className="flex w-full flex-1 flex-col lg:flex-row">
      {/* Docked Left Sidebar */}
      <aside className="w-full shrink-0 border-b border-slate-200/80 bg-white lg:sticky lg:top-18 lg:flex lg:h-[calc(100vh-4.5rem)] lg:w-64 lg:flex-col lg:justify-between lg:border-b-0 lg:border-r">
        <div className="p-4 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
          <div className="border-b border-slate-100 px-2 pb-4">
            <div className="truncate font-display text-sm font-extrabold text-brand-900">
              {user?.name || (isAdmin ? 'Vetri360 Admin' : 'Counsellor')}
            </div>
            <div className="mt-0.5 truncate text-[11px] text-slate-500">
              {user?.email || 'admin@vetri360.in'}
            </div>
          </div>

          <div className="mt-4 px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {isAdmin ? t('Admin Controls') : t('Team Workspace')}
          </div>

          <nav
            className="flex gap-1 overflow-x-auto pb-1 lg:block lg:space-y-0.5 lg:overflow-visible lg:pb-0"
            aria-label="Admin portal sections"
          >
            {ADMIN_HUBS.map((hub) => {
              const Icon = hub.icon;
              const active = activeHub === hub.id;
              return (
                <div key={hub.id} className="contents lg:block">
                  <button
                    type="button"
                    onClick={() => selectHub(hub.id)}
                    className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition cursor-pointer lg:w-full ${active
                      ? 'bg-brand-900 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-brand-50 hover:text-brand-900'
                      }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${active ? 'text-accent-400' : 'text-brand-600'
                        }`}
                    />
                    <span>{t(hub.label)}</span>
                  </button>

                  {hub.id === 'students' && isAdmin && (
                    <div className="shrink-0 lg:w-full">
                      <button
                        type="button"
                        onClick={() => {
                          setMasterOpen((p) => !p);
                          selectHub('master');
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition cursor-pointer ${
                          activeHub === 'master'
                            ? 'bg-brand-900 text-white shadow-sm'
                            : 'text-slate-700 hover:bg-brand-50 hover:text-brand-900'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <FolderKanban
                            className={`h-4 w-4 shrink-0 ${
                              activeHub === 'master' ? 'text-accent-400' : 'text-brand-600'
                            }`}
                          />
                          <span>Master</span>
                        </span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${
                            masterOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {masterOpen && (
                        <div className="mt-1 hidden space-y-0.5 border-l-2 border-brand-100 pl-3 ml-3 lg:block">
                          {MASTER_TABS.map((mt) => {
                            const SubIcon = mt.icon;
                            const subActive =
                              activeHub === 'master' && masterTab === mt.id;
                            return (
                              <button
                                key={mt.id}
                                type="button"
                                onClick={() => {
                                  setMasterTab(mt.id);
                                  selectHub('master');
                                }}
                                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition cursor-pointer ${
                                  subActive
                                    ? 'bg-brand-50 text-brand-900'
                                    : 'text-slate-700 hover:bg-brand-50/70 hover:text-brand-900'
                                }`}
                              >
                                <SubIcon
                                  className={`h-4 w-4 shrink-0 ${
                                    subActive ? 'text-accent-500' : 'text-brand-600'
                                  }`}
                                />
                                <span>{mt.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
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
            <span>{t('Sign out')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="min-w-0 flex-1 space-y-6 p-5 sm:p-8">
          {/* MASTER CATALOG (Admin only) */}
          {activeHub === 'master' && isAdmin && (
            <AdminMasterCatalogView
              activeTab={masterTab}
              onTabChange={setMasterTab}
            />
          )}

          {/* COLLEGE MANAGEMENT & IMPORT (UI only, mock data) */}
          {activeHub === 'colleges' && <AdminCollegeManagementView />}

          {/* PAGE 1: OVERVIEW */}
          {activeHub === 'overview' && (
            <>
              {/* Welcome Banner (matching Student Dashboard) */}
              <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 p-6 text-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-500 px-3 py-1 text-[11px] font-bold text-white">
                      {isAdmin ? (
                        <ShieldCheck className="h-3.5 w-3.5" />
                      ) : (
                        <UserCheck className="h-3.5 w-3.5" />
                      )}
                      <span>{isAdmin ? 'Vetri360 Admin' : 'Team / Counsellor'}</span>
                    </span>
                    <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                      {tr('Welcome', 'வரவேற்கிறோம்')},{' '}
                      {user?.name || (isAdmin ? 'Vetri360 Admin' : 'Counsellor')}
                    </h1>
                    <p className="mt-1 text-sm text-brand-100/80">
                      {isAdmin
                        ? tr(
                          'Command centre for registered students, team counsellors, partner mentors, and bookings.',
                          'பதிவு செய்த மாணவர்கள், ஆலோசகர்கள், வழிகாட்டிகள் மற்றும் முன்பதிவுகளுக்கான நிர்வாக மையம்.',
                        )
                        : tr(
                          'Counsellor workspace for student groups, session bookings, and reviews.',
                          'மாணவர் பிரிவுகள், ஆலோசனை முன்பதிவுகள் மற்றும் மதிப்புரைகளுக்கான பணியிடம்.',
                        )}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-brand-50">
                      {students.length} students
                    </span>
                    <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-brand-50">
                      {teamMembers.length + agents.length} team &amp; mentors
                    </span>
                    <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-brand-50">
                      {bookings.length} bookings
                    </span>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => setAddingStudent(true)}
                        className="inline-flex items-center gap-1 rounded-full bg-accent-500 px-3.5 py-1 text-xs font-bold text-white shadow-xs transition hover:bg-accent-600 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Create student</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* KPI Summary Row */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                {[
                  { label: 'Registered students', value: students.length, hub: 'students' },
                  { label: 'Team & mentors', value: teamMembers.length + agents.length, hub: 'team' },
                  { label: 'Admissions', value: totalAdmissions, hub: 'agents' },
                  { label: 'Session bookings', value: bookings.length, hub: 'bookings' },
                ].map((kpi) => (
                  <button
                    key={kpi.label}
                    type="button"
                    onClick={() => selectHub(kpi.hub)}
                    className="rounded-2xl border border-brand-100 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md cursor-pointer"
                  >
                    <div className="text-[11px] font-medium text-slate-500">
                      {t(kpi.label)}
                    </div>
                    <div className="mt-1 font-display text-2xl font-extrabold text-brand-900">
                      {kpi.value}
                    </div>
                  </button>
                ))}
              </div>

              {/* Portal Feature Cards (matching Student Dashboard) */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    hub: 'team',
                    title: 'Counselling team',
                    description: `${teamMembers.length} Vetri360 counsellors handling student sessions across regions.`,
                    icon: UserCheck,
                  },
                  {
                    hub: 'agents',
                    title: 'Mentors & referrals',
                    description: `${agents.length} partner mentors · ${totalAdmissions} admissions.`,
                    icon: Network,
                  },
                  {
                    hub: 'students',
                    title: 'Students by 12th group',
                    description: `Browse all ${students.length} registered students grouped by their 12th stream & full details.`,
                    icon: Users,
                  },
                  {
                    hub: 'bookings',
                    title: 'Session bookings',
                    description: `${bookings.length} counselling slot requests with live status management.`,
                    icon: Calendar,
                  },
                  {
                    hub: 'reviews',
                    title: 'College reviews moderation',
                    description: `${pendingReviewsCount} pending review(s) and ${reviews.length} total student college reviews.`,
                    icon: CheckCircle2,
                  },
                  {
                    hub: 'procourses',
                    title: 'Pro courses',
                    description: `${enrolledCourses.length} pro skill course enrolments to review & approve.`,
                    icon: Code2,
                  },
                  {
                    hub: 'events',
                    title: 'Events & workshops',
                    description: `${registeredEvents.length} event & workshop registrations.`,
                    icon: Activity,
                  },
                  {
                    hub: 'jobs',
                    title: 'Job applications',
                    description: `${savedJobs.length} student job & internship applications.`,
                    icon: Briefcase,
                  },
                  {
                    hub: 'hostelvisits',
                    title: 'Hostel visits',
                    description: `${hostelVisits.length} verified hostel visit requests.`,
                    icon: Building2,
                  },
                  {
                    hub: 'mockmarks',
                    title: 'Practice mock marks',
                    description: `${mockScores.length} submitted mock test scores.`,
                    icon: Award,
                  },
                  {
                    hub: 'shortlisted',
                    title: 'Shortlisted colleges',
                    description: `${shortlistedApps.length} student shortlisted colleges.`,
                    icon: BookmarkCheck,
                  },
                  {
                    hub: 'agents',
                    title: 'Mentor leads & admissions',
                    description: `${totalLeads} total leads and ${totalAdmissions} admissions across Tamil Nadu regions.`,
                    icon: GraduationCap,
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.title}
                      type="button"
                      onClick={() => setActiveHub(card.hub)}
                      className="rounded-2xl border border-brand-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md cursor-pointer"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                        <Icon className="h-4 w-4" />
                      </div>
                      <h3 className="mt-3 font-display text-base font-bold text-brand-900">
                        {t(card.title)}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {card.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                {/* Students by 12th group breakdown */}
                <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-extrabold text-brand-900">
                      {t('Students by 12th group')}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveHub('students')}
                      className="text-xs font-bold text-accent-600 hover:underline cursor-pointer"
                    >
                      View all →
                    </button>
                  </div>
                  <div className="mt-4 space-y-3">
                    {Object.entries(GROUP_LABELS).map(([key, label]) => {
                      const count = groupCounts[key] || 0;
                      const pct = students.length
                        ? Math.round((count / students.length) * 100)
                        : 0;
                      return (
                        <div key={key}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-700">{label}</span>
                            <span className="font-bold text-brand-900">{count}</span>
                          </div>
                          <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-brand-700"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recent session bookings */}
                <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-extrabold text-brand-900">
                      {t('Recent session bookings')}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveHub('bookings')}
                      className="text-xs font-bold text-accent-600 hover:underline cursor-pointer"
                    >
                      Manage →
                    </button>
                  </div>
                  {bookings.length === 0 ? (
                    <p className="mt-3 text-xs text-slate-500">
                      No counselling sessions booked yet.
                    </p>
                  ) : (
                    <div className="mt-3 divide-y divide-slate-100">
                      {bookings.slice(0, 5).map((b) => (
                        <div
                          key={b.id}
                          className="flex items-center justify-between gap-3 py-2.5 text-xs"
                        >
                          <div>
                            <div className="font-bold text-brand-900">
                              {b.studentName} · {b.sessionType}
                            </div>
                            <div className="text-slate-500">
                              {b.mode} · {b.date} {b.timeSlot}
                            </div>
                          </div>
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            {b.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* PAGE 2: COUNSELLING TEAM */}
          {activeHub === 'team' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>Internal Staff</span>
                </div>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
                  Counselling team
                </h1>
                <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                  View Vetri360 counselling team members, areas, and specialisations.
                </p>
              </div>

              {/* Counselling Team Table */}
              <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-base font-extrabold text-brand-900">
                    Counselling team ({teamMembers.filter((m) => {
                      const tq = teamSearch.trim().toLowerCase();
                      const matchArea = teamAreaFilter === 'All' || m.area === teamAreaFilter;
                      const matchQ = !tq || m.name.toLowerCase().includes(tq) || m.role.toLowerCase().includes(tq) || m.specialisation.toLowerCase().includes(tq) || m.area.toLowerCase().includes(tq);
                      return matchArea && matchQ;
                    }).length})
                  </h2>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setAddingCounsellor(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-accent-500 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-accent-600 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add counsellor</span>
                    </button>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <div className="relative w-full sm:w-56">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={teamSearch}
                      onChange={(e) => setTeamSearch(e.target.value)}
                      placeholder="Search counsellor, role, area..."
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8.5 pr-8 text-xs font-medium text-slate-900 outline-none transition focus:border-brand-500 focus:bg-white"
                    />
                    {teamSearch && (
                      <button
                        type="button"
                        onClick={() => setTeamSearch('')}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="w-full sm:w-44">
                    <SearchableSelect
                      compact
                      value={teamAreaFilter}
                      placeholder="All areas"
                      options={[
                        { value: 'All', label: 'All areas' },
                        ...Array.from(new Set(teamMembers.map((m) => m.area))).map((a) => ({
                          value: a,
                          label: a,
                        })),
                      ]}
                      onChange={(val) => setTeamAreaFilter(val || 'All')}
                    />
                  </div>

                  {(teamSearch || teamAreaFilter !== 'All') && (
                    <button
                      type="button"
                      onClick={() => {
                        setTeamSearch('');
                        setTeamAreaFilter('All');
                      }}
                      className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 transition hover:bg-slate-100 cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                        <th className="py-2.5 pr-3">#</th>
                        <th className="py-2.5 pr-3">Counsellor</th>
                        <th className="py-2.5 pr-3">Role</th>
                        <th className="py-2.5 pr-3">Specialisation</th>
                        <th className="py-2.5 pr-3">Area</th>
                        <th className="py-2.5 pr-3">Email</th>
                        <th className="py-2.5 pr-3">Status</th>
                        <th className="py-2.5 text-right">Sessions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {teamMembers
                        .filter((m) => {
                          const tq = teamSearch.trim().toLowerCase();
                          const matchArea = teamAreaFilter === 'All' || m.area === teamAreaFilter;
                          const matchQ = !tq || m.name.toLowerCase().includes(tq) || m.role.toLowerCase().includes(tq) || m.specialisation.toLowerCase().includes(tq) || m.area.toLowerCase().includes(tq);
                          return matchArea && matchQ;
                        })
                        .map((m, idx) => (
                        <tr key={m.id} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-3 font-mono text-slate-400">
                            {idx + 1}
                          </td>
                          <td className="py-3 pr-3 font-bold text-brand-900">
                            {m.name}
                          </td>
                          <td className="py-3 pr-3 font-semibold text-accent-700">
                            {m.role}
                          </td>
                          <td className="py-3 pr-3 text-slate-600">
                            {m.specialisation}
                          </td>
                          <td className="py-3 pr-3 text-slate-700">{m.area}</td>
                          <td className="py-3 pr-3 font-mono text-[11px] text-slate-500">
                            {m.email}
                          </td>
                          <td className="py-3 pr-3">
                            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                              {m.status}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedCounsellor(m)}
                              className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-800 transition hover:bg-brand-900 hover:text-white cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>{getCounsellorBookings(m).length}</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Referred Students Table when a referrer agent is selected */}
              {selectedReferrerId !== 'All' &&
                (() => {
                  const refAgent = agents.find((ag) => ag.id === selectedReferrerId);
                  const refStudents = refAgent ? getAgentReferredStudents(refAgent) : [];
                  return (
                    <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 className="font-display text-base font-extrabold text-brand-900">
                            Students referred by {refAgent?.name || selectedReferrerId} (
                            {refAgent?.id || selectedReferrerId}) — {refStudents.length} registered
                          </h2>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Students who registered using this agent&apos;s ID or name.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedReferrerId('All')}
                          className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Clear filter
                        </button>
                      </div>

                      {refStudents.length === 0 ? (
                        <p className="mt-4 text-xs text-slate-500">
                          No students have registered with this agent ID yet.
                        </p>
                      ) : (
                        <div className="mt-4 overflow-x-auto">
                          <table className="w-full min-w-[640px] text-left text-xs">
                            <thead>
                              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                                <th className="py-2.5 pr-3">Student Name</th>
                                <th className="py-2.5 pr-3">Email</th>
                                <th className="py-2.5 pr-3">Phone</th>
                                <th className="py-2.5 pr-3">Group / Stream</th>
                                <th className="py-2.5 pr-3">Referred By</th>
                                <th className="py-2.5">Registered</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {refStudents.map((st, idx) => (
                                <tr key={st.email || idx} className="hover:bg-slate-50/70">
                                  <td className="py-3 pr-3 font-bold text-brand-900">
                                    {st.name || 'Student'}
                                  </td>
                                  <td className="py-3 pr-3 text-slate-600">
                                    {st.email || '—'}
                                  </td>
                                  <td className="py-3 pr-3 font-mono text-slate-700">
                                    {st.phone || '—'}
                                  </td>
                                  <td className="py-3 pr-3 text-slate-700">
                                    {getEducationLevelLabel(st.educationLevel)} ·{' '}
                                    {getGroupOrBranchLabel(st.educationLevel, st.group)}
                                  </td>
                                  <td className="py-3 pr-3">
                                    <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-bold text-brand-800">
                                      {st.referredBy}
                                    </span>
                                  </td>
                                  <td className="py-3 font-mono text-slate-500">
                                    {st.createdAt || '—'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })()}
            </div>
          )}

          {/* PAGE 3: AGENTS */}
          {activeHub === 'agents' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
                  <Network className="h-3.5 w-3.5" />
                  <span>Partner Mentors</span>
                </div>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
                  Mentors
                </h1>
                <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                  Manage partner mentors, admissions, and referral links.
                </p>
              </div>

              {/* Mentors Register */}
              <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-base font-extrabold text-brand-900">
                    Mentors ({filteredAgents.length})
                  </h2>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-xs font-semibold text-slate-500">
                      Total Admissions: <b className="text-brand-900">{totalAdmissions}</b>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => setAddingAgent(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-accent-500 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-accent-600 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add mentor</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <div className="relative w-full sm:w-56">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={agentSearch}
                      onChange={(e) => setAgentSearch(e.target.value)}
                      placeholder="Search mentor ID, name, area..."
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8.5 pr-8 text-xs font-medium text-slate-900 outline-none transition focus:border-brand-500 focus:bg-white"
                    />
                    {agentSearch && (
                      <button
                        type="button"
                        onClick={() => setAgentSearch('')}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="w-full sm:w-48">
                    <SearchableSelect
                      compact
                      value={selectedReferrerId}
                      placeholder="All mentors"
                      options={[
                        { value: 'All', label: 'All mentors' },
                        ...agents.map((ag) => ({
                          value: ag.id,
                          label: `${ag.name} (${ag.id})`,
                        })),
                      ]}
                      onChange={(val) => setSelectedReferrerId(val || 'All')}
                    />
                  </div>

                  <div className="w-full sm:w-48">
                    <SearchableSelect
                      compact
                      value={referralFilter}
                      placeholder="All referrals"
                      options={[
                        { value: 'All', label: 'All referrals' },
                        { value: 'With referrals', label: 'Has referred students' },
                        { value: 'No referrals', label: 'No referrals yet' },
                      ]}
                      onChange={(val) => setReferralFilter(val || 'All')}
                    />
                  </div>

                  {(agentSearch || selectedReferrerId !== 'All' || referralFilter !== 'All') && (
                    <button
                      type="button"
                      onClick={() => {
                        setAgentSearch('');
                        setSelectedReferrerId('All');
                        setReferralFilter('All');
                      }}
                      className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 transition hover:bg-slate-100 cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                        <th className="py-2.5 pr-3">Mentor ID</th>
                        <th className="py-2.5 pr-3">Name</th>
                        <th className="py-2.5 pr-3">Reports To</th>
                        <th className="py-2.5 pr-3">Area</th>
                        <th className="py-2.5 pr-3">Admissions</th>
                        <th className="py-2.5 pr-3">Referred</th>
                        <th className="py-2.5 pr-3">Comm %</th>
                        <th className="py-2.5 pr-3">Reg URL</th>
                        <th className="py-2.5 pr-3">Status</th>
                        <th className="py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredAgents.map((a) => {
                        const referredStudents = getAgentReferredStudents(a);
                        const referredCount = referredStudents.length;
                        return (
                          <tr key={a.id} className="hover:bg-slate-50/70">
                            <td className="py-3 pr-3 font-mono font-bold text-brand-800">
                              {a.id}
                            </td>
                            <td className="py-3 pr-3 font-bold text-slate-900">
                              {a.name}
                            </td>
                            <td className="py-3 pr-3 text-slate-600">{a.reportsTo}</td>
                            <td className="py-3 pr-3 text-slate-700">{a.area}</td>
                            <td className="py-3 pr-3 font-bold text-emerald-700">
                              {a.admissions}
                            </td>
                            <td className="py-3 pr-3 font-bold text-brand-700">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedAgentReferrals({
                                    agent: a,
                                    students: referredStudents,
                                  })
                                }
                                title="View referred students"
                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition cursor-pointer ${referredCount > 0
                                  ? 'bg-brand-100 text-brand-800 hover:bg-brand-200'
                                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                  }`}
                              >
                                <Eye className="h-3 w-3" />
                                <span>{referredCount}</span>
                              </button>
                            </td>
                            <td className="py-3 pr-3 font-semibold text-slate-700">
                              {a.commissionPct}%
                            </td>
                            <td className="py-3 pr-3">
                              <button
                                type="button"
                                onClick={() => {
                                  const url = `${window.location.origin}/register?ref=${encodeURIComponent(a.id)}`;
                                  navigator.clipboard?.writeText(url);
                                  showToast(`Copied registration link for ${a.name} (${a.id})`);
                                }}
                                title={`Copy /register?ref=${a.id}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-800 transition hover:bg-brand-100 cursor-pointer"
                              >
                                <Copy className="h-3 w-3" />
                                <span>Copy link</span>
                              </button>
                            </td>
                            <td className="py-3 pr-3">
                              <span
                                className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${a.status === 'Active'
                                  ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200'
                                  : a.status === 'Pending'
                                    ? 'bg-amber-100 text-amber-800 ring-1 ring-amber-200'
                                    : 'bg-red-100 text-red-800 ring-1 ring-red-200'
                                  }`}
                              >
                                {a.status}
                              </span>
                            </td>
                            <td className="py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setViewingMentor({
                                      mentor: a,
                                      referredStudents,
                                    })
                                  }
                                  title="View mentor details"
                                  aria-label="View mentor details"
                                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-400 bg-emerald-50 text-emerald-600 transition hover:bg-emerald-100 cursor-pointer"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditMentor(a)}
                                  title="Edit mentor"
                                  aria-label="Edit mentor"
                                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-blue-400 bg-blue-50 text-blue-600 transition hover:bg-blue-100 cursor-pointer"
                                >
                                  <SquarePen className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeletingMentor(a)}
                                  title="Delete mentor"
                                  aria-label="Delete mentor"
                                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-red-400 bg-red-50 text-red-600 transition hover:bg-red-100 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Referred Students Table when a referrer agent is selected */}
              {selectedReferrerId !== 'All' &&
                (() => {
                  const refAgent = agents.find((ag) => ag.id === selectedReferrerId);
                  const refStudents = refAgent ? getAgentReferredStudents(refAgent) : [];
                  return (
                    <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 className="font-display text-base font-extrabold text-brand-900">
                            Students referred by {refAgent?.name || selectedReferrerId} (
                            {refAgent?.id || selectedReferrerId}) — {refStudents.length} registered
                          </h2>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Students who registered using this agent&apos;s ID or name.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedReferrerId('All')}
                          className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Clear filter
                        </button>
                      </div>

                      {refStudents.length === 0 ? (
                        <p className="mt-4 text-xs text-slate-500">
                          No students have registered with this agent ID yet.
                        </p>
                      ) : (
                        <div className="mt-4 overflow-x-auto">
                          <table className="w-full min-w-[640px] text-left text-xs">
                            <thead>
                              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                                <th className="py-2.5 pr-3">Student Name</th>
                                <th className="py-2.5 pr-3">Email</th>
                                <th className="py-2.5 pr-3">Phone</th>
                                <th className="py-2.5 pr-3">Group / Stream</th>
                                <th className="py-2.5 pr-3">Referred By</th>
                                <th className="py-2.5">Registered</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {refStudents.map((st, idx) => (
                                <tr key={st.email || idx} className="hover:bg-slate-50/70">
                                  <td className="py-3 pr-3 font-bold text-brand-900">
                                    {st.name || 'Student'}
                                  </td>
                                  <td className="py-3 pr-3 text-slate-600">
                                    {st.email || '—'}
                                  </td>
                                  <td className="py-3 pr-3 font-mono text-slate-700">
                                    {st.phone || '—'}
                                  </td>
                                  <td className="py-3 pr-3 text-slate-700">
                                    {getEducationLevelLabel(st.educationLevel)} ·{' '}
                                    {getGroupOrBranchLabel(st.educationLevel, st.group)}
                                  </td>
                                  <td className="py-3 pr-3">
                                    <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-bold text-brand-800">
                                      {st.referredBy}
                                    </span>
                                  </td>
                                  <td className="py-3 font-mono text-slate-500">
                                    {st.createdAt || '—'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })()}

              {/* Referred Students Modal */}
              {selectedAgentReferrals && (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="agent-referrals-modal-title"
                  onClick={() => setSelectedAgentReferrals(null)}
                >
                  <div
                    className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-brand-100 bg-white p-7 sm:p-8 shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedAgentReferrals(null)}
                      aria-label="Close modal"
                      className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="h-5 w-5" />
                    </button>

                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
                      Referred Students · {selectedAgentReferrals.agent.id}
                    </div>
                    <h2
                      id="agent-referrals-modal-title"
                      className="mt-1 font-display text-lg font-extrabold text-brand-900"
                    >
                      {selectedAgentReferrals.agent.name} ({selectedAgentReferrals.students.length})
                    </h2>

                    {selectedAgentReferrals.students.length === 0 ? (
                      <p className="mt-4 text-xs text-slate-500">
                        No students have registered with this agent ID yet.
                      </p>
                    ) : (
                      <div className="mt-4 divide-y divide-slate-100">
                        {selectedAgentReferrals.students.map((st, idx) => (
                          <div key={st.email || idx} className="py-3 first:pt-0 last:pb-0">
                            <div className="flex items-center justify-between gap-2">
                              <div className="text-sm font-bold text-brand-900">
                                {st.name || 'Student'}
                              </div>
                              <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-bold text-brand-800">
                                {st.referredBy}
                              </span>
                            </div>
                            <div className="mt-0.5 text-xs text-slate-600">
                              {st.email || '—'} ·{' '}
                              {st.mobileNumber
                                ? `${st.mobileNumber} (${MOBILE_TYPE_LABELS[st.mobileNumberType] || 'Mobile'})`
                                : st.phone || '—'}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-500">
                              {getEducationLevelLabel(st.educationLevel)} ·{' '}
                              {getGroupOrBranchLabel(st.educationLevel, st.group)} · Registered{' '}
                              {st.createdAt || '—'}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Add Agent Modal (Admin only) */}
              {addingAgent && (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="add-agent-modal-title"
                  onClick={() => setAddingAgent(false)}
                >
                  <div
                    className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-brand-100 bg-white p-7 sm:p-8 shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => setAddingAgent(false)}
                      aria-label="Close modal"
                      className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="h-5 w-5" />
                    </button>

                    <h2
                      id="add-agent-modal-title"
                      className="font-display text-xl font-extrabold text-brand-900"
                    >
                      Add partner mentor
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Only Admin can add and configure partner mentors.
                    </p>

                    <form onSubmit={handleAddAgent} className="mt-5 space-y-4">
                      <label className="block text-xs font-semibold text-slate-700">
                        Mentor name *
                        <input
                          type="text"
                          value={newAgent.name}
                          onChange={(e) =>
                            setNewAgent((p) => ({ ...p, name: e.target.value }))
                          }
                          placeholder="e.g. Anitha"
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                        />
                      </label>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block text-xs font-semibold text-slate-700">
                          Login email *
                          <input
                            type="email"
                            value={newAgent.email}
                            onChange={(e) =>
                              setNewAgent((p) => ({ ...p, email: e.target.value }))
                            }
                            placeholder="mentor@vetri360.in"
                            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                          />
                        </label>

                        <label className="block text-xs font-semibold text-slate-700">
                          Password *
                          <input
                            type="password"
                            value={newAgent.password}
                            onChange={(e) =>
                              setNewAgent((p) => ({ ...p, password: e.target.value }))
                            }
                            placeholder="Min 6 characters"
                            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                          />
                        </label>
                      </div>

                      <label className="block text-xs font-semibold text-slate-700">
                        Area *
                        <input
                          type="text"
                          value={newAgent.area}
                          onChange={(e) =>
                            setNewAgent((p) => ({ ...p, area: e.target.value }))
                          }
                          placeholder="e.g. Perambalur"
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                        />
                      </label>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block text-xs font-semibold text-slate-700">
                          Reports to
                          <input
                            type="text"
                            value={newAgent.reportsTo}
                            onChange={(e) =>
                              setNewAgent((p) => ({
                                ...p,
                                reportsTo: e.target.value,
                              }))
                            }
                            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                          />
                        </label>

                        <label className="block text-xs font-semibold text-slate-700">
                          Commission %
                          <input
                            type="number"
                            min="1"
                            max="30"
                            value={newAgent.commissionPct}
                            onChange={(e) =>
                              setNewAgent((p) => ({
                                ...p,
                                commissionPct: e.target.value,
                              }))
                            }
                            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-brand-500"
                          />
                        </label>
                      </div>

                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setAddingAgent(false)}
                          className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="rounded-xl bg-accent-500 px-4 py-2 text-xs font-bold text-white hover:bg-accent-600 cursor-pointer"
                        >
                          Add mentor
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PAGE 3: STUDENTS BASED ON THEIR 12TH GROUP */}
          {activeHub === 'students' && (
            <div className="space-y-5">
              {/* Clean Unboxed Header */}
              <div className="flex flex-wrap items-end justify-between gap-4 pt-1">
                <div>
                  <h1 className="font-display text-2xl font-extrabold tracking-tight text-brand-900">
                    Students by 12th group
                  </h1>
                  <p className="mt-1 text-sm text-slate-500">
                    Browse {filteredStudents.length} registered student{filteredStudents.length === 1 ? '' : 's'} grouped by education level and stream.
                  </p>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setAddingStudent(true)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-accent-500 px-4 text-xs font-bold text-white shadow-xs transition hover:bg-accent-600 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create student</span>
                  </button>
                )}
              </div>

              {/* Clean Students Directory Surface */}
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
                {/* Compact Search + Filters Toolbar */}
                <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-100 px-5 py-4">
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      placeholder="Search name, email, course..."
                      className="h-9.5 w-full rounded-xl bg-slate-50 pl-9.5 pr-8 text-xs font-medium text-slate-900 ring-1 ring-slate-200/80 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-brand-500/30"
                    />
                    {studentSearch && (
                      <button
                        type="button"
                        onClick={() => setStudentSearch('')}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="w-full sm:w-44">
                    <SearchableSelect
                      compact
                      value={eduLevelFilter}
                      placeholder="All education levels"
                      options={[
                        { value: 'All', label: 'All education levels' },
                        ...EDUCATION_LEVELS,
                      ]}
                      onChange={(val) => setEduLevelFilter(val || 'All')}
                    />
                  </div>

                  <div className="w-full sm:w-52">
                    <SearchableSelect
                      compact
                      value={groupFilter}
                      placeholder={`All 12th groups (${students.length})`}
                      options={[
                        { value: 'All', label: `All 12th groups (${students.length})` },
                        ...Object.entries(GROUP_LABELS).map(([key, label]) => ({
                          value: key,
                          label: `${label} (${groupCounts[key] || 0})`,
                        })),
                      ]}
                      onChange={(val) => setGroupFilter(val || 'All')}
                    />
                  </div>

                  <div className="w-full sm:w-48">
                    <SearchableSelect
                      compact
                      value={referredByFilter}
                      placeholder="All referrers"
                      options={[
                        { value: 'All', label: 'All referrers' },
                        { value: 'Admin (Direct)', label: 'Admin (Direct)' },
                        ...agents.map((ag) => ({
                          value: `${ag.name} / ${ag.id}`,
                          label: `${ag.name} (${ag.id})`,
                        })),
                      ]}
                      onChange={(val) => setReferredByFilter(val || 'All')}
                    />
                  </div>

                  <div className="flex h-9 items-center gap-2 rounded-xl bg-slate-50 px-3 ring-1 ring-slate-200/80">
                    <span className="text-[11px] font-bold text-slate-400">From</span>
                    <input
                      type="date"
                      aria-label="From date"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      className="bg-transparent text-xs font-medium text-slate-700 outline-none"
                    />
                  </div>

                  <div className="flex h-9 items-center gap-2 rounded-xl bg-slate-50 px-3 ring-1 ring-slate-200/80">
                    <span className="text-[11px] font-bold text-slate-400">To</span>
                    <input
                      type="date"
                      aria-label="To date"
                      value={toDate}
                      onChange={(e) => setToDate(e.target.value)}
                      className="bg-transparent text-xs font-medium text-slate-700 outline-none"
                    />
                  </div>

                  {(studentSearch || eduLevelFilter !== 'All' || groupFilter !== 'All' || referredByFilter !== 'All' || fromDate || toDate) && (
                    <button
                      type="button"
                      onClick={() => {
                        setStudentSearch('');
                        setEduLevelFilter('All');
                        setGroupFilter('All');
                        setReferredByFilter('All');
                        setFromDate('');
                        setToDate('');
                      }}
                      className="h-9 rounded-xl px-2.5 text-xs font-bold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>

                {filteredStudents.length === 0 ? (
                  <div className="px-6 py-14 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
                      <Users className="h-6 w-6" />
                    </div>
                    <p className="mt-3 font-display text-sm font-bold text-slate-800">
                      No matching students
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try adjusting your search or clearing the active filters.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[780px] text-left">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          <th className="py-3 pl-5 pr-3">#</th>
                          <th className="px-3 py-3">Student</th>
                          <th className="px-3 py-3">Level &amp; Group</th>
                          <th className="px-3 py-3">Interested Course</th>
                          <th className="px-3 py-3">Community &amp; Place</th>
                          <th className="px-3 py-3">Referred By</th>
                          <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {filteredStudents.map((s, idx) => (
                          <tr
                            key={s.email || s.name}
                            className="group transition-colors hover:bg-slate-50/80"
                          >
                            <td className="py-3.5 pl-5 pr-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                              {idx + 1}
                            </td>
                            <td className="max-w-[240px] px-3 py-3.5">
                              <button
                                type="button"
                                onClick={() => setModalStudent(s)}
                                className="block max-w-full truncate text-left text-[13px] font-bold text-slate-900 transition hover:text-brand-700 cursor-pointer"
                              >
                                {s.name || 'Unnamed Student'}
                              </button>
                              <div className="mt-0.5 truncate text-[11px] text-slate-500">
                                {s.email || '—'}
                              </div>
                            </td>
                            <td className="max-w-[220px] px-3 py-3.5">
                              <span className="inline-block rounded-full bg-brand-50/90 px-2.5 py-0.5 text-[11px] font-semibold text-brand-800">
                                {getEducationLevelLabel(s.educationLevel)}
                              </span>
                              <div className="mt-1 truncate text-[11px] font-medium text-slate-600">
                                {getGroupOrBranchLabel(s.educationLevel, s.group)}
                              </div>
                            </td>
                            <td className="max-w-[200px] px-3 py-3.5 font-semibold text-slate-800">
                              <span className="line-clamp-2">{s.course || '—'}</span>
                            </td>
                            <td className="px-3 py-3.5">
                              <div className="font-semibold text-slate-700">
                                {s.community || '—'}
                              </div>
                              <div className="mt-0.5 text-[11px] text-slate-500">
                                {s.birthPlace || '—'}
                              </div>
                            </td>
                            <td className="px-3 py-3.5 text-slate-600">
                              {s.referredBy || '—'}
                            </td>
                            <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setModalStudent(s)}
                                title="View student details"
                                aria-label={`View details for ${s.name || 'student'}`}
                                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-brand-50 hover:text-brand-800 cursor-pointer"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Student Full Details Modal */}
              {modalStudent && (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="student-detail-modal-title"
                  onClick={() => setModalStudent(null)}
                >
                  <div
                    className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-brand-100 bg-white p-7 sm:p-8 shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => setModalStudent(null)}
                      aria-label="Close modal"
                      className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="h-5 w-5" />
                    </button>

                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-accent-600">
                      <GraduationCap className="h-4 w-4" />
                      <span>Student full details</span>
                    </div>
                    <h2
                      id="student-detail-modal-title"
                      className="mt-1 font-display text-xl font-extrabold text-brand-900"
                    >
                      {modalStudent.name || 'Unnamed Student'}
                    </h2>
                    <p className="text-sm text-slate-500">{modalStudent.email || '—'}</p>

                    <dl className="mt-5 space-y-1.5 text-sm">
                      {[
                        ['Student ID', modalStudent.studentId || '—'],
                        [
                          'Mobile Number',
                          modalStudent.mobileNumber
                            ? `${modalStudent.mobileNumber} (${MOBILE_TYPE_LABELS[modalStudent.mobileNumberType] || 'Student'})`
                            : '—',
                        ],
                        [
                          'Completed education level',
                          getEducationLevelLabel(modalStudent.educationLevel),
                        ],
                        [
                          STAGE_FIELD_LABELS[modalStudent.educationLevel]?.groupLabel ||
                            'Group / branch',
                          getGroupOrBranchLabel(
                            modalStudent.educationLevel,
                            modalStudent.group,
                          ),
                        ],
                        [
                          STAGE_FIELD_LABELS[modalStudent.educationLevel]?.courseLabel ||
                            'Interested course',
                          modalStudent.course || '—',
                        ],
                        ['Community', modalStudent.community || '—'],
                        ['Gender', modalStudent.gender || '—'],
                        ['Date of birth', modalStudent.dob || '—'],
                        ['Birth time', modalStudent.birthTime || '—'],
                        ['Birth place', modalStudent.birthPlace || '—'],
                        ['Referred by', modalStudent.referredBy || '—'],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="flex items-center justify-between gap-3 py-2.5"
                        >
                          <dt className="font-semibold text-slate-500">{label}</dt>
                          <dd className="text-right font-bold text-slate-900">
                            {value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <div className="mt-5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => setModalStudent(null)}
                        className="rounded-xl bg-brand-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-800 cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* PAGE 5: SESSION BOOKINGS */}
          {activeHub === 'bookings' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Counselling Appointments</span>
                </div>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
                  Session bookings
                </h1>
                <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                  Manage counselling slots booked by students and update appointment status.
                </p>
              </div>

              <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-accent-600" />
                  <h2 className="font-display text-base font-extrabold text-brand-900">
                    Counselling session bookings ({filteredBookings.length})
                  </h2>
                </div>

                <DateSearchFilterBar
                  search={actSearch}
                  onSearchChange={setActSearch}
                  fromDate={actFromDate}
                  onFromChange={setActFromDate}
                  toDate={actToDate}
                  onToChange={setActToDate}
                  placeholder="Search student, phone, session..."
                />

                {filteredBookings.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">
                    No counselling bookings match your filter.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-slate-100">
                    {filteredBookings.map((b) => (
                      <div
                        key={b.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div>
                          <div className="text-sm font-bold text-brand-900">
                            {b.sessionType} — {b.studentName}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-600">
                            {b.phone} · {b.mode} · {b.date} {b.timeSlot}
                          </div>
                          {b.notes && (
                            <div className="mt-1 text-[11px] text-slate-500">
                              {b.notes}
                            </div>
                          )}
                        </div>
                        {!b.status || b.status === 'Pending' ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
                              Pending
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmBookingAction({
                                  booking: b,
                                  status: 'Scheduled',
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700 cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleBookingStatus(b.id, 'Cancelled')}
                              className="rounded-xl border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <select
                            value={b.status}
                            onChange={(e) => handleBookingStatus(b.id, e.target.value)}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 outline-none focus:border-brand-500"
                          >
                            {['Scheduled', 'Completed', 'Cancelled'].map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PAGE 5B: MENTORSHIP BATCHES */}
          {activeHub === 'mentorship' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>Career Mentorship Program</span>
                </div>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
                  Mentorship batches
                </h1>
                <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                  View and approve students registered for Career mentorship program batches.
                </p>
              </div>

              <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
                <h2 className="font-display text-base font-extrabold text-brand-900">
                  Mentorship registrations ({mentorshipItems.length})
                </h2>

                <DateSearchFilterBar
                  search={actSearch}
                  onSearchChange={setActSearch}
                  fromDate={actFromDate}
                  onFromChange={setActFromDate}
                  toDate={actToDate}
                  onToChange={setActToDate}
                  statusFilter={actStatusFilter}
                  onStatusChange={setActStatusFilter}
                  placeholder="Search student or batch..."
                />

                {mentorshipItems.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">
                    No mentorship registrations match your filter.
                  </p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                          <th className="py-2.5 pr-3">Student</th>
                          <th className="py-2.5 pr-3">Batch & Mode</th>
                          <th className="py-2.5 pr-3">Date</th>
                          <th className="py-2.5 pr-3">Status</th>
                          <th className="py-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {mentorshipItems.map((item) => {
                          const st = approvals[item.id] || item.status || 'Pending';
                          return (
                            <tr key={item.id} className="hover:bg-slate-50/70">
                              <td className="py-3 pr-3">
                                <div className="font-bold text-brand-900">
                                  {item.studentName || 'Student'}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {item.studentEmail || '—'}
                                </div>
                              </td>
                              <td className="py-3 pr-3 font-bold text-slate-900">
                                {item.title}
                              </td>
                              <td className="py-3 pr-3 font-mono text-slate-500">
                                {item.createdAt || '—'}
                              </td>
                              <td className="py-3 pr-3">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${st === 'Approved'
                                    ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200'
                                    : st === 'Rejected'
                                      ? 'bg-red-100 text-red-800 ring-1 ring-red-200'
                                      : 'bg-amber-100 text-amber-800 ring-1 ring-amber-200'
                                    }`}
                                >
                                  {st}
                                </span>
                              </td>
                              <td className="py-3 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleApproveItem(
                                        item.id,
                                        `${item.studentName} · ${item.title}`,
                                        'Approved',
                                      )
                                    }
                                    className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 cursor-pointer"
                                  >
                                    Approve
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleApproveItem(
                                        item.id,
                                        `${item.studentName} · ${item.title}`,
                                        'Rejected',
                                      )
                                    }
                                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                                  >
                                    Reject
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SEPARATE APPROVAL PAGES: PRO COURSES, EVENTS, JOBS, SENIOR CALLS, HOSTEL VISITS */}
          {[
            {
              id: 'procourses',
              eyebrow: 'Learn',
              title: 'Pro courses',
              subtitle: 'Review and approve student pro skill course enrolments.',
              tableTitle: 'Pro course enrolments',
              colLabel: 'Course',
              placeholder: 'Search student or course...',
              emptyText: 'No pro course enrolments match your filter.',
              icon: Code2,
              items: proCourseItems,
            },
            {
              id: 'events',
              eyebrow: 'Events & Internships',
              title: 'Events & workshops',
              subtitle: 'Review and approve student event and hackathon registrations.',
              tableTitle: 'Event registrations',
              colLabel: 'Event / Workshop',
              placeholder: 'Search student or event...',
              emptyText: 'No event registrations match your filter.',
              icon: Activity,
              items: eventItems,
            },
            {
              id: 'jobs',
              eyebrow: 'Internships & Jobs',
              title: 'Job applications',
              subtitle: 'Review and approve student job and internship applications.',
              tableTitle: 'Job applications',
              colLabel: 'Role / Company',
              placeholder: 'Search student or job role...',
              emptyText: 'No job applications match your filter.',
              icon: Briefcase,
              items: jobItems,
            },
            {
              id: 'hostelvisits',
              eyebrow: 'Campus Life',
              title: 'Hostel visits',
              subtitle: 'Review and approve student hostel & PG visit requests.',
              tableTitle: 'Hostel visit requests',
              colLabel: 'Hostel / PG',
              placeholder: 'Search student or hostel...',
              emptyText: 'No hostel visit requests match your filter.',
              icon: Building2,
              items: hostelVisitItems,
            },
          ]
            .filter((cfg) => cfg.id === activeHub)
            .map((cfg) => {
              const PageIcon = cfg.icon;
              return (
                <div key={cfg.id} className="space-y-6">
                  <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
                    <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
                      <PageIcon className="h-3.5 w-3.5" />
                      <span>{cfg.eyebrow}</span>
                    </div>
                    <h1 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
                      {cfg.title}
                    </h1>
                    <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                      {cfg.subtitle}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
                    <h2 className="font-display text-base font-extrabold text-brand-900">
                      {cfg.tableTitle} ({cfg.items.length})
                    </h2>
                    <DateSearchFilterBar
                      search={actSearch}
                      onSearchChange={setActSearch}
                      fromDate={actFromDate}
                      onFromChange={setActFromDate}
                      toDate={actToDate}
                      onToChange={setActToDate}
                      statusFilter={actStatusFilter}
                      onStatusChange={setActStatusFilter}
                      placeholder={cfg.placeholder}
                    />
                    {cfg.items.length === 0 ? (
                      <p className="mt-4 text-xs text-slate-500">{cfg.emptyText}</p>
                    ) : (
                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[640px] text-left text-xs">
                          <thead>
                            <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                              <th className="py-2.5 pr-3">Student</th>
                              <th className="py-2.5 pr-3">{cfg.colLabel}</th>
                              <th className="py-2.5 pr-3">Date</th>
                              <th className="py-2.5 pr-3">Status</th>
                              <th className="py-2.5 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {cfg.items.map((item) => {
                              const st = approvals[item.id] || item.status || 'Pending';
                              return (
                                <tr key={item.id} className="hover:bg-slate-50/70">
                                  <td className="py-3 pr-3">
                                    <div className="font-bold text-brand-900">
                                      {item.studentName || 'Student'}
                                    </div>
                                    <div className="text-[11px] text-slate-500">
                                      {item.studentEmail || '—'}
                                    </div>
                                  </td>
                                  <td className="py-3 pr-3 font-bold text-slate-900">
                                    {item.title}
                                  </td>
                                  <td className="py-3 pr-3 font-mono text-slate-500">
                                    {item.createdAt || '—'}
                                  </td>
                                  <td className="py-3 pr-3">
                                    <span
                                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${st === 'Approved'
                                        ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200'
                                        : st === 'Rejected'
                                          ? 'bg-red-100 text-red-800 ring-1 ring-red-200'
                                          : 'bg-amber-100 text-amber-800 ring-1 ring-amber-200'
                                        }`}
                                    >
                                      {st}
                                    </span>
                                  </td>
                                  <td className="py-3 text-right">
                                    <div className="inline-flex items-center gap-1.5">
                                      {['procourses', 'events', 'jobs'].includes(cfg.id) && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const sourceList =
                                              cfg.id === 'procourses'
                                                ? loadCatalog('courses')
                                                : cfg.id === 'events'
                                                  ? loadCatalog('events')
                                                  : loadCatalog('jobs');
                                            const matched = sourceList.find(
                                              (entry) => entry.title === item.title,
                                            );
                                            const savedJobApps =
                                              cfg.id === 'jobs'
                                                ? loadLS('vetri360_job_applications', {})
                                                : {};
                                            setModalCourse({
                                              ...(matched || {}),
                                              kind: cfg.id,
                                              kindLabel:
                                                cfg.id === 'procourses'
                                                  ? 'Pro Skill Course'
                                                  : cfg.id === 'events'
                                                    ? 'Event / Workshop'
                                                    : 'Job / Internship',
                                              title: item.title,
                                              studentName: item.studentName,
                                              studentEmail: item.studentEmail,
                                              createdAt: item.createdAt,
                                              status: st,
                                              appDetails:
                                                item.details ||
                                                savedJobApps[item.title] ||
                                                null,
                                            });
                                          }}
                                          title="View details"
                                          aria-label="View details"
                                          className="rounded-lg border border-slate-200 p-1.5 text-brand-700 transition hover:bg-brand-50 cursor-pointer"
                                        >
                                          <Eye className="h-3.5 w-3.5" />
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleApproveItem(
                                            item.id,
                                            `${item.studentName} · ${item.title}`,
                                            'Approved',
                                          )
                                        }
                                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 cursor-pointer"
                                      >
                                        Approve
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleApproveItem(
                                            item.id,
                                            `${item.studentName} · ${item.title}`,
                                            'Rejected',
                                          )
                                        }
                                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                                      >
                                        Reject
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

          {/* SEPARATE PAGE: PRACTICE MOCK MARKS */}
          {activeHub === 'mockmarks' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
                  <Award className="h-3.5 w-3.5" />
                  <span>Practice &amp; Campus Life</span>
                </div>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
                  Practice mock marks
                </h1>
                <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                  View student mock test scores filtered by date and student name.
                </p>
              </div>

              {selectedMockSheet ? (() => {
                const mockSet = MOCK_SETS.find(
                  (s) => s.title === selectedMockSheet.title,
                );
                const ans = selectedMockSheet.ans || {};
                return (
                  <div className="space-y-4">
                    <button
                      type="button"
                      onClick={() => setSelectedMockSheet(null)}
                      className="inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-white px-4 py-2 text-xs font-bold text-brand-800 transition hover:bg-brand-50 cursor-pointer"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Back to mock marks</span>
                    </button>

                    <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                        <div>
                          <div className="text-xs font-extrabold uppercase tracking-wider text-accent-600">
                            Attended Test Sheet · {selectedMockSheet.createdAt || '—'}
                          </div>
                          <h2 className="mt-1 font-display text-xl font-extrabold text-brand-900">
                            {selectedMockSheet.title}
                          </h2>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {selectedMockSheet.studentName || 'Student'} (
                            {selectedMockSheet.studentEmail || '—'})
                          </p>
                        </div>
                        <span className="rounded-full bg-brand-50 px-3.5 py-1.5 font-display text-sm font-extrabold text-brand-900">
                          Score: {selectedMockSheet.meta}
                        </span>
                      </div>

                      <div className="mt-4 divide-y divide-slate-100">
                        {!mockSet ? (
                          <p className="py-4 text-xs text-slate-500">
                            Question set details not found for {selectedMockSheet.title}.
                          </p>
                        ) : (
                          mockSet.questions.map((q, qi) => {
                            const chosen = ans[qi];
                            const ok = chosen === q.answer;
                            return (
                              <div
                                key={q.q}
                                className="flex items-start justify-between gap-3 py-3 text-xs"
                              >
                                <div>
                                  <div className="font-bold text-slate-900">
                                    {qi + 1}. {q.q}
                                  </div>
                                  <div className="mt-0.5 text-slate-500">
                                    {ok
                                      ? `✓ Student answered: ${q.options[q.answer]}`
                                      : `✗ Student answered: ${chosen != null ? q.options[chosen] : 'Not answered'
                                      } · Correct: ${q.options[q.answer]}`}
                                  </div>
                                </div>
                                <span
                                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${ok
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-red-50 text-red-700'
                                    }`}
                                >
                                  {ok ? 'Right' : 'Wrong'}
                                </span>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>
                );
              })() : (
                <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
                  <h2 className="font-display text-base font-extrabold text-brand-900">
                    Submitted mock tests ({mockItems.length})
                  </h2>
                  <DateSearchFilterBar
                    search={actSearch}
                    onSearchChange={setActSearch}
                    fromDate={actFromDate}
                    onFromChange={setActFromDate}
                    toDate={actToDate}
                    onToChange={setActToDate}
                    placeholder="Search student or test subject..."
                  />
                  {mockItems.length === 0 ? (
                    <p className="mt-4 text-xs text-slate-500">
                      No mock tests match your filter.
                    </p>
                  ) : (
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full min-w-[560px] text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                            <th className="py-2.5 pr-3">Student</th>
                            <th className="py-2.5 pr-3">Mock Test</th>
                            <th className="py-2.5 pr-3">Date</th>
                            <th className="py-2.5 pr-3">Score</th>
                            <th className="py-2.5 text-right">Sheet</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {mockItems.map((m) => (
                            <tr key={m.id} className="hover:bg-slate-50/70">
                              <td className="py-3 pr-3">
                                <div className="font-bold text-brand-900">
                                  {m.studentName || 'Student'}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                  {m.studentEmail || '—'}
                                </div>
                              </td>
                              <td className="py-3 pr-3 font-bold text-slate-900">
                                {m.title}
                              </td>
                              <td className="py-3 pr-3 font-mono text-slate-500">
                                {m.createdAt || '—'}
                              </td>
                              <td className="py-3 pr-3">
                                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-extrabold text-brand-900">
                                  {m.meta}
                                </span>
                              </td>
                              <td className="py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => setSelectedMockSheet(m)}
                                  title="View attended sheet"
                                  aria-label={`View answer sheet for ${m.studentName || 'student'}`}
                                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-brand-700 transition hover:bg-brand-50 cursor-pointer"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* SEPARATE PAGE: SHORTLISTED COLLEGES */}
          {activeHub === 'shortlisted' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
                  <BookmarkCheck className="h-3.5 w-3.5" />
                  <span>Admission Journey</span>
                </div>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
                  Shortlisted colleges
                </h1>
                <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                  View colleges shortlisted by students and their target courses.
                </p>
              </div>

              <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
                <h2 className="font-display text-base font-extrabold text-brand-900">
                  Shortlisted colleges ({shortlistItems.length})
                </h2>
                <DateSearchFilterBar
                  search={actSearch}
                  onSearchChange={setActSearch}
                  fromDate={actFromDate}
                  onFromChange={setActFromDate}
                  toDate={actToDate}
                  onToChange={setActToDate}
                  placeholder="Search student, college, course..."
                />
                {shortlistItems.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">
                    No shortlisted colleges match your filter.
                  </p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[600px] text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                          <th className="py-2.5 pr-3">Student</th>
                          <th className="py-2.5 pr-3">College</th>
                          <th className="py-2.5 pr-3">Course / Notes</th>
                          <th className="py-2.5 text-right">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {shortlistItems.map((a) => (
                          <tr key={a.id} className="hover:bg-slate-50/70">
                            <td className="py-3 pr-3">
                              <div className="font-bold text-brand-900">
                                {a.studentName || 'Student'}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {a.studentEmail || '—'}
                              </div>
                            </td>
                            <td className="py-3 pr-3 font-bold text-slate-900">
                              {a.title}
                            </td>
                            <td className="py-3 pr-3 text-slate-600">
                              {a.meta || '—'}
                            </td>
                            <td className="py-3 text-right font-mono text-slate-500">
                              {a.createdAt || '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PAGE 9: COLLEGE REVIEWS MODERATION */}
          {activeHub === 'reviews' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>Review Moderation</span>
                </div>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
                  College reviews
                </h1>
                <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                  Verify or remove student-submitted college reviews.
                </p>
              </div>

              <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
                <h2 className="font-display text-base font-extrabold text-brand-900">
                  College reviews moderation ({filteredReviews.length})
                </h2>
                <DateSearchFilterBar
                  search={actSearch}
                  onSearchChange={setActSearch}
                  fromDate={actFromDate}
                  onFromChange={setActFromDate}
                  toDate={actToDate}
                  onToChange={setActToDate}
                  placeholder="Search student, college, review..."
                />
                <div className="mt-4 divide-y divide-slate-100">
                  {filteredReviews.map((r) => (
                    <div
                      key={r.id}
                      className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-brand-900">
                            {r.college}
                          </span>
                          <span className="text-xs text-slate-500">
                            by {r.name} ({r.year})
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${r.status === 'Verified'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                              }`}
                          >
                            {r.status || 'Pending verification'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600">{r.text}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        {r.status !== 'Verified' && (
                          <button
                            type="button"
                            onClick={() => handleVerifyReview(r)}
                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-700 cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Verify</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditReview(r)}
                          title="Edit review"
                          aria-label={`Edit review for ${r.college}`}
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-brand-700 transition hover:bg-brand-50 cursor-pointer"
                        >
                          <SquarePen className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(r)}
                          title="Remove review"
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Edit College Review Modal */}
      {editingReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-review-modal-title"
          onClick={() => setEditingReview(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-3xl border border-brand-100 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setEditingReview(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h2
              id="edit-review-modal-title"
              className="font-display text-xl font-extrabold text-brand-900"
            >
              Edit college review
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Submitted by {editingReview.name}
            </p>

            <form onSubmit={handleSaveReviewEdit} className="mt-4 space-y-3.5">
              <label className="block text-xs font-semibold text-slate-700">
                College
                <input
                  type="text"
                  value={reviewDraft.college || ''}
                  onChange={(e) =>
                    setReviewDraft((p) => ({ ...p, college: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-brand-500"
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Year
                  <input
                    type="text"
                    value={reviewDraft.year || ''}
                    onChange={(e) =>
                      setReviewDraft((p) => ({ ...p, year: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-brand-500"
                  />
                </label>

                <label className="block text-xs font-semibold text-slate-700">
                  Status
                  <select
                    value={reviewDraft.status || 'Pending verification'}
                    onChange={(e) =>
                      setReviewDraft((p) => ({ ...p, status: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-brand-500"
                  >
                    <option value="Pending verification">Pending verification</option>
                    <option value="Verified">Verified</option>
                  </select>
                </label>
              </div>

              <label className="block text-xs font-semibold text-slate-700">
                Review text
                <textarea
                  rows={3}
                  value={reviewDraft.text || ''}
                  onChange={(e) =>
                    setReviewDraft((p) => ({ ...p, text: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-brand-500"
                />
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingReview(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-accent-500 px-4 py-2 text-xs font-bold text-white hover:bg-accent-600 cursor-pointer"
                >
                  Save &amp; apply
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Verify / Remove Review Confirmation Modal */}
      {confirmReviewAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-review-title"
          onClick={() => setConfirmReviewAction(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl border border-brand-100 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setConfirmReviewAction(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h2
              id="confirm-review-title"
              className="font-display text-lg font-extrabold text-brand-900"
            >
              {confirmReviewAction.type === 'verify'
                ? 'Confirm review verification'
                : 'Confirm review removal'}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Do you want to{' '}
              <span className="font-bold">
                {confirmReviewAction.type === 'verify' ? 'verify' : 'remove'}
              </span>{' '}
              the review for{' '}
              <span className="font-bold text-brand-900">
                {confirmReviewAction.review.college}
              </span>{' '}
              by {confirmReviewAction.review.name}?
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReviewAction(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmReviewModalAction}
                className={`rounded-xl px-4 py-2 text-xs font-bold text-white cursor-pointer ${confirmReviewAction.type === 'verify'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-red-600 hover:bg-red-700'
                  }`}
              >
                {confirmReviewAction.type === 'verify'
                  ? 'Yes, Verify'
                  : 'Yes, Remove'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approve Session Booking Confirmation Modal */}
      {confirmBookingAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-booking-title"
          onClick={() => setConfirmBookingAction(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl border border-brand-100 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setConfirmBookingAction(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h2
              id="confirm-booking-title"
              className="font-display text-lg font-extrabold text-brand-900"
            >
              Confirm session approval
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Approve{' '}
              <span className="font-bold text-brand-900">
                {confirmBookingAction.booking.sessionType}
              </span>{' '}
              for{' '}
              <span className="font-bold text-brand-900">
                {confirmBookingAction.booking.studentName}
              </span>{' '}
              ({confirmBookingAction.booking.date} ·{' '}
              {confirmBookingAction.booking.timeSlot}) and move it to{' '}
              <span className="font-bold text-emerald-700">Scheduled</span>?
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmBookingAction(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmBookingModalAction}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
              >
                Yes, Approve &amp; Schedule
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pro Course Details Modal */}
      {modalCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-course-modal-title"
          onClick={() => setModalCourse(null)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-brand-100 bg-white p-7 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalCourse(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-start gap-3 pr-8">
              {modalCourse.icon && (
                <span className="text-3xl leading-none">{modalCourse.icon}</span>
              )}
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
                  {modalCourse.kindLabel || 'Pro Skill Course'}
                </div>
                <h2
                  id="admin-course-modal-title"
                  className="mt-0.5 font-display text-xl font-extrabold text-brand-900"
                >
                  {modalCourse.title}
                </h2>
                {(modalCourse.details || modalCourse.meta) && (
                  <p className="mt-1 text-xs text-slate-600">
                    {modalCourse.details || modalCourse.meta}
                  </p>
                )}
              </div>
            </div>

            {(modalCourse.price != null ||
              modalCourse.fee != null ||
              modalCourse.salary) && (
                <div className="mt-4 flex items-baseline gap-2 border-y border-slate-100 py-3">
                  {modalCourse.salary ? (
                    <span className="font-display text-lg font-extrabold text-brand-900">
                      {modalCourse.salary}
                    </span>
                  ) : (
                    <>
                      <span className="font-display text-xl font-extrabold text-brand-900">
                        ₹
                        {(modalCourse.price ?? modalCourse.fee).toLocaleString(
                          'en-IN',
                        )}
                      </span>
                      {modalCourse.mrp && (
                        <span className="text-xs text-slate-400 line-through">
                          ₹{modalCourse.mrp.toLocaleString('en-IN')}
                        </span>
                      )}
                    </>
                  )}
                </div>
              )}

            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs">
              <div className="font-bold text-brand-900">
                Student: {modalCourse.studentName || 'Student'}
              </div>
              <div className="mt-0.5 text-slate-600">
                {modalCourse.studentEmail || '—'} · Submitted{' '}
                {modalCourse.createdAt || '—'} ·{' '}
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${modalCourse.status === 'Approved'
                    ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200'
                    : modalCourse.status === 'Rejected'
                      ? 'bg-red-100 text-red-800 ring-1 ring-red-200'
                      : 'bg-amber-100 text-amber-800 ring-1 ring-amber-200'
                    }`}
                >
                  {modalCourse.status}
                </span>
              </div>
            </div>

            {modalCourse.kind === 'jobs' && (
              <div className="mt-4 rounded-xl border border-brand-100 bg-brand-50/40 p-3 text-xs">
                <div className="font-extrabold uppercase tracking-wider text-brand-800">
                  Submitted Documents
                </div>
                {modalCourse.appDetails ? (
                  <div className="mt-2 space-y-2 text-slate-700">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold">Resume:</span>{' '}
                        {modalCourse.appDetails.resumeName ||
                          modalCourse.appDetails.resumeNote ||
                          'Not provided'}
                        {modalCourse.appDetails.resumeName &&
                          modalCourse.appDetails.resumeNote &&
                          ` (${modalCourse.appDetails.resumeNote})`}
                      </div>
                      {(modalCourse.appDetails.resumeDataUrl ||
                        modalCourse.appDetails.resumeName) && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              title="View resume"
                              aria-label="View resume"
                              onClick={() => {
                                if (modalCourse.appDetails.resumeDataUrl) {
                                  openDocumentPreview(modalCourse.appDetails.resumeDataUrl);
                                } else {
                                  showToast(
                                    'Preview unavailable for this earlier upload — re-apply from Student Jobs to attach the file.',
                                    'info',
                                  );
                                }
                              }}
                              className="inline-flex items-center justify-center rounded-lg bg-brand-100 p-1.5 text-brand-800 transition hover:bg-brand-200 cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            {modalCourse.appDetails.resumeDataUrl ? (
                              <a
                                href={modalCourse.appDetails.resumeDataUrl}
                                download={modalCourse.appDetails.resumeName || 'resume'}
                                title="Download resume"
                                aria-label="Download resume"
                                className="inline-flex items-center justify-center rounded-lg bg-emerald-600 p-1.5 text-white transition hover:bg-emerald-700"
                              >
                                <Download className="h-3.5 w-3.5" />
                              </a>
                            ) : (
                              <button
                                type="button"
                                title="Download resume"
                                aria-label="Download resume"
                                onClick={() =>
                                  showToast(
                                    'Download unavailable for this earlier upload — re-apply from Student Jobs to attach the file.',
                                    'info',
                                  )
                                }
                                className="inline-flex items-center justify-center rounded-lg bg-amber-100 p-1.5 text-amber-700 transition hover:bg-amber-200 cursor-pointer"
                              >
                                <Download className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                    </div>
                    <div>
                      <span className="font-bold">Cover letter:</span>{' '}
                      {modalCourse.appDetails.coverLetter || 'Not provided'}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold">Certificates:</span>{' '}
                        {[
                          modalCourse.appDetails.certificateName,
                          modalCourse.appDetails.certificateNote,
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'Not provided'}
                      </div>
                      {(modalCourse.appDetails.certificateDataUrl ||
                        modalCourse.appDetails.certificateName) && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              title="View certificate"
                              aria-label="View certificate"
                              onClick={() => {
                                if (modalCourse.appDetails.certificateDataUrl) {
                                  openDocumentPreview(
                                    modalCourse.appDetails.certificateDataUrl,
                                  );
                                } else {
                                  showToast(
                                    'Preview unavailable for this earlier upload — re-apply from Student Jobs to attach the file.',
                                    'info',
                                  );
                                }
                              }}
                              className="inline-flex items-center justify-center rounded-lg bg-brand-100 p-1.5 text-brand-800 transition hover:bg-brand-200 cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            {modalCourse.appDetails.certificateDataUrl ? (
                              <a
                                href={modalCourse.appDetails.certificateDataUrl}
                                download={
                                  modalCourse.appDetails.certificateName || 'certificate'
                                }
                                title="Download certificate"
                                aria-label="Download certificate"
                                className="inline-flex items-center justify-center rounded-lg bg-emerald-600 p-1.5 text-white transition hover:bg-emerald-700"
                              >
                                <Download className="h-3.5 w-3.5" />
                              </a>
                            ) : (
                              <button
                                type="button"
                                title="Download certificate"
                                aria-label="Download certificate"
                                onClick={() =>
                                  showToast(
                                    'Download unavailable for this earlier upload — re-apply from Student Jobs to attach the file.',
                                    'info',
                                  )
                                }
                                className="inline-flex items-center justify-center rounded-lg bg-amber-100 p-1.5 text-amber-700 transition hover:bg-amber-200 cursor-pointer"
                              >
                                <Download className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                    </div>
                  </div>
                ) : (
                  <p className="mt-1.5 text-slate-500">
                    No resume, cover letter, or certificate attached yet.
                  </p>
                )}
              </div>
            )}

            <div className="mt-4 space-y-3 text-xs">
              {modalCourse.eligibility && (
                <div>
                  <div className="font-extrabold uppercase tracking-wider text-brand-800">
                    Eligibility
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-700">
                    {modalCourse.eligibility}
                  </p>
                </div>
              )}

              {Array.isArray(modalCourse.skills) && modalCourse.skills.length > 0 && (
                <div>
                  <div className="font-extrabold uppercase tracking-wider text-brand-800">
                    Skills Covered
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {modalCourse.skills.map((sk) => (
                      <span
                        key={sk}
                        className="rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-800"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(modalCourse.requirements) &&
                modalCourse.requirements.length > 0 && (
                  <div>
                    <div className="font-extrabold uppercase tracking-wider text-brand-800">
                      Requirements
                    </div>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
                      {modalCourse.requirements.map((req) => (
                        <li key={req}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}

              {modalCourse.certificate && (
                <div>
                  <div className="font-extrabold uppercase tracking-wider text-brand-800">
                    Certificate
                  </div>
                  <p className="mt-1 text-slate-700">{modalCourse.certificate}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Counsellor Sessions Modal */}
      {selectedCounsellor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="counsellor-sessions-title"
          onClick={() => setSelectedCounsellor(null)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-brand-100 bg-white p-7 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedCounsellor(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-xs font-extrabold uppercase tracking-wider text-accent-600">
              {selectedCounsellor.role} · {selectedCounsellor.area}
            </div>
            <h2
              id="counsellor-sessions-title"
              className="mt-1 font-display text-xl font-extrabold text-brand-900"
            >
              {selectedCounsellor.name} — Sessions ({selectedCounsellorBookings.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {selectedCounsellor.specialisation}
            </p>

            <div className="mt-4 max-h-80 overflow-auto">
              {selectedCounsellorBookings.length === 0 ? (
                <p className="py-4 text-xs text-slate-500">
                  No student counselling sessions booked yet.
                </p>
              ) : (
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                      <th className="py-2 pr-3">#</th>
                      <th className="py-2 pr-3">Student</th>
                      <th className="py-2 pr-3">Phone</th>
                      <th className="py-2 pr-3">Session Type</th>
                      <th className="py-2 pr-3">Mode</th>
                      <th className="py-2 pr-3">Date &amp; Time</th>
                      <th className="py-2 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedCounsellorBookings.map((b, idx) => (
                      <tr key={b.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 pr-3 font-mono text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 pr-3 font-bold text-brand-900">
                          {b.studentName}
                        </td>
                        <td className="py-2.5 pr-3 text-slate-600">{b.phone}</td>
                        <td className="py-2.5 pr-3 font-semibold text-slate-900">
                          {b.sessionType}
                        </td>
                        <td className="py-2.5 pr-3 text-slate-600">{b.mode}</td>
                        <td className="py-2.5 pr-3 font-mono text-slate-500">
                          {b.date} · {b.timeSlot}
                        </td>
                        <td className="py-2.5 text-right">
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                            {b.status || 'Scheduled'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedCounsellor(null)}
                className="rounded-xl bg-brand-900 px-4 py-2 text-xs font-bold text-white hover:bg-brand-800 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Approve / Reject Confirmation Modal */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-action-title"
          onClick={() => setConfirmAction(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl border border-brand-100 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setConfirmAction(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h2
              id="confirm-action-title"
              className="font-display text-lg font-extrabold text-brand-900"
            >
              {confirmAction.status === 'Approved'
                ? 'Confirm approval'
                : 'Confirm rejection'}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Do you want to{' '}
              <span className="font-bold">
                {confirmAction.status === 'Approved' ? 'approve' : 'reject'}
              </span>{' '}
              <span className="font-bold text-brand-900">
                {confirmAction.label}
              </span>
              ?
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmApprovalAction}
                className={`rounded-xl px-4 py-2 text-xs font-bold text-white cursor-pointer ${confirmAction.status === 'Approved'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-red-600 hover:bg-red-700'
                  }`}
              >
                {confirmAction.status === 'Approved'
                  ? 'Yes, Approve'
                  : 'Yes, Reject'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Student Modal (Admin & Counsellor/Team) */}
      {addingStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-student-modal-title"
          onClick={() => setAddingStudent(false)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-brand-100 bg-white p-7 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setAddingStudent(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h2
              id="create-student-modal-title"
              className="font-display text-xl font-extrabold text-brand-900"
            >
              Create student account
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Admin or Counsellor can register a student directly and assign them under Admin or a Mentor.
            </p>

            <form onSubmit={handleCreateStudent} className="mt-5 space-y-4 text-xs">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block font-semibold text-slate-700">
                  Full name *
                  <input
                    type="text"
                    required
                    value={newStudent.name}
                    onChange={(e) =>
                      setNewStudent((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="e.g. Kavya S"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                  />
                </label>

                <label className="block font-semibold text-slate-700">
                  Email *
                  <input
                    type="email"
                    required
                    value={newStudent.email}
                    onChange={(e) =>
                      setNewStudent((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="student@email.com"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block font-semibold text-slate-700">
                  Mobile Number *
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    maxLength={14}
                    value={newStudent.mobileNumber}
                    onChange={(e) =>
                      setNewStudent((p) => ({ ...p, mobileNumber: e.target.value }))
                    }
                    placeholder="10-digit Indian mobile number"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                  />
                </label>

                <SearchableSelect
                  label="Mobile Number Type *"
                  value={newStudent.mobileNumberType}
                  options={MOBILE_NUMBER_TYPES}
                  onChange={(val) =>
                    setNewStudent((p) => ({
                      ...p,
                      mobileNumberType: val || 'STUDENT',
                    }))
                  }
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block font-semibold text-slate-700">
                  Password (min 6 chars) *
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newStudent.password}
                    onChange={(e) =>
                      setNewStudent((p) => ({ ...p, password: e.target.value }))
                    }
                    placeholder="••••••"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                  />
                </label>

                <SearchableSelect
                  label="Completed education level *"
                  value={newStudent.educationLevel}
                  options={EDUCATION_LEVELS}
                  onChange={(val) =>
                    setNewStudent((p) => ({
                      ...p,
                      educationLevel: val,
                      group: '',
                      course: '',
                    }))
                  }
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <SearchableSelect
                  label={
                    STAGE_FIELD_LABELS[newStudent.educationLevel]?.groupLabel ||
                    'Group / branch'
                  }
                  value={newStudent.group}
                  placeholder="Select group / stream"
                  options={(STAGE_GROUP_OPTIONS[newStudent.educationLevel] || []).map(
                    ([k, label]) => ({ value: k, label }),
                  )}
                  onChange={(val) =>
                    setNewStudent((p) => ({ ...p, group: val }))
                  }
                />

                <SearchableSelect
                  label={
                    STAGE_FIELD_LABELS[newStudent.educationLevel]?.courseLabel ||
                    'Interested course / college'
                  }
                  value={newStudent.course}
                  placeholder="Select interested option"
                  options={STAGE_COURSE_OPTIONS[newStudent.educationLevel] || []}
                  onChange={(val) =>
                    setNewStudent((p) => ({ ...p, course: val }))
                  }
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <SearchableSelect
                  label="Under Admin / Mentor"
                  value={newStudent.referredBy}
                  options={[
                    { value: 'Admin (Direct)', label: 'Admin (Direct)' },
                    ...(!isAdmin && user?.name
                      ? [
                          {
                            value: `${user.name} (Counsellor)`,
                            label: `${user.name} (Counsellor)`,
                          },
                        ]
                      : []),
                    ...agents.map((ag) => ({
                      value: `${ag.name} / ${ag.id}`,
                      label: `${ag.name} (${ag.id})`,
                    })),
                  ]}
                  onChange={(val) =>
                    setNewStudent((p) => ({ ...p, referredBy: val }))
                  }
                />
                <div />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <SearchableSelect
                  label="Community"
                  value={newStudent.community}
                  placeholder="Select"
                  options={['OC', 'BC', 'BCM', 'MBC', 'SC', 'SCA', 'ST']}
                  onChange={(val) =>
                    setNewStudent((p) => ({ ...p, community: val }))
                  }
                />

                <SearchableSelect
                  label="Gender"
                  value={newStudent.gender}
                  placeholder="Select"
                  options={['Male', 'Female', 'Others']}
                  onChange={(val) =>
                    setNewStudent((p) => ({ ...p, gender: val }))
                  }
                />

                <label className="block font-semibold text-slate-700">
                  Date of birth
                  <input
                    type="date"
                    value={newStudent.dob}
                    onChange={(e) =>
                      setNewStudent((p) => ({ ...p, dob: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-brand-500"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddingStudent(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-accent-500 px-4 py-2 text-xs font-bold text-white hover:bg-accent-600 cursor-pointer"
                >
                  Create student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Counsellor Modal (Admin only) */}
      {addingCounsellor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-counsellor-modal-title"
          onClick={() => setAddingCounsellor(false)}
        >
          <div
            className="relative min-h-[70vh] max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-brand-100 bg-white p-7 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setAddingCounsellor(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h2
              id="add-counsellor-modal-title"
              className="font-display text-xl font-extrabold text-brand-900"
            >
              Add counsellor
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Only Admin can add counsellors. They can log in under the Team role.
            </p>

            <form onSubmit={handleAddCounsellor} className="mt-5 space-y-4 text-xs">
              <label className="block font-semibold text-slate-700">
                Counsellor name *
                <input
                  type="text"
                  required
                  value={newCounsellor.name}
                  onChange={(e) =>
                    setNewCounsellor((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. Meena R"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block font-semibold text-slate-700">
                  Email *
                  <input
                    type="email"
                    required
                    value={newCounsellor.email}
                    onChange={(e) =>
                      setNewCounsellor((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="meena@vetri360.in"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                  />
                </label>

                <label className="block font-semibold text-slate-700">
                  Password (min 6 chars) *
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newCounsellor.password}
                    onChange={(e) =>
                      setNewCounsellor((p) => ({ ...p, password: e.target.value }))
                    }
                    placeholder="••••••"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block font-semibold text-slate-700">
                  Role
                  <input
                    type="text"
                    value={newCounsellor.role}
                    onChange={(e) =>
                      setNewCounsellor((p) => ({ ...p, role: e.target.value }))
                    }
                    placeholder="Academic Counsellor"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                  />
                </label>

                <label className="block font-semibold text-slate-700">
                  Area *
                  <input
                    type="text"
                    required
                    value={newCounsellor.area}
                    onChange={(e) =>
                      setNewCounsellor((p) => ({ ...p, area: e.target.value }))
                    }
                    placeholder="e.g. Madurai"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-brand-500"
                  />
                </label>
              </div>

              <label className="block font-semibold text-slate-700">
                Specialisation
                <input
                  type="text"
                  value={newCounsellor.specialisation}
                  onChange={(e) =>
                    setNewCounsellor((p) => ({
                      ...p,
                      specialisation: e.target.value,
                    }))
                  }
                  placeholder="e.g. Engineering (TNEA) & Scholarships"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-brand-500"
                />
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddingCounsellor(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-accent-500 px-4 py-2 text-xs font-bold text-white hover:bg-accent-600 cursor-pointer"
                >
                  Add counsellor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Mentor Modal */}
      {viewingMentor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-mentor-modal-title"
          onClick={() => setViewingMentor(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl border border-brand-100 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setViewingMentor(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
              Mentor Details · {viewingMentor.mentor.id}
            </div>
            <h2
              id="view-mentor-modal-title"
              className="mt-1 font-display text-xl font-extrabold text-brand-900"
            >
              {viewingMentor.mentor.name}
            </h2>

            <dl className="mt-4 space-y-1.5 text-sm">
              {[
                ['Email', viewingMentor.mentor.email || '—'],
                ['Area', viewingMentor.mentor.area],
                ['Reports To', viewingMentor.mentor.reportsTo],
                ['Admissions', viewingMentor.mentor.admissions],
                ['Referred Students', viewingMentor.referredStudents.length],
                ['Commission %', `${viewingMentor.mentor.commissionPct}%`],
                ['Status', viewingMentor.mentor.status],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between py-2">
                  <dt className="font-semibold text-slate-500">{k}</dt>
                  <dd className="font-bold text-brand-900">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}

      {/* Edit Mentor Modal */}
      {editingMentor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-mentor-modal-title"
          onClick={() => setEditingMentor(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl border border-brand-100 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setEditingMentor(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h2
              id="edit-mentor-modal-title"
              className="font-display text-xl font-extrabold text-brand-900"
            >
              Edit mentor ({editingMentor.id})
            </h2>

            <form onSubmit={handleSaveMentorEdit} className="mt-5 space-y-4 text-xs">
              <label className="block font-semibold text-slate-700">
                Mentor name *
                <input
                  type="text"
                  required
                  value={mentorDraft.name || ''}
                  onChange={(e) =>
                    setMentorDraft((p) => ({ ...p, name: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block font-semibold text-slate-700">
                  Area *
                  <input
                    type="text"
                    required
                    value={mentorDraft.area || ''}
                    onChange={(e) =>
                      setMentorDraft((p) => ({ ...p, area: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                  />
                </label>

                <label className="block font-semibold text-slate-700">
                  Reports to
                  <input
                    type="text"
                    value={mentorDraft.reportsTo || ''}
                    onChange={(e) =>
                      setMentorDraft((p) => ({ ...p, reportsTo: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block font-semibold text-slate-700">
                  Commission %
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={mentorDraft.commissionPct || ''}
                    onChange={(e) =>
                      setMentorDraft((p) => ({ ...p, commissionPct: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                  />
                </label>

                <label className="block font-semibold text-slate-700">
                  Status
                  <select
                    value={mentorDraft.status || 'Active'}
                    onChange={(e) =>
                      setMentorDraft((p) => ({ ...p, status: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-brand-500"
                  >
                    {['Active', 'Pending', 'Paused'].map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingMentor(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-accent-500 px-4 py-2 text-xs font-bold text-white hover:bg-accent-600 cursor-pointer"
                >
                  Save changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Mentor Modal */}
      {deletingMentor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-mentor-modal-title"
          onClick={() => setDeletingMentor(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl border border-brand-100 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setDeletingMentor(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h2
              id="delete-mentor-modal-title"
              className="font-display text-lg font-extrabold text-brand-900"
            >
              Delete mentor
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Are you sure you want to remove{' '}
              <span className="font-bold text-brand-900">
                {deletingMentor.name} ({deletingMentor.id})
              </span>
              ?
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingMentor(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteMentor}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 cursor-pointer"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
