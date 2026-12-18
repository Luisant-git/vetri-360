import { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CalendarClock,
  Code2,
  Eye,
  FileText,
  FolderKanban,
  GraduationCap,
  IndianRupee,
  Plus,
  SquarePen,
  Trash2,
  X,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { loadCatalog, saveCatalog } from '../../utils/adminCatalog';

export const MASTER_TABS = [
  { id: 'courses', label: 'Pro courses', icon: Code2 },
  { id: 'events', label: 'Events & workshops', icon: Calendar },
  { id: 'jobs', label: 'Jobs & internships', icon: Briefcase },
  { id: 'hostels', label: 'Hostels & PG', icon: Building2 },
  { id: 'mocks', label: 'Mock tests', icon: Award },
  { id: 'foryou_courses', label: 'For You courses', icon: GraduationCap },
  { id: 'exams', label: 'Entrance exams', icon: BookOpen },
  { id: 'scholarships', label: 'Scholarships', icon: FileText },
  { id: 'counselling_dates', label: 'Counselling dates', icon: CalendarClock },
  { id: 'college_fees', label: 'College fees', icon: IndianRupee },
];

const JOB_TYPE_OPTIONS = [
  'Private',
  'Govt (TNPSC)',
  'Internship',
  'Apprenticeship',
  'Paid student job',
];

function AutoTextarea({ value, onChange, placeholder, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={2}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={`w-full resize-none overflow-hidden rounded-xl border border-slate-200 px-3 py-2 text-xs leading-relaxed outline-none focus:border-brand-500 ${className}`}
    />
  );
}

function renderTextWithLinks(text) {
  const str = String(text);
  const urlRegex = /(https?:\/\/[^\s)]+|[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:gov\.in|ac\.in|co\.in|org|net|in|com|edu)(?:\/[^\s)]*)?)/gi;
  const parts = str.split(urlRegex);
  if (parts.length === 1) return str;
  return parts.map((part, idx) => {
    if (!part) return null;
    const isMatch = /^(https?:\/\/[^\s)]+|[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:gov\.in|ac\.in|co\.in|org|net|in|com|edu)(?:\/[^\s)]*)?)$/i.test(part);
    if (!isMatch) return <span key={idx}>{part}</span>;
    const href = /^https?:\/\//i.test(part) ? part : `https://${part}`;
    return (
      <a
        key={idx}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="break-all text-brand-700 underline decoration-brand-300 underline-offset-2 transition hover:text-accent-600"
      >
        {part}
      </a>
    );
  });
}

