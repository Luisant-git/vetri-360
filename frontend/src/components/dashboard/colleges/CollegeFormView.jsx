import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Briefcase,
  Building2,
  Bus,
  HeartPulse,
  MapPin,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  AVAILABILITY_STATUSES,
  COLLEGE_DISTRICTS,
  COLLEGE_TYPES,
  INDIAN_STATES,
  TRANSPORT_TYPES,
} from '../../../data/collegeManagementData';

const FORM_TABS = [
  { id: 'basic', label: 'A. Basic Info', icon: Building2 },
  { id: 'contact', label: 'B. Contact & Location', icon: MapPin },
  { id: 'accreditation', label: 'C. Accreditation', icon: Award },
  { id: 'placements', label: 'D. Placements', icon: Briefcase },
  { id: 'transport', label: 'E. Transport', icon: Bus },
  { id: 'medical', label: 'F. Medical', icon: HeartPulse },
];

function createEmptyCollege() {
  return {
    id: '',
    name: '',
    type: COLLEGE_TYPES[0],
    affiliation: '',
    collegeGroup: '',
    district: '',
    state: 'Tamil Nadu',
    status: 'Active',
    description: '',
    contact: {
      email: '',
      phone: '',
      altPhone: '',
      website: '',
      address: '',
      city: '',
      district: '',
      state: 'Tamil Nadu',
      pincode: '',
      latitude: '',
      longitude: '',
      googleMapsUrl: '',
    },
    accreditation: {
      tneaCodeStatus: 'Not Available',
      tneaCode: '',
      naacStatus: 'Not Available',
      naacGrade: '',
      naacAccreditationStatus: '',
      nirfStatus: 'Not Available',
      nirfRanking: '',
      nbaStatus: 'Not Available',
      nbaAccreditationStatus: '',
      otherStatus: 'Not Available',
      otherDetails: '',
    },
    placements: [],
    transport: [],
    medicalFacilities: [],
    relatedModules: {
      coursesCount: 0,
      coursesHighlight: '',
      feesSummary: '',
      hostelAvailability: '',
      nearbyPgCount: 0,
    },
  };
}

function hydrateCollege(college) {
  if (!college) return createEmptyCollege();
  const empty = createEmptyCollege();
  return {
    ...empty,
    ...college,
    contact: { ...empty.contact, ...(college.contact || {}) },
    accreditation: { ...empty.accreditation, ...(college.accreditation || {}) },
    placements: Array.isArray(college.placements)
      ? college.placements.map((p) => ({
          ...p,
          recruiters: Array.isArray(p.recruiters) ? p.recruiters : [],
        }))
      : [],
    transport: Array.isArray(college.transport) ? college.transport : [],
    medicalFacilities: Array.isArray(college.medicalFacilities)
      ? college.medicalFacilities
      : [],
    relatedModules: {
      ...empty.relatedModules,
      ...(college.relatedModules || {}),
    },
  };
}

const inputCls =
  'mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-500 disabled:bg-slate-50 disabled:text-slate-500';
const labelCls = 'block text-xs font-semibold text-slate-700';

