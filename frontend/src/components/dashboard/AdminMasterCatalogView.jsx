import { useEffect, useRef, useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  Calendar,
  Code2,
  FolderKanban,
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
];

const JOB_TYPE_OPTIONS = [
  'Private',
  'Govt (TNPSC)',
  'Internship',
  'Apprenticeship',
  'Paid student job',
];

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
  return {
    title: '',
    groupsText: 'cs, bm',
    questions: [
      {
        q: '',
        options: ['', '', '', ''],
        answer: 0,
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

function splitCsv(str) {
  return (str || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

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

export default function AdminMasterCatalogView({ activeTab, onTabChange }) {
  const { showToast } = useToast();
  const [catalogs, setCatalogs] = useState(() => ({
    courses: loadCatalog('courses'),
    events: loadCatalog('events'),
    jobs: loadCatalog('jobs'),
    hostels: loadCatalog('hostels'),
    mocks: loadCatalog('mocks'),
  }));
  const [modalOpen, setModalOpen] = useState(false);
  const [editIdx, setEditIdx] = useState(null);
  const [draft, setDraft] = useState(() => createEmptyDraft(activeTab));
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
    } else {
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
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          Create, edit, and manage courses, events, jobs, hostels, and mock tests shown in the Student portal.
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
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  isAct
                    ? 'bg-brand-900 text-white shadow-xs'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-brand-50'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isAct ? 'text-accent-400' : 'text-brand-600'}`} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-extrabold text-brand-900">
            {tabMeta.label} ({items.length})
          </h2>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-accent-500 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-accent-600 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add {tabMeta.label.replace(/s$/, '')}</span>
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-3">#</th>
                <th className="py-2.5 pr-3">Name / Title</th>
                <th className="py-2.5 pr-3">Details</th>
                <th className="py-2.5 pr-3">Fee / Price / Groups</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item, idx) => {
                const label = item.title || item.name || `Item ${idx + 1}`;
                const sub =
                  activeTab === 'hostels'
                    ? `${item.type} · ${item.loc} · ${item.near}`
                    : activeTab === 'mocks'
                      ? `${item.questions?.length || 0} questions`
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
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-brand-100 bg-white p-6 shadow-2xl"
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

            <h3 className="font-display text-lg font-extrabold text-brand-900">
              {editIdx != null ? 'Edit' : 'Add'} {tabMeta.label}
            </h3>

            <form onSubmit={handleSave} className="mt-4 space-y-3 text-xs">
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
                        className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3"
                      >
                        <input
                          type="text"
                          value={qn.q}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              questions: p.questions.map((item, idx) =>
                                idx === qi ? { ...item, q: e.target.value } : item,
                              ),
                            }))
                          }
                          placeholder={`Question ${qi + 1}`}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <div className="grid gap-1.5 sm:grid-cols-2">
                          {qn.options.map((opt, oi) => (
                            <input
                              key={oi}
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
                              placeholder={`Option ${oi + 1}`}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
                            />
                          ))}
                        </div>
                        <label className="block text-[11px] font-semibold text-slate-600">
                          Correct option:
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
                            className="ml-2 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                          >
                            {[0, 1, 2, 3].map((idx) => (
                              <option key={idx} value={idx}>
                                Option {idx + 1}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    ))}
                  </div>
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
