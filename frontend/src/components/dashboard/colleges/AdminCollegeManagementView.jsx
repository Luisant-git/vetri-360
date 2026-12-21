import { useMemo, useState } from 'react';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Plus,
  Search,
  SquarePen,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { useToast } from '../../../context/ToastContext';
import {
  classifyCollegeOwnership,
  COLLEGE_DISTRICTS,
  COLLEGE_TYPES,
  INITIAL_COLLEGES,
} from '../../../data/collegeManagementData';
import CollegeDetailView from './CollegeDetailView';
import CollegeFormView from './CollegeFormView';
import CollegeImportWizard from './CollegeImportWizard';
import CollegeSummaryCards from './CollegeSummaryCards';

const PAGE_SIZE = 10;

export default function AdminCollegeManagementView() {
  const { showToast } = useToast();
  const [colleges, setColleges] = useState(INITIAL_COLLEGES);
  const [view, setView] = useState('list'); // 'list' | 'detail' | 'form' | 'import'
  const [formMode, setFormMode] = useState('add'); // 'add' | 'edit'
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  // Dynamic districts list includes imported districts too
  const districtOptions = useMemo(() => {
    const set = new Set(COLLEGE_DISTRICTS);
    colleges.forEach((c) => {
      if (c.district) set.add(c.district);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [colleges]);

  const filteredColleges = useMemo(() => {
    const q = search.trim().toLowerCase();
    return colleges.filter((col) => {
      if (districtFilter !== 'All' && col.district !== districtFilter) return false;
      if (typeFilter === 'Government') {
        if (classifyCollegeOwnership(col) !== 'Government') return false;
      } else if (typeFilter === 'Private') {
        if (classifyCollegeOwnership(col) !== 'Private') return false;
      } else if (
        typeFilter !== 'All' &&
        !String(col.type || '').toLowerCase().includes(typeFilter.toLowerCase())
      ) {
        return false;
      }
      if (statusFilter !== 'All' && (col.status || 'Active') !== statusFilter) return false;
      if (!q) return true;
      return (
        col.id.toLowerCase().includes(q) ||
        col.name.toLowerCase().includes(q) ||
        (col.district || '').toLowerCase().includes(q) ||
        (col.affiliation || '').toLowerCase().includes(q) ||
        (col.contact?.email || '').toLowerCase().includes(q)
      );
    });
  }, [colleges, search, districtFilter, typeFilter, statusFilter]);

  const activeCard = useMemo(() => {
    if (statusFilter === 'Active' && typeFilter === 'All') return 'active';
    if (statusFilter === 'Inactive' && typeFilter === 'All') return 'inactive';
    if (typeFilter === 'Government' && statusFilter === 'All') return 'government';
    if (typeFilter === 'Private' && statusFilter === 'All') return 'private';
    return 'all';
  }, [statusFilter, typeFilter]);

  const handleSelectCard = (cardId) => {
    setPage(1);
    if (cardId === 'all') {
      setStatusFilter('All');
      setTypeFilter('All');
    } else if (cardId === 'active') {
      setStatusFilter('Active');
      setTypeFilter('All');
    } else if (cardId === 'inactive') {
      setStatusFilter('Inactive');
      setTypeFilter('All');
    } else if (cardId === 'government') {
      setTypeFilter('Government');
      setStatusFilter('All');
    } else if (cardId === 'private') {
      setTypeFilter('Private');
      setStatusFilter('All');
    }
  };

  const totalPages = Math.max(1, Math.ceil(filteredColleges.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedColleges = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredColleges.slice(start, start + PAGE_SIZE);
  }, [filteredColleges, safePage]);

  const handleOpenAdd = () => {
    setFormMode('add');
    setSelectedCollege(null);
    setView('form');
  };

  const handleOpenEdit = (college) => {
    setFormMode('edit');
    setSelectedCollege(college);
    setView('form');
  };

  const handleOpenDetail = (college) => {
    setSelectedCollege(college);
    setView('detail');
  };

  const handleSaveCollege = (saved) => {
    if (formMode === 'edit') {
      setColleges((prev) =>
        prev.map((c) => (c.id === saved.id ? { ...c, ...saved } : c)),
      );
      setSelectedCollege(saved);
      showToast(`Updated ${saved.name} (${saved.id})`);
      setView('detail');
    } else {
      const exists = colleges.some(
        (c) => c.id.toLowerCase() === saved.id.toLowerCase(),
      );
      if (exists) {
        showToast(`College ID ${saved.id} already exists.`, 'error');
        return;
      }
      setColleges((prev) => [saved, ...prev]);
      setPage(1);
      showToast(`Added ${saved.name} (${saved.id})`);
      setView('list');
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setColleges((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    showToast(`Deleted ${deleteTarget.name} (${deleteTarget.id})`);
    setDeleteTarget(null);
  };

  const handleCompleteImport = (importableRows) => {
    const newEntries = importableRows
      .filter(
        (row) => !colleges.some((c) => c.id.toLowerCase() === row.id.toLowerCase()),
      )
      .map((row) => ({
        id: row.id,
        name: row.name,
        type: row.type || 'Private',
        affiliation: row.affiliation || '',
        collegeGroup: row.collegeGroup || '',
        district: row.district || '',
        state: row.state || 'Tamil Nadu',
        status: 'Active',
        description: row.description || '',
        contact: {
          email: row.email || '',
          phone: row.phone || '',
          altPhone: '',
          website: row.website || '',
          address: row.address || '',
          city: '',
          district: row.district || '',
          state: row.state || 'Tamil Nadu',
          pincode: row.pincode || '',
          latitude: row.latitude || '',
          longitude: row.longitude || '',
          googleMapsUrl: row.googleMapsUrl || '',
        },
        accreditation: {
          tneaCodeStatus:
            row.tneaCode && !/^n\/?a\b/i.test(row.tneaCode)
              ? 'Available'
              : row.tneaCode && /^n\/?a\b/i.test(row.tneaCode)
                ? 'Not Applicable'
                : 'Not Available',
          tneaCode: row.tneaCode && !/^n\/?a\b/i.test(row.tneaCode) ? row.tneaCode : '',
          naacStatus: row.naacGrade ? 'Available' : 'Not Available',
          naacGrade: row.naacGrade || '',
          naacAccreditationStatus: '',
          nirfStatus: row.nirfRanking ? 'Available' : 'Not Available',
          nirfRanking: row.nirfRanking || '',
          nbaStatus:
            row.nbaAccreditation && !/^n\/?a\b/i.test(row.nbaAccreditation)
              ? 'Available'
              : row.nbaAccreditation && /^n\/?a\b/i.test(row.nbaAccreditation)
                ? 'Not Applicable'
                : 'Not Available',
          nbaAccreditationStatus:
            row.nbaAccreditation && !/^n\/?a\b/i.test(row.nbaAccreditation)
              ? row.nbaAccreditation
              : '',
          otherStatus: 'Not Available',
          otherDetails: '',
        },
        placements: Array.isArray(row.placements) ? row.placements : [],
        transport: Array.isArray(row.transport) ? row.transport : [],
        medicalFacilities: Array.isArray(row.medicalFacilities) ? row.medicalFacilities : [],
        relatedModules: {
          coursesCount: null,
          coursesHighlight: '',
          feesSummary: '',
          hostelAvailability: row.campusHostel || '',
          nearbyPgCount: typeof row.nearbyPgCount === 'number' ? row.nearbyPgCount : null,
          nearbyPgs: Array.isArray(row.nearbyPgs) ? row.nearbyPgs : [],
        },
      }));
    if (newEntries.length > 0) {
      setColleges((prev) => [...newEntries, ...prev]);
      showToast(`Imported ${newEntries.length} college(s).`);
    }
  };

  const hasFilters = Boolean(
    search || districtFilter !== 'All' || typeFilter !== 'All' || statusFilter !== 'All',
  );

  // Sub-views
  if (view === 'detail' && selectedCollege) {
    return (
      <CollegeDetailView
        college={selectedCollege}
        onBack={() => setView('list')}
        onEdit={handleOpenEdit}
      />
    );
  }

  if (view === 'form') {
    return (
      <CollegeFormView
        mode={formMode}
        initialCollege={selectedCollege}
        existingIds={colleges.map((c) => c.id)}
        onCancel={() => setView(formMode === 'edit' && selectedCollege ? 'detail' : 'list')}
        onSave={handleSaveCollege}
      />
    );
  }

  if (view === 'import') {
    return (
      <CollegeImportWizard
        existingColleges={colleges}
        onCancel={() => setView('list')}
        onComplete={handleCompleteImport}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Clean Unboxed Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pt-1">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-brand-900">
            College Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Directory of colleges, accreditation, placements, transport, and medical details.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setView('import')}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-900 cursor-pointer"
          >
            <UploadCloud className="h-4 w-4 text-brand-700" />
            <span>Import CSV</span>
          </button>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-accent-500 px-4 text-xs font-bold text-white shadow-xs transition hover:bg-accent-600 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add College</span>
          </button>
        </div>
      </div>

      {/* Clickable Summary KPI Cards */}
      <CollegeSummaryCards
        colleges={colleges}
        activeCard={activeCard}
        onSelectCard={handleSelectCard}
      />

      {/* Main Directory Surface */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, ID, district..."
              className="h-9.5 w-full rounded-xl bg-slate-50 pl-9.5 pr-8 text-xs font-medium text-slate-900 ring-1 ring-slate-200/80 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-brand-500/30"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by district"
              value={districtFilter}
              onChange={(e) => {
                setDistrictFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 rounded-xl bg-slate-50 px-3 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/80 outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-500/30"
            >
              <option value="All">All Districts</option>
              {districtOptions.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by college type"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 rounded-xl bg-slate-50 px-3 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/80 outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-500/30"
            >
              <option value="All">All Types</option>
              {COLLEGE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 rounded-xl bg-slate-50 px-3 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/80 outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-500/30"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setDistrictFilter('All');
                  setTypeFilter('All');
                  setStatusFilter('All');
                  setPage(1);
                }}
                className="h-9 rounded-xl px-2.5 text-xs font-bold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Empty State */}
        {filteredColleges.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 text-slate-400">
              <Building2 className="h-6 w-6" />
            </div>
            <p className="mt-3 font-display text-base font-bold text-slate-800">
              {colleges.length === 0 ? 'No colleges added yet' : 'No matching colleges'}
            </p>
            <p className="mx-auto mt-1 max-w-sm text-xs text-slate-500">
              {colleges.length === 0
                ? 'Import a CSV file or click Add College to start building the directory.'
                : 'Try adjusting your search query or clearing the filters.'}
            </p>
            {colleges.length === 0 && (
              <div className="mt-5 flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setView('import')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <UploadCloud className="h-3.5 w-3.5" />
                  <span>Import CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenAdd}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-900 px-4 text-xs font-bold text-white hover:bg-brand-800 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add College</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 pl-5 pr-3">ID</th>
                    <th className="px-3 py-3">College</th>
                    <th className="px-3 py-3">District</th>
                    <th className="px-3 py-3">Type</th>
                    <th className="px-3 py-3">Contact</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {pagedColleges.map((col) => {
                    const isActive = (col.status || 'Active') === 'Active';
                    const email = col.contact?.email;
                    const phone = col.contact?.phone;
                    return (
                      <tr
                        key={col.id}
                        className="group transition-colors hover:bg-slate-50/80"
                      >
                        <td className="py-3.5 pl-5 pr-3 font-mono text-[11px] font-bold text-brand-700 whitespace-nowrap">
                          {col.id}
                        </td>
                        <td className="max-w-[300px] px-3 py-3.5">
                          <button
                            type="button"
                            onClick={() => handleOpenDetail(col)}
                            title={col.name}
                            className="block max-w-full truncate text-left text-[13px] font-bold text-slate-900 transition hover:text-brand-700 cursor-pointer"
                          >
                            {col.name}
                          </button>
                          {col.affiliation && (
                            <div className="mt-0.5 truncate text-[11px] text-slate-500">
                              {col.affiliation}
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-3.5 font-medium text-slate-700 whitespace-nowrap">
                          {col.district || '—'}
                        </td>
                        <td className="max-w-[190px] px-3 py-3.5">
                          <span
                            title={col.type || 'Not Available'}
                            className="inline-block max-w-full truncate rounded-full bg-brand-50/90 px-2.5 py-0.5 text-[11px] font-semibold text-brand-800 align-middle"
                          >
                            {col.type || '—'}
                          </span>
                        </td>
                        <td className="max-w-[200px] px-3 py-3.5">
                          {email || phone ? (
                            <div className="space-y-0.5">
                              {email && (
                                <div className="truncate text-[12px] text-slate-700" title={email}>
                                  {email}
                                </div>
                              )}
                              {phone && (
                                <div className="text-[11px] text-slate-500">{phone}</div>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-3 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[11px] font-bold ${
                              isActive ? 'text-emerald-700' : 'text-slate-500'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isActive ? 'bg-emerald-500' : 'bg-slate-400'
                              }`}
                            />
                            {isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => handleOpenDetail(col)}
                              title="View profile"
                              aria-label={`View ${col.name}`}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-brand-50 hover:text-brand-800 cursor-pointer"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(col)}
                              title="Edit college"
                              aria-label={`Edit ${col.name}`}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                            >
                              <SquarePen className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(col)}
                              title="Delete college"
                              aria-label={`Delete ${col.name}`}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Clean Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-xs">
              <span className="text-slate-500">
                Showing{' '}
                <strong className="text-slate-800">
                  {(safePage - 1) * PAGE_SIZE + 1}–
                  {Math.min(safePage * PAGE_SIZE, filteredColleges.length)}
                </strong>{' '}
                of <strong className="text-slate-800">{filteredColleges.length}</strong> colleges
              </span>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Prev</span>
                </button>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete college"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-extrabold text-brand-900">
                  Delete College
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Do you want to remove{' '}
                  <strong className="text-brand-900">
                    {deleteTarget.name} ({deleteTarget.id})
                  </strong>{' '}
                  from the directory?
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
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