export default function CollegeFormView({
  mode = 'add',
  initialCollege = null,
  existingIds = [],
  onCancel,
  onSave,
}) {
  const isEdit = mode === 'edit';
  const [activeTab, setActiveTab] = useState('basic');
  const [form, setForm] = useState(() => hydrateCollege(initialCollege));
  const [errorMsg, setErrorMsg] = useState('');
  const [recruiterDrafts, setRecruiterDrafts] = useState({});

  const updateRoot = (field, val) =>
    setForm((prev) => ({ ...prev, [field]: val }));
  const updateContact = (field, val) =>
    setForm((prev) => ({ ...prev, contact: { ...prev.contact, [field]: val } }));
  const updateAccreditation = (field, val) =>
    setForm((prev) => ({
      ...prev,
      accreditation: { ...prev.accreditation, [field]: val },
    }));

  // Placement handlers
  const addPlacement = () => {
    setForm((prev) => ({
      ...prev,
      placements: [
        ...prev.placements,
        {
          id: `pl-${Date.now()}`,
          academicYear: '',
          batch: '',
          programme: '',
          highestPackage: '',
          averagePackage: '',
          medianPackage: '',
          placementPercentage: '',
          recruiterCount: '',
          opportunities: '',
          recruiters: [],
          additionalInfo: '',
          source: '',
        },
      ],
    }));
  };
  const updatePlacement = (idx, field, val) => {
    setForm((prev) => ({
      ...prev,
      placements: prev.placements.map((p, i) =>
        i === idx ? { ...p, [field]: val } : p,
      ),
    }));
  };
  const removePlacement = (idx) => {
    setForm((prev) => ({
      ...prev,
      placements: prev.placements.filter((_, i) => i !== idx),
    }));
  };
  const addRecruiter = (idx) => {
    const raw = (recruiterDrafts[idx] || '').trim();
    if (!raw) return;
    setForm((prev) => ({
      ...prev,
      placements: prev.placements.map((p, i) =>
        i === idx && !p.recruiters.includes(raw)
          ? { ...p, recruiters: [...p.recruiters, raw] }
          : p,
      ),
    }));
    setRecruiterDrafts((prev) => ({ ...prev, [idx]: '' }));
  };
  const removeRecruiter = (idx, rName) => {
    setForm((prev) => ({
      ...prev,
      placements: prev.placements.map((p, i) =>
        i === idx ? { ...p, recruiters: p.recruiters.filter((r) => r !== rName) } : p,
      ),
    }));
  };

  // Transport handlers
  const addTransport = () => {
    setForm((prev) => ({
      ...prev,
      transport: [
        ...prev.transport,
        {
          id: `tr-${Date.now()}`,
          type: 'Bus Stop',
          name: '',
          distanceKm: '',
          isApproximate: true,
          address: '',
          googleMapsUrl: '',
        },
      ],
    }));
  };
  const updateTransport = (idx, field, val) => {
    setForm((prev) => ({
      ...prev,
      transport: prev.transport.map((t, i) =>
        i === idx ? { ...t, [field]: val } : t,
      ),
    }));
  };
  const removeTransport = (idx) => {
    setForm((prev) => ({
      ...prev,
      transport: prev.transport.filter((_, i) => i !== idx),
    }));
  };

  // Medical handlers
  const addMedical = () => {
    setForm((prev) => ({
      ...prev,
      medicalFacilities: [
        ...prev.medicalFacilities,
        {
          id: `med-${Date.now()}`,
          name: '',
          type: '',
          isCampusHospital: false,
          bedCount: '',
          distanceKm: '',
          isApproximate: true,
          address: '',
          phone: '',
          website: '',
        },
      ],
    }));
  };
  const updateMedical = (idx, field, val) => {
    setForm((prev) => ({
      ...prev,
      medicalFacilities: prev.medicalFacilities.map((m, i) =>
        i === idx ? { ...m, [field]: val } : m,
      ),
    }));
  };
  const removeMedical = (idx) => {
    setForm((prev) => ({
      ...prev,
      medicalFacilities: prev.medicalFacilities.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const id = form.id.trim();
    const name = form.name.trim();
    const district = form.district.trim();

    if (!id || !name || !district) {
      setActiveTab('basic');
      setErrorMsg('College ID, College Name, and District are required.');
      return;
    }
    if (!isEdit && existingIds.some((x) => x.toLowerCase() === id.toLowerCase())) {
      setActiveTab('basic');
      setErrorMsg(`College ID "${id}" already exists. College ID must be unique.`);
      return;
    }
    if (
      form.contact.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contact.email.trim())
    ) {
      setActiveTab('contact');
      setErrorMsg('Please enter a valid Official Email address.');
      return;
    }
    if (
      form.contact.website.trim() &&
      !/^https?:\/\//i.test(form.contact.website.trim())
    ) {
      setActiveTab('contact');
      setErrorMsg('Official Website URL must start with http:// or https://.');
      return;
    }

    setErrorMsg('');
    onSave?.({
      ...form,
      id,
      name,
      district,
      contact: {
        ...form.contact,
        district: form.contact.district.trim() || district,
        state: form.contact.state.trim() || form.state,
      },
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-brand-50 hover:text-brand-900 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
                {isEdit ? `Edit College · ${form.id}` : 'Add New College'}
              </div>
              <h1 className="font-display text-xl font-extrabold text-brand-900">
                {isEdit ? form.name || 'Edit College' : 'Create College Record'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent-500 px-5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-accent-600 cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{isEdit ? 'Save Changes' : 'Save College'}</span>
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="mt-4 flex flex-wrap gap-2">
          {FORM_TABS.map((tb) => {
            const Icon = tb.icon;
            const active = activeTab === tb.id;
            return (
              <button
                key={tb.id}
                type="button"
                onClick={() => setActiveTab(tb.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-brand-900 text-white shadow-xs'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-brand-50'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-accent-400' : 'text-brand-600'}`} />
                <span>{tb.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Section A – Basic Information */}
      {activeTab === 'basic' && (
        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm space-y-4">
          <h2 className="font-display text-base font-extrabold text-brand-900">
            Section A – Basic Information
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className={labelCls}>
              College ID *
              <input
                type="text"
                disabled={isEdit}
                value={form.id}
                onChange={(e) => updateRoot('id', e.target.value)}
                placeholder="e.g. CLG-1015 or CL-001"
                className={inputCls}
              />
            </label>
            <label className={`${labelCls} sm:col-span-2`}>
              College Name *
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateRoot('name', e.target.value)}
                placeholder="Enter full official college name"
                className={inputCls}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className={labelCls}>
              College Type *
              <select
                value={form.type}
                onChange={(e) => updateRoot('type', e.target.value)}
                className={inputCls}
              >
                {COLLEGE_TYPES.map((ct) => (
                  <option key={ct} value={ct}>{ct}</option>
                ))}
              </select>
            </label>
            <label className={labelCls}>
              Affiliation / University
              <input
                type="text"
                value={form.affiliation}
                onChange={(e) => updateRoot('affiliation', e.target.value)}
                placeholder="e.g. Anna University"
                className={inputCls}
              />
            </label>
            <label className={labelCls}>
              College Group
              <input
                type="text"
                value={form.collegeGroup}
                onChange={(e) => updateRoot('collegeGroup', e.target.value)}
                placeholder="e.g. PSG & Sons Charities"
                className={inputCls}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className={labelCls}>
              District *
              <input
                type="text"
                list="form-districts-list"
                value={form.district}
                onChange={(e) => updateRoot('district', e.target.value)}
                placeholder="e.g. Chennai"
                className={inputCls}
              />
              <datalist id="form-districts-list">
                {COLLEGE_DISTRICTS.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </label>
            <label className={labelCls}>
              State
              <select
                value={form.state}
                onChange={(e) => updateRoot('state', e.target.value)}
                className={inputCls}
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </label>
            <label className={labelCls}>
              Status
              <select
                value={form.status}
                onChange={(e) => updateRoot('status', e.target.value)}
                className={inputCls}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>
          </div>

          <label className={labelCls}>
            College Introduction / Description
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => updateRoot('description', e.target.value)}
              placeholder="Write a concise overview of the college, history, campus, and key programmes..."
              className={inputCls}
            />
          </label>
        </div>
      )}

      {/* Section B – Contact & Location */}
      {activeTab === 'contact' && (
        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm space-y-4">
          <h2 className="font-display text-base font-extrabold text-brand-900">
            Section B – Contact &amp; Location
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className={labelCls}>
              Official Email
              <input
                type="email"
                value={form.contact.email}
                onChange={(e) => updateContact('email', e.target.value)}
                placeholder="admissions@college.edu.in"
                className={inputCls}
              />
            </label>
            <label className={labelCls}>
              Contact Number
              <input
                type="text"
                value={form.contact.phone}
                onChange={(e) => updateContact('phone', e.target.value)}
                placeholder="044-XXXX-XXXX"
                className={inputCls}
              />
            </label>
            <label className={labelCls}>
              Alternative Contact Number
              <input
                type="text"
                value={form.contact.altPhone}
                onChange={(e) => updateContact('altPhone', e.target.value)}
                placeholder="Optional alternative number"
                className={inputCls}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelCls}>
              Official Website
              <input
                type="url"
                value={form.contact.website}
                onChange={(e) => updateContact('website', e.target.value)}
                placeholder="https://www.college.edu.in"
                className={inputCls}
              />
            </label>
            <label className={labelCls}>
              Google Maps URL
              <input
                type="url"
                value={form.contact.googleMapsUrl}
                onChange={(e) => updateContact('googleMapsUrl', e.target.value)}
                placeholder="https://maps.google.com/?q=..."
                className={inputCls}
              />
            </label>
          </div>

          <label className={labelCls}>
            Full Address
            <input
              type="text"
              value={form.contact.address}
              onChange={(e) => updateContact('address', e.target.value)}
              placeholder="Street, area, landmark"
              className={inputCls}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className={labelCls}>
              City
              <input
                type="text"
                value={form.contact.city}
                onChange={(e) => updateContact('city', e.target.value)}
                placeholder="e.g. Guindy"
                className={inputCls}
              />
            </label>
            <label className={labelCls}>
              District
              <input
                type="text"
                value={form.contact.district}
                onChange={(e) => updateContact('district', e.target.value)}
                placeholder={form.district || 'District'}
                className={inputCls}
              />
            </label>
            <label className={labelCls}>
              State
              <input
                type="text"
                value={form.contact.state}
                onChange={(e) => updateContact('state', e.target.value)}
                placeholder={form.state || 'Tamil Nadu'}
                className={inputCls}
              />
            </label>
            <label className={labelCls}>
              Pincode
              <input
                type="text"
                value={form.contact.pincode}
                onChange={(e) => updateContact('pincode', e.target.value)}
                placeholder="e.g. 600025"
                className={inputCls}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelCls}>
              Latitude
              <input
                type="text"
                value={form.contact.latitude}
                onChange={(e) => updateContact('latitude', e.target.value)}
                placeholder="e.g. 13.01085"
                className={inputCls}
              />
            </label>
            <label className={labelCls}>
              Longitude
              <input
                type="text"
                value={form.contact.longitude}
                onChange={(e) => updateContact('longitude', e.target.value)}
                placeholder="e.g. 80.23544"
                className={inputCls}
              />
            </label>
          </div>
        </div>
      )}

      {/* Section C – Accreditation & Rankings */}
      {activeTab === 'accreditation' && (
        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm space-y-5">
          <div>
            <h2 className="font-display text-base font-extrabold text-brand-900">
              Section C – Accreditation &amp; Rankings
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Keep <b>Not Available</b> (data missing/unconfirmed) separate from <b>Not Applicable</b> (e.g., TNEA code does not apply to private universities).
            </p>
          </div>

          {[
            {
              title: 'TNEA Code',
              statusKey: 'tneaCodeStatus',
              valueKey: 'tneaCode',
              placeholder: 'e.g. 0001',
            },
            {
              title: 'NAAC Grade',
              statusKey: 'naacStatus',
              valueKey: 'naacGrade',
              placeholder: 'e.g. A++, A+, A, B+',
              extraKey: 'naacAccreditationStatus',
              extraLabel: 'NAAC Accreditation Status',
              extraPlaceholder: 'e.g. Accredited (Valid until 2028) / Renewal pending',
            },
            {
              title: 'NIRF Ranking',
              statusKey: 'nirfStatus',
              valueKey: 'nirfRanking',
              placeholder: 'e.g. NIRF 2025 Engineering: Rank 14',
            },
            {
              title: 'NBA Accreditation Status',
              statusKey: 'nbaStatus',
              valueKey: 'nbaAccreditationStatus',
              placeholder: 'e.g. Accredited for CSE, ECE, Mech',
            },
            {
              title: 'Other Accreditation Details',
              statusKey: 'otherStatus',
              valueKey: 'otherDetails',
              placeholder: 'e.g. AICTE, NMC, BCI, COA, QS ranking',
            },
          ].map((item) => (
            <div
              key={item.statusKey}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
            >
              <div className="grid gap-4 sm:grid-cols-3">
                <label className={labelCls}>
                  {item.title} — Availability
                  <select
                    value={form.accreditation[item.statusKey]}
                    onChange={(e) => updateAccreditation(item.statusKey, e.target.value)}
                    className={inputCls}
                  >
                    {AVAILABILITY_STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </label>

                <label className={`${labelCls} sm:col-span-2`}>
                  {item.title} Value
                  <input
                    type="text"
                    disabled={form.accreditation[item.statusKey] !== 'Available'}
                    value={form.accreditation[item.valueKey]}
                    onChange={(e) => updateAccreditation(item.valueKey, e.target.value)}
                    placeholder={
                      form.accreditation[item.statusKey] === 'Available'
                        ? item.placeholder
                        : form.accreditation[item.statusKey]
                    }
                    className={inputCls}
                  />
                </label>
              </div>

              {item.extraKey && (
                <label className={labelCls}>
                  {item.extraLabel}
                  <input
                    type="text"
                    disabled={form.accreditation[item.statusKey] !== 'Available'}
                    value={form.accreditation[item.extraKey]}
                    onChange={(e) => updateAccreditation(item.extraKey, e.target.value)}
                    placeholder={item.extraPlaceholder}
                    className={inputCls}
                  />
                </label>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Section D – Placement Information (Multiple Records) */}
      {activeTab === 'placements' && (
        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-extrabold text-brand-900">
                Section D – Placement Information ({form.placements.length})
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Add multiple records by academic year and programme. Leave batch blank if not stated by the college.
              </p>
            </div>
            <button
              type="button"
              onClick={addPlacement}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-brand-800 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Placement Record</span>
            </button>
          </div>

          {form.placements.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 px-6 py-10 text-center text-xs text-slate-500">
              No placement records added yet. Click <b>Add Placement Record</b> to enter data.
            </div>
          ) : (
            form.placements.map((pl, idx) => (
              <div
                key={pl.id || idx}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-brand-800">
                    Placement Record #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removePlacement(idx)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <label className={labelCls}>
                    Academic Year
                    <input
                      type="text"
                      value={pl.academicYear}
                      onChange={(e) => updatePlacement(idx, 'academicYear', e.target.value)}
                      placeholder="e.g. 2024–25 (or Not stated)"
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    Placement Batch
                    <input
                      type="text"
                      value={pl.batch}
                      onChange={(e) => updatePlacement(idx, 'batch', e.target.value)}
                      placeholder="Leave blank if not provided"
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    Programme / Course
                    <input
                      type="text"
                      value={pl.programme}
                      onChange={(e) => updatePlacement(idx, 'programme', e.target.value)}
                      placeholder="e.g. B.E / B.Tech / MBA"
                      className={inputCls}
                    />
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <label className={labelCls}>
                    Highest Package
                    <input
                      type="text"
                      value={pl.highestPackage}
                      onChange={(e) => updatePlacement(idx, 'highestPackage', e.target.value)}
                      placeholder="e.g. ₹15.5 LPA"
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    Average Package
                    <input
                      type="text"
                      value={pl.averagePackage}
                      onChange={(e) => updatePlacement(idx, 'averagePackage', e.target.value)}
                      placeholder="Not available if blank"
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    Median Package
                    <input
                      type="text"
                      value={pl.medianPackage}
                      onChange={(e) => updatePlacement(idx, 'medianPackage', e.target.value)}
                      placeholder="Not available if blank"
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    Placement %
                    <input
                      type="text"
                      value={pl.placementPercentage}
                      onChange={(e) => updatePlacement(idx, 'placementPercentage', e.target.value)}
                      placeholder="e.g. 84.5%"
                      className={inputCls}
                    />
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <label className={labelCls}>
                    Number of Recruiters
                    <input
                      type="text"
                      value={pl.recruiterCount}
                      onChange={(e) => updatePlacement(idx, 'recruiterCount', e.target.value)}
                      placeholder="e.g. 250+"
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    Placement Opportunities
                    <input
                      type="text"
                      value={pl.opportunities}
                      onChange={(e) => updatePlacement(idx, 'opportunities', e.target.value)}
                      placeholder="e.g. 3,000+"
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    Information Source
                    <input
                      type="text"
                      value={pl.source}
                      onChange={(e) => updatePlacement(idx, 'source', e.target.value)}
                      placeholder="e.g. NIRF 2025 / College Website"
                      className={inputCls}
                    />
                  </label>
                </div>

                {/* Multiple Recruiters */}
                <div>
                  <span className={labelCls}>Recruiter Names</span>
                  <div className="mt-1 flex gap-2">
                    <input
                      type="text"
                      value={recruiterDrafts[idx] || ''}
                      onChange={(e) =>
                        setRecruiterDrafts((prev) => ({ ...prev, [idx]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addRecruiter(idx);
                        }
                      }}
                      placeholder="Type recruiter name (e.g. TCS, Zoho) and click Add"
                      className={`${inputCls} mt-0`}
                    />
                    <button
                      type="button"
                      onClick={() => addRecruiter(idx)}
                      className="shrink-0 rounded-xl bg-brand-900 px-4 py-2 text-xs font-bold text-white hover:bg-brand-800 cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                  {pl.recruiters.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {pl.recruiters.map((r) => (
                        <span
                          key={r}
                          className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-900"
                        >
                          {r}
                          <button
                            type="button"
                            onClick={() => removeRecruiter(idx, r)}
                            className="text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <label className={labelCls}>
                  Additional Placement Information
                  <textarea
                    rows={2}
                    value={pl.additionalInfo}
                    onChange={(e) => updatePlacement(idx, 'additionalInfo', e.target.value)}
                    placeholder="Additional notes, AICTE stats, etc."
                    className={inputCls}
                  />
                </label>
              </div>
            ))
          )}
        </div>
      )}

      {/* Section E – Transportation (Multiple Records) */}
      {activeTab === 'transport' && (
        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-extrabold text-brand-900">
                Section E – Transportation ({form.transport.length})
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Add nearby Bus Stops, Bus Stands, Railway Stations, and Airports with approximate distance indicator.
              </p>
            </div>
            <button
              type="button"
              onClick={addTransport}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-brand-800 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Transport Location</span>
            </button>
          </div>

          {form.transport.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 px-6 py-10 text-center text-xs text-slate-500">
              No transport locations added yet.
            </div>
          ) : (
            form.transport.map((tr, idx) => (
              <div
                key={tr.id || idx}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-brand-800">
                    Location #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeTransport(idx)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <label className={labelCls}>
                    Transport Type
                    <select
                      value={tr.type}
                      onChange={(e) => updateTransport(idx, 'type', e.target.value)}
                      className={inputCls}
                    >
                      {TRANSPORT_TYPES.map((tt) => (
                        <option key={tt} value={tt}>{tt}</option>
                      ))}
                    </select>
                  </label>
                  <label className={labelCls}>
                    Location Name
                    <input
                      type="text"
                      value={tr.name}
                      onChange={(e) => updateTransport(idx, 'name', e.target.value)}
                      placeholder="e.g. Trichy Central Bus Stand"
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    Distance (KM)
                    <input
                      type="text"
                      value={tr.distanceKm}
                      onChange={(e) => updateTransport(idx, 'distanceKm', e.target.value)}
                      placeholder="e.g. 20"
                      className={inputCls}
                    />
                  </label>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(tr.isApproximate)}
                    onChange={(e) => updateTransport(idx, 'isApproximate', e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-brand-900"
                  />
                  <span>Approximate distance (~ km)</span>
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className={labelCls}>
                    Address
                    <input
                      type="text"
                      value={tr.address}
                      onChange={(e) => updateTransport(idx, 'address', e.target.value)}
                      placeholder="Optional address"
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    Google Maps URL
                    <input
                      type="url"
                      value={tr.googleMapsUrl}
                      onChange={(e) => updateTransport(idx, 'googleMapsUrl', e.target.value)}
                      placeholder="https://maps.google.com/?q=..."
                      className={inputCls}
                    />
                  </label>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Section F – Medical Facilities (Multiple Records) */}
      {activeTab === 'medical' && (
        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-extrabold text-brand-900">
                Section F – Medical Facilities ({form.medicalFacilities.length})
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Add on-campus health centres or nearby multi-speciality hospitals.
              </p>
            </div>
            <button
              type="button"
              onClick={addMedical}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-brand-800 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Hospital</span>
            </button>
          </div>

          {form.medicalFacilities.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 px-6 py-10 text-center text-xs text-slate-500">
              No medical facilities added yet.
            </div>
          ) : (
            form.medicalFacilities.map((med, idx) => (
              <div
                key={med.id || idx}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-brand-800">
                    Hospital #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeMedical(idx)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <label className={labelCls}>
                    Hospital Name
                    <input
                      type="text"
                      value={med.name}
                      onChange={(e) => updateMedical(idx, 'name', e.target.value)}
                      placeholder="Hospital name"
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    Hospital Type
                    <input
                      type="text"
                      value={med.type}
                      onChange={(e) => updateMedical(idx, 'type', e.target.value)}
                      placeholder="e.g. Teaching Hospital"
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    Campus Hospital
                    <select
                      value={med.isCampusHospital ? 'Yes' : 'No'}
                      onChange={(e) =>
                        updateMedical(idx, 'isCampusHospital', e.target.value === 'Yes')
                      }
                      className={inputCls}
                    >
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <label className={labelCls}>
                    Bed Count
                    <input
                      type="text"
                      value={med.bedCount}
                      onChange={(e) => updateMedical(idx, 'bedCount', e.target.value)}
                      placeholder="Leave blank if unavailable"
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    Distance (KM)
                    <input
                      type="text"
                      value={med.distanceKm}
                      onChange={(e) => updateMedical(idx, 'distanceKm', e.target.value)}
                      placeholder="e.g. 0 or 2.5"
                      className={inputCls}
                    />
                  </label>
                  <label className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(med.isApproximate)}
                      onChange={(e) => updateMedical(idx, 'isApproximate', e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-brand-900"
                    />
                    <span>Approximate (~ km)</span>
                  </label>
                </div>

                <label className={labelCls}>
                  Address
                  <input
                    type="text"
                    value={med.address}
                    onChange={(e) => updateMedical(idx, 'address', e.target.value)}
                    placeholder="Hospital address"
                    className={inputCls}
                  />
                </label>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className={labelCls}>
                    Contact Number
                    <input
                      type="text"
                      value={med.phone}
                      onChange={(e) => updateMedical(idx, 'phone', e.target.value)}
                      placeholder="Phone number"
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    Website
                    <input
                      type="url"
                      value={med.website}
                      onChange={(e) => updateMedical(idx, 'website', e.target.value)}
                      placeholder="https://..."
                      className={inputCls}
                    />
                  </label>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </form>
  );
}
