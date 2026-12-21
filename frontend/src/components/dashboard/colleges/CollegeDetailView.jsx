import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  BedDouble,
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  ExternalLink,
  Globe,
  Hospital,
  IndianRupee,
  Mail,
  MapPin,
  Phone,
  Plane,
  SquarePen,
  Train,
} from 'lucide-react';
import { formatDistance } from './AvailabilityBadge';

function FieldValue({ value }) {
  if (value === null || value === undefined || String(value).trim() === '') {
    return <span className="font-normal text-slate-400">Not Available</span>;
  }
  return <span className="font-semibold text-slate-900">{value}</span>;
}

function StatusText({ status = 'Not Available', value = '' }) {
  if (status === 'Available' && value) {
    return <span className="font-semibold text-slate-900">{value}</span>;
  }
  if (status === 'Not Applicable') {
    return (
      <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
        Not Applicable (N/A)
      </span>
    );
  }
  return <span className="font-normal text-slate-400">Not Available</span>;
}

function DetailRow({ label, children }) {
  return (
    <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4">
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="text-sm break-words sm:col-span-2">{children}</dd>
    </div>
  );
}

function TransportIcon({ type }) {
  if (type === 'Airport') return <Plane className="h-4 w-4 text-brand-700" />;
  if (type === 'Railway Station') return <Train className="h-4 w-4 text-brand-700" />;
  return <Bus className="h-4 w-4 text-brand-700" />;
}