function splitCsv(str) {
  return (str || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function createEmptyDraft(tab) {
  if (tab === 'courses') {
    return {
      icon: '💻',
      title: '',
      details: '',
      price: '2999',
      mrp: '4999',
      eligibility: '',
      skillsText: '',
      requirementsText: '',
      certificate: 'Verifiable Vetri360 Certificate',
    };
  }
  if (tab === 'events') {
    return {
      icon: '🎯',
      title: '',
      details: '',
      fee: '299',
      eligibility: '',
      skillsText: '',
      requirementsText: '',
      certificate: 'Participation Certificate',
    };
  }
  if (tab === 'jobs') {
    return {
      title: '',
      type: 'Private',
      meta: '',
      salary: '',
      eligibility: '',
      skillsText: '',
      requirementsText: '',
    };
  }
  if (tab === 'hostels') {
    return {
      name: '',
      type: 'Boys',
      loc: '',
      near: '',
      rent: '4500',
      food: 'Food + Wi-Fi',
    };
  }
  if (tab === 'mocks') {
    return {
      title: '',
      groupsText: 'cs, bm',
      questions: [{ q: '', options: ['', '', '', ''], answer: 0 }],
    };
  }
  if (tab === 'foryou_courses') {
    return {
      name: '',
      stream: 'Technology',
      admission: 'Merit / Entrance',
      minPct: '45',
      groupsText: 'bm, cs',
    };
  }
  if (tab === 'exams') {
    return {
      name: '',
      category: 'Engineering',
      courses: '',
      schedule: '',
      eligibility: '',
      benefits: '',
      portalUrl: '',
      groupsText: 'bm, cs',
    };
  }
  if (tab === 'scholarships') {
    return {
      name: '',
      amount: '',
      criteria: '',
      communityLabel: 'All communities',
      gender: '',
      portalUrl: '',
    };
  }
  if (tab === 'counselling_dates') {
    return {
      event: '',
      agency: '',
      window: '',
    };
  }
  return {
    name: '',
    region: 'tn',
    district: 'Chennai',
    notes: '',
    sections: [
      {
        title: 'SCHOOL OF ENGINEERING',
        columnsText: 'PROGRAMME, Sem 1, Sem 2',
        tableRows: [['', '', '']],
      },
    ],
  };
}

function itemToDraft(tab, item) {
  if (tab === 'courses') {
    return {
      icon: item.icon || '💻',
      title: item.title || '',
      details: item.details || '',
      price: String(item.price ?? 0),
      mrp: String(item.mrp ?? ''),
      eligibility: item.eligibility || '',
      skillsText: (item.skills || []).join(', '),
      requirementsText: (item.requirements || []).join(', '),
      certificate: item.certificate || '',
    };
  }
  if (tab === 'events') {
    return {
      icon: item.icon || '🎯',
      title: item.title || '',
      details: item.details || '',
      fee: String(item.fee ?? 0),
      eligibility: item.eligibility || '',
      skillsText: (item.skills || []).join(', '),
      requirementsText: (item.requirements || []).join(', '),
      certificate: item.certificate || '',
    };
  }
  if (tab === 'jobs') {
    return {
      title: item.title || '',
      type: item.type || 'Private',
      meta: item.meta || '',
      salary: item.salary || '',
      eligibility: item.eligibility || '',
      skillsText: (item.skills || []).join(', '),
      requirementsText: (item.requirements || []).join(', '),
    };
  }
  if (tab === 'hostels') {
    return {
      name: item.name || '',
      type: item.type || 'Boys',
      loc: item.loc || '',
      near: item.near || '',
      rent: String(item.rent ?? 0),
      food: item.food || '',
    };
  }
  if (tab === 'mocks') {
    return {
      title: item.title || '',
      groupsText: (item.groups || []).join(', '),
      questions:
        Array.isArray(item.questions) && item.questions.length > 0
          ? item.questions.map((qn) => ({
              q: qn.q || '',
              options: [...(qn.options || ['', '', '', ''])].slice(0, 4),
              answer: Number(qn.answer ?? 0),
            }))
          : [{ q: '', options: ['', '', '', ''], answer: 0 }],
    };
  }
  if (tab === 'foryou_courses') {
    return {
      name: item.name || '',
      stream: item.stream || 'Technology',
      admission: item.admission || '',
      minPct: String(item.minPct ?? 45),
      groupsText: (item.groups || []).join(', '),
    };
  }
  if (tab === 'exams') {
    return {
      name: item.name || '',
      category: item.category || '',
      courses: item.courses || '',
      schedule: item.schedule || '',
      eligibility: item.eligibility || '',
      benefits: item.benefits || '',
      portalUrl: item.portalUrl || '',
      groupsText: (item.groups || []).join(', '),
    };
  }
  if (tab === 'scholarships') {
    return {
      name: item.name || '',
      amount: item.amount || '',
      criteria: item.criteria || '',
      communityLabel: item.communityLabel || '',
      gender: item.gender || '',
      portalUrl: item.portalUrl || '',
    };
  }
  if (tab === 'counselling_dates') {
    return {
      event: item.event || '',
      agency: item.agency || '',
      window: item.window || '',
    };
  }
  if (Array.isArray(item.sections) && item.sections.length > 0) {
    return {
      name: item.name || '',
      region: item.region || 'tn',
      district: item.district || '',
      notes: item.notes || '',
      sections: item.sections.map((sec) => {
        const cols =
          Array.isArray(sec.columns) && sec.columns.length > 0
            ? sec.columns
            : ['PROGRAMME', 'Sem 1', 'Sem 2'];
        const rows =
          Array.isArray(sec.tableRows) && sec.tableRows.length > 0
            ? sec.tableRows.map((r) => cols.map((_, ci) => String(r[ci] ?? '')))
            : [cols.map(() => '')];
        return {
          title: sec.title || 'ENGINEERING',
          columnsText: cols.join(', '),
          tableRows: rows,
        };
      }),
    };
  }
  const cols =
    Array.isArray(item.columns) && item.columns.length > 0
      ? item.columns
      : ['PROGRAMME', 'Sem 1', 'Sem 2'];
  const existingRows =
    Array.isArray(item.tableRows) && item.tableRows.length > 0
      ? item.tableRows.map((r) => cols.map((_, ci) => String(r[ci] ?? '')))
      : Array.isArray(item.rows) && item.rows.length > 0
        ? item.rows.map((r) => [r.programme || '', r.fee || '', ''].slice(0, cols.length))
        : [cols.map(() => '')];
  return {
    name: item.name || '',
    region: item.region || 'tn',
    district: item.district || '',
    notes: item.notes || '',
    sections: [
      {
        title: item.category || 'ENGINEERING',
        columnsText: cols.join(', '),
        tableRows: existingRows,
      },
    ],
  };
}

export default function AdminMasterCatalogView({ activeTab, onTabChange }) {
  const { showToast } = useToast();
  const [catalogs, setCatalogs] = useState(() => ({
    courses: loadCatalog('courses'),
    events: loadCatalog('events'),
    jobs: loadCatalog('jobs'),
    hostels: loadCatalog('hostels'),
    mocks: loadCatalog('mocks'),
    foryou_courses: loadCatalog('foryou_courses'),
    exams: loadCatalog('exams'),
    scholarships: loadCatalog('scholarships'),
    counselling_dates: loadCatalog('counselling_dates'),
    college_fees: loadCatalog('college_fees'),
  }));
  const [modalOpen, setModalOpen] = useState(false);
  const [editIdx, setEditIdx] = useState(null);
  const [draft, setDraft] = useState(() => createEmptyDraft(activeTab));
  const [viewItem, setViewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const items = catalogs[activeTab] || [];

  const openCreate = () => {
    setEditIdx(null);
    setDraft(createEmptyDraft(activeTab));
    setModalOpen(true);
  };

  const openEdit = (idx) => {
    setEditIdx(idx);
    setDraft(itemToDraft(activeTab, items[idx]));
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    let nextItem;
    if (activeTab === 'courses') {
      if (!draft.title.trim()) {
        showToast('Course title is required.', 'error');
        return;
      }
      nextItem = {
        icon: draft.icon.trim() || '💻',
        title: draft.title.trim(),
        details: draft.details.trim(),
        price: Number(draft.price || 0),
        mrp: draft.mrp ? Number(draft.mrp) : undefined,
        eligibility: draft.eligibility.trim(),
        skills: splitCsv(draft.skillsText),
        requirements: splitCsv(draft.requirementsText),
        certificate: draft.certificate.trim(),
      };
    } else if (activeTab === 'events') {
      if (!draft.title.trim()) {
        showToast('Event title is required.', 'error');
        return;
      }
      nextItem = {
        icon: draft.icon.trim() || '🎯',
        title: draft.title.trim(),
        details: draft.details.trim(),
        fee: Number(draft.fee || 0),
        eligibility: draft.eligibility.trim(),
        skills: splitCsv(draft.skillsText),
        requirements: splitCsv(draft.requirementsText),
        certificate: draft.certificate.trim(),
      };
    } else if (activeTab === 'jobs') {
      if (!draft.title.trim()) {
        showToast('Job title is required.', 'error');
        return;
      }
      nextItem = {
        title: draft.title.trim(),
        type: draft.type,
        meta: draft.meta.trim(),
        salary: draft.salary.trim(),
        eligibility: draft.eligibility.trim(),
        skills: splitCsv(draft.skillsText),
        requirements: splitCsv(draft.requirementsText),
      };
    } else if (activeTab === 'hostels') {
      if (!draft.name.trim() || !draft.loc.trim()) {
        showToast('Hostel name and location are required.', 'error');
        return;
      }
      nextItem = {
        name: draft.name.trim(),
        type: draft.type,
        loc: draft.loc.trim(),
        near: draft.near.trim(),
        rent: Number(draft.rent || 0),
        food: draft.food.trim(),
      };
    } else if (activeTab === 'mocks') {
      if (!draft.title.trim()) {
        showToast('Mock test title is required.', 'error');
        return;
      }
      const validQs = (draft.questions || []).filter(
        (qn) => qn.q.trim() && qn.options.every((o) => o.trim()),
      );
      if (validQs.length === 0) {
        showToast('Add at least 1 complete question with 4 options.', 'error');
        return;
      }
      nextItem = {
        title: draft.title.trim(),
        groups: splitCsv(draft.groupsText),
        questions: validQs.map((qn) => ({
          q: qn.q.trim(),
          options: qn.options.map((o) => o.trim()),
          answer: Number(qn.answer ?? 0),
        })),
      };
    } else if (activeTab === 'foryou_courses') {
      if (!draft.name.trim()) {
        showToast('Course name is required.', 'error');
        return;
      }
      nextItem = {
        name: draft.name.trim(),
        stream: draft.stream.trim() || 'Technology',
        admission: draft.admission.trim() || 'Merit',
        minPct: Number(draft.minPct || 40),
        groups: splitCsv(draft.groupsText),
      };
    } else if (activeTab === 'exams') {
      if (!draft.name.trim()) {
        showToast('Exam name is required.', 'error');
        return;
      }
      nextItem = {
        name: draft.name.trim(),
        category: draft.category.trim() || 'Entrance',
        courses: draft.courses.trim(),
        schedule: draft.schedule.trim(),
        eligibility: draft.eligibility.trim(),
        benefits: draft.benefits.trim(),
        portal: draft.portalUrl.replace(/^https?:\/\//, '').trim(),
        portalUrl: draft.portalUrl.trim(),
        groups: splitCsv(draft.groupsText),
      };
    } else if (activeTab === 'scholarships') {
      if (!draft.name.trim()) {
        showToast('Scholarship name is required.', 'error');
        return;
      }
      nextItem = {
        name: draft.name.trim(),
        amount: draft.amount.trim(),
        criteria: draft.criteria.trim(),
        communityLabel: draft.communityLabel.trim() || 'All communities',
        gender: draft.gender || undefined,
        portal: draft.portalUrl.replace(/^https?:\/\//, '').trim(),
        portalUrl: draft.portalUrl.trim(),
      };
    } else if (activeTab === 'counselling_dates') {
      if (!draft.event.trim() || !draft.window.trim()) {
        showToast('Counselling event name and dates are required.', 'error');
        return;
      }
      nextItem = {
        event: draft.event.trim(),
        agency: draft.agency.trim(),
        window: draft.window.trim(),
      };
    } else {
      const normalizedSections = (draft.sections || [])
        .map((sec) => {
          const cols = splitCsv(sec.columnsText);
          const safeCols = cols.length > 0 ? cols : ['PROGRAMME', 'Sem 1', 'Sem 2'];
          const validRows = (sec.tableRows || [])
            .map((r) => safeCols.map((_, ci) => String(r[ci] ?? '').trim()))
            .filter((r) => r.some(Boolean));
          return {
            title: (sec.title || '').trim() || 'DEPARTMENT FEE STRUCTURE',
            columns: safeCols,
            tableRows: validRows,
          };
        })
        .filter((sec) => sec.tableRows.length > 0);

      if (!draft.name.trim() || normalizedSections.length === 0) {
        showToast(
          'College/School name and at least 1 department row are required.',
          'error',
        );
        return;
      }
      nextItem = {
        name: draft.name.trim(),
        region: draft.region || 'tn',
        district: draft.district.trim(),
        notes: draft.notes.trim(),
        sections: normalizedSections,
      };
    }

    const updated =
      editIdx != null
        ? items.map((it, i) => (i === editIdx ? nextItem : it))
        : [nextItem, ...items];

    setCatalogs((prev) => ({ ...prev, [activeTab]: updated }));
    saveCatalog(activeTab, updated);
    setModalOpen(false);
    showToast(
      editIdx != null
        ? 'Updated item in Master catalog'
        : 'Added new item to Master catalog',
    );
  };

  const confirmDelete = () => {
    if (deleteTarget == null) return;
    const updated = items.filter((_, i) => i !== deleteTarget.idx);
    setCatalogs((prev) => ({ ...prev, [activeTab]: updated }));
    saveCatalog(activeTab, updated);
    showToast(`Removed "${deleteTarget.label}"`, 'info');
    setDeleteTarget(null);
  };

  const tabMeta = MASTER_TABS.find((t) => t.id === activeTab) || MASTER_TABS[0];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
        <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
          <FolderKanban className="h-3.5 w-3.5" />
          <span>Master Catalog</span>
        </div>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
          Master — {tabMeta.label}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Create, edit, and manage courses, events, jobs, hostels, mock tests, entrance exams, scholarships, and counselling dates shown in the Student portal.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {MASTER_TABS.map((t) => {
            const Icon = t.icon;
            const isAct = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onTabChange(t.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition cursor-pointer ${
                  isAct
                    ? 'bg-brand-900 text-white shadow-xs'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-brand-50'
                }`}
              >
                <Icon className={`h-4 w-4 ${isAct ? 'text-accent-400' : 'text-brand-600'}`} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-extrabold text-brand-900">
            {tabMeta.label} ({items.length})
          </h2>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent-500 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-accent-600 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add {tabMeta.label.replace(/s$/, '')}</span>
          </button>
        </div>

        {items.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">
            No custom entries added yet. Click &ldquo;Add&rdquo; above to create one.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-3">#</th>
                  <th className="py-2.5 pr-3">Name / Title</th>
                  <th className="py-2.5 pr-3">Details</th>
                  <th className="py-2.5 pr-3">Fee / Amount / Groups</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item, idx) => {
                  const label = item.title || item.name || item.event || `Item ${idx + 1}`;
                  const sub =
                    activeTab === 'hostels'
                      ? `${item.type} · ${item.loc} · ${item.near}`
                      : activeTab === 'mocks'
                        ? `${item.questions?.length || 0} questions`
                        : activeTab === 'foryou_courses'
                          ? `${item.stream} · ${item.admission}`
                          : activeTab === 'exams'
                            ? `${item.category} · ${item.courses}`
                            : activeTab === 'scholarships'
                              ? item.criteria || item.communityLabel
                              : activeTab === 'counselling_dates'
                                ? item.agency || '—'
                                : activeTab === 'college_fees'
                                  ? `${item.region === 'blr' ? 'Bengaluru' : 'Tamil Nadu'} · ${item.district || '—'}`
                                  : item.details || item.meta || '—';
                  const extra =
                    activeTab === 'courses'
                      ? `₹${Number(item.price || 0).toLocaleString('en-IN')}`
                      : activeTab === 'events'
                        ? `₹${Number(item.fee || 0).toLocaleString('en-IN')}`
                        : activeTab === 'jobs'
                          ? `${item.type}${item.salary ? ` · ${item.salary}` : ''}`
                          : activeTab === 'hostels'
                            ? `₹${Number(item.rent || 0).toLocaleString('en-IN')}/mo`
                            : activeTab === 'scholarships'
                              ? item.amount || '—'
                              : activeTab === 'exams'
                                ? item.schedule || '—'
                                : activeTab === 'counselling_dates'
                                  ? item.window || '—'
                                  : activeTab === 'college_fees'
                                    ? item.sections?.length
                                      ? `${item.sections.length} dept(s)`
                                      : `${(item.tableRows || item.rows || []).length} row(s)`
                                    : (item.groups || []).join(', ') || 'All groups';

                  return (
                    <tr key={`${label}-${idx}`} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-3 font-mono text-slate-400">{idx + 1}</td>
                      <td className="py-3 pr-3 font-bold text-brand-900">
                        {item.icon ? `${item.icon} ` : ''}
                        {label}
                      </td>
                      <td className="py-3 pr-3 text-slate-600">{sub}</td>
                      <td className="py-3 pr-3 font-semibold text-slate-800">{extra}</td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewItem(item)}
                            title="View details"
                            aria-label="View details"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-400 bg-emerald-50 text-emerald-600 transition hover:bg-emerald-100 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(idx)}
                            title="Edit"
                            aria-label="Edit"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-blue-400 bg-blue-50 text-blue-600 transition hover:bg-blue-100 cursor-pointer"
                          >
                            <SquarePen className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget({ idx, label })}
                            title="Delete"
                            aria-label="Delete"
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
        )}
      </div>

      {/* View Item Modal */}
      {viewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setViewItem(null)}
        >
          <div
            className="relative min-h-[65vh] max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-brand-100 bg-white p-7 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setViewItem(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
              {tabMeta.label}
            </div>
            <h3 className="mt-1 font-display text-xl font-extrabold text-brand-900">
              {viewItem.icon ? `${viewItem.icon} ` : ''}
              {viewItem.title || viewItem.name || viewItem.event}
            </h3>

            {activeTab === 'college_fees' ? (
              <div className="mt-1 space-y-5">
                <p className="text-xs font-medium text-slate-500">
                  {viewItem.region === 'blr' ? 'Bengaluru' : 'Tamil Nadu'}
                  {viewItem.district ? ` · ${viewItem.district}` : ''} · Fee structure 2026-27
                </p>
                {viewItem.notes && (
                  <p className="whitespace-pre-line text-xs leading-relaxed text-slate-600">
                    {viewItem.notes}
                  </p>
                )}
                {(Array.isArray(viewItem.sections)
                  ? viewItem.sections
                  : Array.isArray(viewItem.tableRows)
                    ? [{ title: viewItem.category || 'Fee Structure', columns: viewItem.columns, tableRows: viewItem.tableRows }]
                    : []
                ).map((sec, si) => (
                  <div key={si} className="space-y-2">
                    <h4 className="font-display text-base font-extrabold text-brand-900">
                      {sec.title || 'COURSE FEE STRUCTURE'}
                    </h4>
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600">
                          <tr className="border-b border-slate-200">
                            {(sec.columns || ['PROGRAMME', 'Sem 1', 'Sem 2']).map((col, ci) => (
                              <th
                                key={ci}
                                className={`px-3.5 py-2.5 font-bold ${ci > 0 ? 'text-right' : ''}`}
                              >
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {(sec.tableRows || []).map((r, ri) => (
                            <tr key={ri} className="hover:bg-slate-50/70">
                              {(sec.columns || ['PROGRAMME', 'Sem 1', 'Sem 2']).map((_, ci) => (
                                <td
                                  key={ci}
                                  className={`px-3.5 py-2.5 ${
                                    ci === 0
                                      ? 'font-semibold text-slate-900'
                                      : 'text-right tabular-nums text-slate-700'
                                  }`}
                                >
                                  {r[ci] || '—'}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <dl className="mt-4 space-y-1 text-sm">
                {Object.entries(viewItem)
                  .filter(([k, v]) => !['icon', 'questions', 'whoCanApply', 'rows', 'columns', 'tableRows', 'sections'].includes(k) && v != null && v !== '')
                  .map(([k, v]) => {
                    const formattedKey = k
                      .replace(/([A-Z])/g, ' $1')
                      .replace(/^./, (ch) => ch.toUpperCase());
                    const formattedVal =
                      typeof v === 'boolean'
                        ? v
                          ? 'Yes'
                          : 'No'
                        : Array.isArray(v)
                          ? v.join(', ')
                          : String(v);
                    return (
                      <div
                        key={k}
                        className="grid grid-cols-[150px_1fr] items-baseline gap-4 py-2"
                      >
                        <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                          {formattedKey}
                        </dt>
                        <dd className="text-left text-sm font-semibold leading-relaxed text-slate-900">
                          {renderTextWithLinks(formattedVal)}
                        </dd>
                      </div>
                    );
                  })}
              </dl>
            )}
            {Array.isArray(viewItem.questions) && viewItem.questions.length > 0 && (
              <div className="mt-4 space-y-3">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-brand-800">
                  Questions ({viewItem.questions.length})
                </div>
                {viewItem.questions.map((qn, qi) => (
                  <div
                    key={qi}
                    className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs"
                  >
                    <div className="font-bold text-brand-900">
                      {qi + 1}. {qn.q}
                    </div>
                    <div className="grid gap-1.5 sm:grid-cols-2">
                      {(qn.options || []).map((opt, oi) => {
                        const isCorrect = Number(qn.answer) === oi;
                        return (
                          <div
                            key={oi}
                            className={`rounded-xl border px-3 py-1.5 ${
                              isCorrect
                                ? 'border-emerald-300 bg-emerald-50 font-bold text-emerald-800'
                                : 'border-slate-200 bg-white text-slate-700'
                            }`}
                          >
                            <span className="mr-1.5 font-mono text-[11px] opacity-75">
                              {String.fromCharCode(65 + oi)}.
                            </span>
                            {opt}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className={`relative min-h-[75vh] max-h-[92vh] w-full overflow-y-auto rounded-3xl border border-brand-100 bg-white p-7 sm:p-8 shadow-2xl ${
              ['college_fees', 'mocks', 'jobs'].includes(activeTab)
                ? 'max-w-4xl'
                : 'max-w-2xl'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="font-display text-xl font-extrabold text-brand-900">
              {editIdx != null ? 'Edit' : 'Add'} {tabMeta.label}
            </h3>

            <form onSubmit={handleSave} className="mt-5 space-y-4 text-sm">
              {(activeTab === 'courses' || activeTab === 'events') && (
                <>
                  <div className="grid gap-3 sm:grid-cols-4">
                    <label className="block font-semibold text-slate-700">
                      Icon
                      <input
                        type="text"
                        value={draft.icon}
                        onChange={(e) => setDraft((p) => ({ ...p, icon: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                    <label className="block font-semibold text-slate-700 sm:col-span-3">
                      Title *
                      <input
                        type="text"
                        required
                        value={draft.title}
                        onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                  </div>
                  <label className="block font-semibold text-slate-700">
                    Description / Short details
                    <AutoTextarea
                      value={draft.details}
                      onChange={(e) => setDraft((p) => ({ ...p, details: e.target.value }))}
                      placeholder="e.g. 40 hrs · Beginner → OOP → Spring basics"
                      className="mt-1"
                    />
                  </label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block font-semibold text-slate-700">
                      {activeTab === 'courses' ? 'Price (₹)' : 'Fee (₹)'}
                      <input
                        type="number"
                        value={activeTab === 'courses' ? draft.price : draft.fee}
                        onChange={(e) =>
                          setDraft((p) =>
                            activeTab === 'courses'
                              ? { ...p, price: e.target.value }
                              : { ...p, fee: e.target.value },
                          )
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                    {activeTab === 'courses' && (
                      <label className="block font-semibold text-slate-700">
                        MRP (₹)
                        <input
                          type="number"
                          value={draft.mrp}
                          onChange={(e) => setDraft((p) => ({ ...p, mrp: e.target.value }))}
                          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                        />
                      </label>
                    )}
                  </div>
                  <label className="block font-semibold text-slate-700">
                    Eligibility
                    <AutoTextarea
                      value={draft.eligibility}
                      onChange={(e) => setDraft((p) => ({ ...p, eligibility: e.target.value }))}
                      placeholder="Who can apply or enroll..."
                      className="mt-1"
                    />
                  </label>
                  <label className="block font-semibold text-slate-700">
                    Skills (comma-separated)
                    <input
                      type="text"
                      value={draft.skillsText}
                      onChange={(e) => setDraft((p) => ({ ...p, skillsText: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </label>
                  <label className="block font-semibold text-slate-700">
                    Certificate
                    <input
                      type="text"
                      value={draft.certificate}
                      onChange={(e) => setDraft((p) => ({ ...p, certificate: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </label>
                </>
              )}

              {activeTab === 'jobs' && (
                <>
                  <label className="block font-semibold text-slate-700">
                    Job / Internship title *
                    <input
                      type="text"
                      required
                      value={draft.title}
                      onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block font-semibold text-slate-700">
                      Type
                      <select
                        value={draft.type}
                        onChange={(e) => setDraft((p) => ({ ...p, type: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                      >
                        {JOB_TYPE_OPTIONS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block font-semibold text-slate-700">
                      Salary / Stipend
                      <input
                        type="text"
                        value={draft.salary}
                        onChange={(e) => setDraft((p) => ({ ...p, salary: e.target.value }))}
                        placeholder="e.g. ₹3.5 – 4.5 LPA"
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                  </div>
                  <label className="block font-semibold text-slate-700">
                    Location &amp; Description
                    <AutoTextarea
                      value={draft.meta}
                      onChange={(e) => setDraft((p) => ({ ...p, meta: e.target.value }))}
                      placeholder="e.g. Chennai · Freshers · BE/BCA/BSc CS"
                      className="mt-1"
                    />
                  </label>
                  <label className="block font-semibold text-slate-700">
                    Eligibility
                    <AutoTextarea
                      value={draft.eligibility}
                      onChange={(e) => setDraft((p) => ({ ...p, eligibility: e.target.value }))}
                      placeholder="Required degree, marks, or experience..."
                      className="mt-1"
                    />
                  </label>
                  <label className="block font-semibold text-slate-700">
                    Skills (comma-separated)
                    <input
                      type="text"
                      value={draft.skillsText}
                      onChange={(e) => setDraft((p) => ({ ...p, skillsText: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </label>
                </>
              )}

              {activeTab === 'hostels' && (
                <>
                  <label className="block font-semibold text-slate-700">
                    Hostel / PG Name *
                    <input
                      type="text"
                      required
                      value={draft.name}
                      onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </label>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="block font-semibold text-slate-700">
                      Type
                      <select
                        value={draft.type}
                        onChange={(e) => setDraft((p) => ({ ...p, type: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                      >
                        <option value="Boys">Boys</option>
                        <option value="Girls">Girls</option>
                      </select>
                    </label>
                    <label className="block font-semibold text-slate-700">
                      City / Location *
                      <input
                        type="text"
                        required
                        value={draft.loc}
                        onChange={(e) => setDraft((p) => ({ ...p, loc: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                    <label className="block font-semibold text-slate-700">
                      Monthly Rent (₹)
                      <input
                        type="number"
                        value={draft.rent}
                        onChange={(e) => setDraft((p) => ({ ...p, rent: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                  </div>
                  <label className="block font-semibold text-slate-700">
                    Nearby landmark &amp; Description
                    <AutoTextarea
                      value={draft.near}
                      onChange={(e) => setDraft((p) => ({ ...p, near: e.target.value }))}
                      placeholder="Distance to college, bus stand, or landmarks..."
                      className="mt-1"
                    />
                  </label>
                  <label className="block font-semibold text-slate-700">
                    Amenities / Food
                    <AutoTextarea
                      value={draft.food}
                      onChange={(e) => setDraft((p) => ({ ...p, food: e.target.value }))}
                      placeholder="e.g. Food + Wi-Fi + Laundry + CCTV"
                      className="mt-1"
                    />
                  </label>
                </>
              )}

              {activeTab === 'mocks' && (
                <>
                  <label className="block font-semibold text-slate-700">
                    Mock test title *
                    <input
                      type="text"
                      required
                      value={draft.title}
                      onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </label>
                  <label className="block font-semibold text-slate-700">
                    Groups (comma-separated: cs, bm, ps, com, comnm, arts, voc, ten)
                    <input
                      type="text"
                      value={draft.groupsText}
                      onChange={(e) => setDraft((p) => ({ ...p, groupsText: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </label>

                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-brand-900">Questions</span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            questions: [
                              ...p.questions,
                              { q: '', options: ['', '', '', ''], answer: 0 },
                            ],
                          }))
                        }
                        className="rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-800 hover:bg-brand-100 cursor-pointer"
                      >
                        + Add question
                      </button>
                    </div>
                    {draft.questions.map((qn, qi) => (
                      <div
                        key={qi}
                        className="space-y-2.5 rounded-2xl border border-brand-100 bg-slate-50/70 p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-800">
                            Question {qi + 1}
                          </span>
                          {draft.questions.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setDraft((p) => ({
                                  ...p,
                                  questions: p.questions.filter((_, idx) => idx !== qi),
                                }))
                              }
                              className="text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <AutoTextarea
                          value={qn.q}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              questions: p.questions.map((item, idx) =>
                                idx === qi ? { ...item, q: e.target.value } : item,
                              ),
                            }))
                          }
                          placeholder={`Enter question ${qi + 1}...`}
                          className="bg-white font-medium text-slate-900"
                        />
                        <div className="grid gap-2 sm:grid-cols-2">
                          {qn.options.map((opt, oi) => (
                            <label
                              key={oi}
                              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 focus-within:border-brand-500"
                            >
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-brand-50 font-mono text-[11px] font-bold text-brand-800">
                                {String.fromCharCode(65 + oi)}
                              </span>
                              <input
                                type="text"
                                value={opt}
                                onChange={(e) =>
                                  setDraft((p) => ({
                                    ...p,
                                    questions: p.questions.map((item, idx) =>
                                      idx === qi
                                        ? {
                                            ...item,
                                            options: item.options.map((o, oIdx) =>
                                              oIdx === oi ? e.target.value : o,
                                            ),
                                          }
                                        : item,
                                    ),
                                  }))
                                }
                                placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                                className="min-w-0 flex-1 bg-transparent text-xs text-slate-900 outline-none"
                              />
                            </label>
                          ))}
                        </div>
                        <div className="flex items-center justify-end gap-2 pt-0.5">
                          <span className="text-[11px] font-semibold text-slate-600">
                            Correct answer:
                          </span>
                          <select
                            value={qn.answer}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                questions: p.questions.map((item, idx) =>
                                  idx === qi
                                    ? { ...item, answer: Number(e.target.value) }
                                    : item,
                                ),
                              }))
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-brand-900 outline-none focus:border-brand-500"
                          >
                            {[0, 1, 2, 3].map((idx) => (
                              <option key={idx} value={idx}>
                                Option {String.fromCharCode(65 + idx)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {activeTab === 'foryou_courses' && (
                <>
                  <label className="block font-semibold text-slate-700">
                    Course / Degree Name *
                    <input
                      type="text"
                      required
                      value={draft.name}
                      onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                      placeholder="e.g. B.E / B.Tech"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </label>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="block font-semibold text-slate-700">
                      Stream
                      <input
                        type="text"
                        value={draft.stream}
                        onChange={(e) => setDraft((p) => ({ ...p, stream: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                    <label className="block font-semibold text-slate-700">
                      Admission Mode
                      <input
                        type="text"
                        value={draft.admission}
                        onChange={(e) => setDraft((p) => ({ ...p, admission: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                    <label className="block font-semibold text-slate-700">
                      Min %
                      <input
                        type="number"
                        value={draft.minPct}
                        onChange={(e) => setDraft((p) => ({ ...p, minPct: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                  </div>
                  <label className="block font-semibold text-slate-700">
                    Eligible Groups (comma-separated: bm, cs, ps, com, comnm, arts, voc, ten)
                    <input
                      type="text"
                      value={draft.groupsText}
                      onChange={(e) => setDraft((p) => ({ ...p, groupsText: e.target.value }))}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </label>
                </>
              )}

              {activeTab === 'exams' && (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block font-semibold text-slate-700">
                      Exam Name *
                      <input
                        type="text"
                        required
                        value={draft.name}
                        onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                    <label className="block font-semibold text-slate-700">
                      Category
                      <input
                        type="text"
                        value={draft.category}
                        onChange={(e) => setDraft((p) => ({ ...p, category: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block font-semibold text-slate-700">
                      Courses Covered
                      <input
                        type="text"
                        value={draft.courses}
                        onChange={(e) => setDraft((p) => ({ ...p, courses: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                    <label className="block font-semibold text-slate-700">
                      Schedule
                      <input
                        type="text"
                        value={draft.schedule}
                        onChange={(e) => setDraft((p) => ({ ...p, schedule: e.target.value }))}
                        placeholder="e.g. Apply May–Jun"
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                  </div>
                  <label className="block font-semibold text-slate-700">
                    Eligibility
                    <AutoTextarea
                      value={draft.eligibility}
                      onChange={(e) => setDraft((p) => ({ ...p, eligibility: e.target.value }))}
                      className="mt-1"
                    />
                  </label>
                  <label className="block font-semibold text-slate-700">
                    Benefits / Notes
                    <AutoTextarea
                      value={draft.benefits}
                      onChange={(e) => setDraft((p) => ({ ...p, benefits: e.target.value }))}
                      className="mt-1"
                    />
                  </label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block font-semibold text-slate-700">
                      Portal URL
                      <input
                        type="url"
                        value={draft.portalUrl}
                        onChange={(e) => setDraft((p) => ({ ...p, portalUrl: e.target.value }))}
                        placeholder="https://..."
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                    <label className="block font-semibold text-slate-700">
                      Groups (comma-separated)
                      <input
                        type="text"
                        value={draft.groupsText}
                        onChange={(e) => setDraft((p) => ({ ...p, groupsText: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                  </div>
                </>
              )}

              {activeTab === 'scholarships' && (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block font-semibold text-slate-700">
                      Scholarship Name *
                      <input
                        type="text"
                        required
                        value={draft.name}
                        onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                    <label className="block font-semibold text-slate-700">
                      Amount
                      <input
                        type="text"
                        value={draft.amount}
                        onChange={(e) => setDraft((p) => ({ ...p, amount: e.target.value }))}
                        placeholder="e.g. ₹1,000 / month"
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                  </div>
                  <label className="block font-semibold text-slate-700">
                    Criteria &amp; Description
                    <AutoTextarea
                      value={draft.criteria}
                      onChange={(e) => setDraft((p) => ({ ...p, criteria: e.target.value }))}
                      className="mt-1"
                    />
                  </label>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="block font-semibold text-slate-700 sm:col-span-2">
                      Community / Target Label
                      <input
                        type="text"
                        value={draft.communityLabel}
                        onChange={(e) =>
                          setDraft((p) => ({ ...p, communityLabel: e.target.value }))
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                    <label className="block font-semibold text-slate-700">
                      Gender
                      <select
                        value={draft.gender}
                        onChange={(e) => setDraft((p) => ({ ...p, gender: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                      >
                        <option value="">All</option>
                        <option value="Girl">Girl</option>
                        <option value="Boy">Boy</option>
                      </select>
                    </label>
                  </div>
                  <label className="block font-semibold text-slate-700">
                    Portal URL
                    <input
                      type="url"
                      value={draft.portalUrl}
                      onChange={(e) => setDraft((p) => ({ ...p, portalUrl: e.target.value }))}
                      placeholder="https://..."
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </label>
                </>
              )}

              {activeTab === 'counselling_dates' && (
                <>
                  <label className="block font-semibold text-slate-700">
                    Counselling / Admission Event *
                    <input
                      type="text"
                      required
                      value={draft.event}
                      onChange={(e) => setDraft((p) => ({ ...p, event: e.target.value }))}
                      placeholder="e.g. TNEA Registration & Certificate Upload"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </label>
                  <label className="block font-semibold text-slate-700">
                    Agency / Portal
                    <input
                      type="text"
                      value={draft.agency}
                      onChange={(e) => setDraft((p) => ({ ...p, agency: e.target.value }))}
                      placeholder="e.g. DoTE (tneaonline.org)"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </label>
                  <label className="block font-semibold text-slate-700">
                    Window / Dates *
                    <input
                      type="text"
                      required
                      value={draft.window}
                      onChange={(e) => setDraft((p) => ({ ...p, window: e.target.value }))}
                      placeholder="e.g. May – June"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </label>
                </>
              )}

              {activeTab === 'college_fees' && (
                <>
                  <label className="block font-semibold text-slate-700">
                    College / School Name *
                    <input
                      type="text"
                      required
                      value={draft.name}
                      onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
                      placeholder="e.g. ABC Engineering College"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block font-semibold text-slate-700">
                      Region
                      <select
                        value={draft.region}
                        onChange={(e) => setDraft((p) => ({ ...p, region: e.target.value }))}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                      >
                        <option value="tn">Tamil Nadu</option>
                        <option value="blr">Bengaluru</option>
                      </select>
                    </label>
                    <label className="block font-semibold text-slate-700">
                      District
                      <input
                        type="text"
                        value={draft.district}
                        onChange={(e) => setDraft((p) => ({ ...p, district: e.target.value }))}
                        placeholder="e.g. Chennai"
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </label>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-brand-900">
                        Departments / Fee Sections *
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            sections: [
                              ...(p.sections || []),
                              {
                                title: '',
                                columnsText: 'PROGRAMME, Sem 1, Sem 2',
                                tableRows: [['', '', '']],
                              },
                            ],
                          }))
                        }
                        className="rounded-lg bg-brand-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-brand-800 cursor-pointer"
                      >
                        + Add department
                      </button>
                    </div>

                    {(draft.sections || []).map((sec, si) => {
                      const cols = splitCsv(sec.columnsText);
                      const safeCols =
                        cols.length > 0 ? cols : ['PROGRAMME', 'Sem 1', 'Sem 2'];
                      return (
                        <div
                          key={si}
                          className="space-y-2.5 rounded-2xl border border-brand-100 bg-brand-50/30 p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-800">
                              Department {si + 1}
                            </span>
                            {(draft.sections || []).length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((p) => ({
                                    ...p,
                                    sections: p.sections.filter((_, idx) => idx !== si),
                                  }))
                                }
                                className="text-[11px] font-bold text-red-600 hover:underline cursor-pointer"
                              >
                                Remove
                              </button>
                            )}
                          </div>

                          <div className="grid gap-2 sm:grid-cols-2">
                            <label className="block text-[11px] font-semibold text-slate-700">
                              Department Title (e.g. Arts &amp; Science)
                              <input
                                type="text"
                                value={sec.title}
                                onChange={(e) =>
                                  setDraft((p) => ({
                                    ...p,
                                    sections: p.sections.map((s, idx) =>
                                      idx === si ? { ...s, title: e.target.value } : s,
                                    ),
                                  }))
                                }
                                placeholder="e.g. SCHOOL OF ENGINEERING"
                                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                              />
                            </label>
                            <label className="block text-[11px] font-semibold text-slate-700">
                              Columns (comma-separated)
                              <input
                                type="text"
                                value={sec.columnsText}
                                onChange={(e) =>
                                  setDraft((p) => ({
                                    ...p,
                                    sections: p.sections.map((s, idx) =>
                                      idx === si
                                        ? { ...s, columnsText: e.target.value }
                                        : s,
                                    ),
                                  }))
                                }
                                placeholder="PROGRAMME, Sem 1, Sem 2"
                                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                              />
                            </label>
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-semibold text-slate-600">
                                Rows
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((p) => ({
                                    ...p,
                                    sections: p.sections.map((s, idx) =>
                                      idx === si
                                        ? {
                                            ...s,
                                            tableRows: [
                                              ...(s.tableRows || []),
                                              safeCols.map(() => ''),
                                            ],
                                          }
                                        : s,
                                    ),
                                  }))
                                }
                                className="rounded-lg bg-white px-2 py-0.5 text-[10px] font-bold text-brand-800 ring-1 ring-brand-200 hover:bg-brand-50 cursor-pointer"
                              >
                                + Add row
                              </button>
                            </div>
                            {(sec.tableRows || []).map((row, ri) => (
                              <div
                                key={ri}
                                className="grid gap-1.5 rounded-xl border border-slate-200 bg-white p-2 sm:grid-cols-3"
                              >
                                {safeCols.map((colName, ci) => (
                                  <label
                                    key={ci}
                                    className="block text-[10px] font-bold text-slate-500"
                                  >
                                    {colName}
                                    <input
                                      type="text"
                                      value={row[ci] || ''}
                                      onChange={(e) =>
                                        setDraft((p) => ({
                                          ...p,
                                          sections: p.sections.map((s, idx) =>
                                            idx === si
                                              ? {
                                                  ...s,
                                                  tableRows: (s.tableRows || []).map(
                                                    (r, rIdx) =>
                                                      rIdx === ri
                                                        ? safeCols.map((_, j) =>
                                                            j === ci
                                                              ? e.target.value
                                                              : r[j] || '',
                                                          )
                                                        : r,
                                                  ),
                                                }
                                              : s,
                                          ),
                                        }))
                                      }
                                      placeholder={
                                        ci === 0 ? 'e.g. B.E CSE' : 'e.g. ₹45,000'
                                      }
                                      className="mt-0.5 w-full rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-slate-900 outline-none focus:border-brand-500"
                                    />
                                  </label>
                                ))}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <label className="block font-semibold text-slate-700">
                    Notes (optional)
                    <AutoTextarea
                      value={draft.notes}
                      onChange={(e) => setDraft((p) => ({ ...p, notes: e.target.value }))}
                      placeholder="Hostel, bus, or scholarship notes..."
                      className="mt-1"
                    />
                  </label>
                </>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-accent-500 px-4 py-2 text-xs font-bold text-white hover:bg-accent-600 cursor-pointer"
                >
                  {editIdx != null ? 'Save changes' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl border border-brand-100 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-extrabold text-brand-900">
              Delete item
            </h3>
            <p className="mt-2 text-xs text-slate-600 sm:text-sm">
              Remove <span className="font-bold text-brand-900">{deleteTarget.label}</span>{' '}
              from {tabMeta.label}?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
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