export default function CollegeDetailView({ college, onBack, onEdit }) {
  const [activeTab, setActiveTab] = useState('overview');

  if (!college) return null;

  const contact = college.contact || {};
  const acc = college.accreditation || {};
  const placements = Array.isArray(college.placements) ? college.placements : [];
  const transport = Array.isArray(college.transport) ? college.transport : [];
  const medical = Array.isArray(college.medicalFacilities) ? college.medicalFacilities : [];
  const related = college.relatedModules || {};
  const isActive = (college.status || 'Active') === 'Active';

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'placements', label: 'Placements', count: placements.length },
    { id: 'campus', label: 'Transport & Medical', count: transport.length + medical.length },
    { id: 'related', label: 'Courses, Fees & Hostel' },
  ];

  return (
    <div className="space-y-5">
      {/* Clean Neat Profile Header */}
      <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-start gap-3.5">
            <button
              type="button"
              onClick={onBack}
              className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-brand-50 hover:text-brand-900 cursor-pointer"
              aria-label="Back to college list"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-md bg-brand-900 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                  {college.id}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isActive ? 'bg-emerald-500' : 'bg-slate-400'
                    }`}
                  />
                  {isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <h1 className="mt-2.5 font-display text-xl font-extrabold leading-snug tracking-tight text-brand-900 sm:text-2xl">
                {college.name}
              </h1>

              {college.type && (
                <p className="mt-1 text-xs font-medium text-slate-500">
                  {college.type}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>{[college.district, college.state].filter(Boolean).join(', ') || 'Not Available'}</span>
                </span>
                {college.affiliation && (
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{college.affiliation}</span>
                  </span>
                )}
                {contact.website && (
                  <a
                    href={contact.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5 shrink-0" />
                    <span>{contact.website.replace(/^https?:\/\//i, '').replace(/\/$/, '')}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onEdit(college)}
            className="inline-flex h-9.5 shrink-0 items-center gap-1.5 rounded-xl bg-accent-500 px-4 text-xs font-bold text-white shadow-xs transition hover:bg-accent-600 cursor-pointer"
          >
            <SquarePen className="h-4 w-4" />
            <span>Edit College</span>
          </button>
        </div>
      </div>

      {/* Clean Underline Tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-slate-200">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                active
                  ? 'border-brand-900 text-brand-900'
                  : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800'
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active ? 'bg-brand-900 text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview (Sections 1, 2, 3) */}
      {activeTab === 'overview' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white divide-y divide-slate-100">
          {/* 1. Basic Overview */}
          <section className="px-6 py-5">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand-900">
              <Building2 className="h-4 w-4 text-accent-500" />
              <h2>1. Overview</h2>
            </div>
            <dl className="mt-3 divide-y divide-slate-100">
              <DetailRow label="College ID">
                <span className="font-mono font-bold text-brand-900">{college.id}</span>
              </DetailRow>
              <DetailRow label="College Type">
                <FieldValue value={college.type} />
              </DetailRow>
              <DetailRow label="Affiliation / University">
                <FieldValue value={college.affiliation} />
              </DetailRow>
              <DetailRow label="College Group">
                <FieldValue value={college.collegeGroup} />
              </DetailRow>
              <DetailRow label="District / State">
                <FieldValue
                  value={[college.district, college.state].filter(Boolean).join(', ')}
                />
              </DetailRow>
              <DetailRow label="Description">
                {college.description ? (
                  <p className="leading-relaxed text-slate-700">{college.description}</p>
                ) : (
                  <span className="font-normal text-slate-400">Not Available</span>
                )}
              </DetailRow>
            </dl>
          </section>

          {/* 2. Contact & Location */}
          <section className="px-6 py-5">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand-900">
              <MapPin className="h-4 w-4 text-accent-500" />
              <h2>2. Contact &amp; Location</h2>
            </div>
            <dl className="mt-3 divide-y divide-slate-100">
              <DetailRow label="Official Email">
                {contact.email ? (
                  <a
                    href={`mailto:${contact.email}`}
                    className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    {contact.email}
                  </a>
                ) : (
                  <span className="font-normal text-slate-400">Not Available</span>
                )}
              </DetailRow>
              <DetailRow label="Contact Number">
                {contact.phone ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    {contact.phone}
                  </span>
                ) : (
                  <span className="font-normal text-slate-400">Not Available</span>
                )}
              </DetailRow>
              <DetailRow label="Alternative Contact">
                <FieldValue value={contact.altPhone} />
              </DetailRow>
              <DetailRow label="Official Website">
                {contact.website ? (
                  <a
                    href={contact.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5 shrink-0" />
                    {contact.website}
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                ) : (
                  <span className="font-normal text-slate-400">Not Available</span>
                )}
              </DetailRow>
              <DetailRow label="Address">
                <FieldValue
                  value={[
                    contact.address,
                    contact.city,
                    contact.district || college.district,
                    contact.state || college.state,
                    contact.pincode,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                />
              </DetailRow>
              <DetailRow label="Coordinates &amp; Map">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="text-slate-700">
                    {contact.latitude || contact.longitude ? (
                      `${contact.latitude || 'N/A'}, ${contact.longitude || 'N/A'}`
                    ) : (
                      <span className="text-slate-400">Not Available</span>
                    )}
                  </span>
                  {contact.googleMapsUrl && (
                    <a
                      href={contact.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"
                    >
                      Open Google Maps
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </DetailRow>
            </dl>
          </section>

          {/* 3. Accreditation & Rankings */}
          <section className="px-6 py-5">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand-900">
              <Award className="h-4 w-4 text-accent-500" />
              <h2>3. Accreditation &amp; Rankings</h2>
            </div>
            <dl className="mt-3 divide-y divide-slate-100">
              <DetailRow label="TNEA Code">
                <StatusText status={acc.tneaCodeStatus} value={acc.tneaCode} />
              </DetailRow>
              <DetailRow label="NAAC Grade &amp; Status">
                <StatusText
                  status={acc.naacStatus}
                  value={[acc.naacGrade, acc.naacAccreditationStatus].filter(Boolean).join(' · ')}
                />
              </DetailRow>
              <DetailRow label="NIRF Ranking">
                <StatusText status={acc.nirfStatus} value={acc.nirfRanking} />
              </DetailRow>
              <DetailRow label="NBA Accreditation">
                <StatusText status={acc.nbaStatus} value={acc.nbaAccreditationStatus} />
              </DetailRow>
              <DetailRow label="Other Accreditation">
                <StatusText status={acc.otherStatus} value={acc.otherDetails} />
              </DetailRow>
            </dl>
          </section>
        </div>
      )}

      {/* Tab 2: Placements (Section 4) */}
      {activeTab === 'placements' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand-900">
              <Briefcase className="h-4 w-4 text-accent-500" />
              <h2>4. Placement ({placements.length})</h2>
            </div>
          </div>

          {placements.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
                <Briefcase className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-bold text-slate-800">
                No placement records yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Click Edit College to add academic-year placement details and recruiters.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {placements.map((p, idx) => (
                <div key={p.id || idx} className="px-6 py-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {p.programme || 'Programme: Not Available'}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Academic Year: {p.academicYear || 'Not Available'}
                        {p.batch ? ` · Batch: ${p.batch}` : ''}
                      </p>
                    </div>
                    {p.source && (
                      <span className="text-[11px] font-medium text-slate-500">
                        Source: {p.source}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-x-6 gap-y-3 border-y border-slate-100 py-3 sm:grid-cols-3 lg:grid-cols-6 text-xs">
                    {[
                      ['Highest', p.highestPackage],
                      ['Average', p.averagePackage],
                      ['Median', p.medianPackage],
                      ['Placement %', p.placementPercentage],
                      ['Recruiters', p.recruiterCount],
                      ['Opportunities', p.opportunities],
                    ].map(([lbl, val]) => (
                      <div key={lbl}>
                        <div className="text-[11px] text-slate-500">{lbl}</div>
                        <div className="mt-0.5 text-sm">
                          <FieldValue value={val} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {Array.isArray(p.recruiters) && p.recruiters.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {p.recruiters.map((name) => (
                        <span
                          key={name}
                          className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-800"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  )}

                  {p.additionalInfo && (
                    <p className="text-xs text-slate-600">{p.additionalInfo}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Transport & Medical (Sections 5 & 6) */}
      {activeTab === 'campus' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white divide-y divide-slate-100">
          {/* 5. Transportation */}
          <section className="px-6 py-5">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand-900">
              <Bus className="h-4 w-4 text-accent-500" />
              <h2>5. Transportation ({transport.length})</h2>
            </div>
            {transport.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">
                No transportation details available. Click Edit College to add nearby stops, stations, or airports.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100">
                {transport.map((t, idx) => (
                  <li
                    key={t.id || idx}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50">
                        <TransportIcon type={t.type} />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-slate-900">{t.name}</div>
                        <div className="text-xs text-slate-500">
                          {t.type}
                          {t.address ? ` · ${t.address}` : ''}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-brand-900">
                        {formatDistance(t.distanceKm, t.isApproximate)}
                      </span>
                      {t.googleMapsUrl && (
                        <a
                          href={t.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"
                        >
                          Map <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 6. Medical Facilities */}
          <section className="px-6 py-5">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand-900">
              <Hospital className="h-4 w-4 text-accent-500" />
              <h2>6. Medical Facilities ({medical.length})</h2>
            </div>
            {medical.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">
                No medical facility records available. Click Edit College to add campus or nearby hospitals.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100">
                {medical.map((m, idx) => (
                  <li
                    key={m.id || idx}
                    className="flex flex-wrap items-start justify-between gap-3 py-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">{m.name}</span>
                        {m.isCampusHospital && (
                          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            On Campus
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {[
                          m.type,
                          m.bedCount ? `${m.bedCount} beds` : '',
                          m.phone,
                        ]
                          .filter(Boolean)
                          .join(' · ') || 'Details not available'}
                      </div>
                      {m.address && (
                        <div className="mt-0.5 text-xs text-slate-500">{m.address}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-brand-900">
                        {formatDistance(m.distanceKm, m.isApproximate)}
                      </span>
                      {m.website && (
                        <a
                          href={m.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"
                        >
                          Website <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {/* Tab 4: Related Modules (Sections 7, 8, 9) */}
      {activeTab === 'related' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white divide-y divide-slate-100">
          <section className="px-6 py-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand-900">
                <BookOpen className="h-4 w-4 text-accent-500" />
                <h2>7. Courses</h2>
              </div>
              <span className="text-[11px] font-semibold text-slate-500">
                Managed in Course Management Module
              </span>
            </div>
            <dl className="mt-3 divide-y divide-slate-100">
              <DetailRow label="Offered Courses Count">
                <FieldValue
                  value={
                    related.coursesCount !== undefined && related.coursesCount !== null
                      ? `${related.coursesCount} courses`
                      : ''
                  }
                />
              </DetailRow>
              <DetailRow label="Course Highlights">
                <FieldValue value={related.coursesHighlight} />
              </DetailRow>
            </dl>
          </section>

          <section className="px-6 py-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand-900">
                <IndianRupee className="h-4 w-4 text-accent-500" />
                <h2>8. Fees</h2>
              </div>
              <span className="text-[11px] font-semibold text-slate-500">
                Managed in College Fees Module
              </span>
            </div>
            <dl className="mt-3">
              <DetailRow label="Fee Structure Summary">
                <FieldValue value={related.feesSummary} />
              </DetailRow>
            </dl>
          </section>

          <section className="px-6 py-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-brand-900">
                <BedDouble className="h-4 w-4 text-accent-500" />
                <h2>9. Hostel &amp; Accommodation</h2>
              </div>
              <span className="text-[11px] font-semibold text-slate-500">
                Managed in Hostels &amp; PG Module
              </span>
            </div>
            <dl className="mt-3 divide-y divide-slate-100">
              <DetailRow label="On-Campus Hostel">
                <FieldValue value={related.hostelAvailability} />
              </DetailRow>
              <DetailRow label="Nearby Private PGs / Hostels">
                <FieldValue
                  value={
                    related.nearbyPgCount !== undefined && related.nearbyPgCount !== null
                      ? `${related.nearbyPgCount} listed nearby`
                      : ''
                  }
                />
              </DetailRow>
            </dl>
            {Array.isArray(related.nearbyPgs) && related.nearbyPgs.length > 0 && (
              <ul className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
                {related.nearbyPgs.map((pg, idx) => (
                  <li
                    key={`${pg.name}-${idx}`}
                    className="flex flex-wrap items-start justify-between gap-3 py-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-slate-900">{pg.name}</div>
                      {pg.address && (
                        <div className="mt-0.5 text-slate-500">{pg.address}</div>
                      )}
                      {pg.phone && (
                        <div className="mt-0.5 font-medium text-slate-700">{pg.phone}</div>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      {pg.distance && pg.distance !== '—' && (
                        <span className="font-bold text-brand-900">{pg.distance}</span>
                      )}
                      {pg.mapUrl && (
                        <a
                          href={pg.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-brand-700 hover:underline"
                        >
                          Map <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
