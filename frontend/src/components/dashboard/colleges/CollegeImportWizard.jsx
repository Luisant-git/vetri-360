import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileWarning,
  Info,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  autoMapColumns,
  buildPreviewRowsFromCsv,
  computeImportSummary,
  formatFileSize,
  generateSampleCsvTemplate,
  MOCK_AUTO_COLUMN_MAP,
  MOCK_IMPORT_PREVIEW_ROWS,
  MOCK_IMPORT_SOURCE_COLUMNS,
  parseCsvText,
  VETRI_IMPORT_FIELDS,
} from '../../../data/collegeManagementData';

const STEPS = [
  { id: 1, title: 'Upload File' },
  { id: 2, title: 'Column Mapping' },
  { id: 3, title: 'Data Preview' },
  { id: 4, title: 'Import Summary' },
];

const STATUS_STYLES = {
  Valid: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Warning: 'bg-amber-50 text-amber-700 ring-amber-200',
  Duplicate: 'bg-orange-50 text-orange-700 ring-orange-200',
  Error: 'bg-red-50 text-red-700 ring-red-200',
};

export default function CollegeImportWizard({ existingColleges = [], onCancel, onComplete }) {
  const fileInputRef = useRef(null);
  const [step, setStep] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [isSampleMode, setIsSampleMode] = useState(false);
  const [sourceColumns, setSourceColumns] = useState([]);
  const [rawRows, setRawRows] = useState([]);
  const [columnMap, setColumnMap] = useState({});
  const [previewFilter, setPreviewFilter] = useState('All');
  const [completedSnapshot, setCompletedSnapshot] = useState(null);

  const existingIds = useMemo(
    () => new Set(existingColleges.map((c) => c.id.toLowerCase())),
    [existingColleges],
  );

  // Dynamically validate real CSV rows (or mock sample rows) against the live list
  const previewRows = useMemo(() => {
    if (isSampleMode) {
      return MOCK_IMPORT_PREVIEW_ROWS.map((row) => {
        if (row.status === 'Error') return row;
        if (existingIds.has(row.id.toLowerCase())) {
          return {
            ...row,
            status: 'Duplicate',
            errors: [`Duplicate College ID: ${row.id} already exists.`],
          };
        }
        return row;
      });
    }
    return buildPreviewRowsFromCsv(rawRows, columnMap, existingIds);
  }, [isSampleMode, rawRows, columnMap, existingIds]);

  const summary = useMemo(() => computeImportSummary(previewRows), [previewRows]);

  const filteredPreviewRows = useMemo(() => {
    if (previewFilter === 'All') return previewRows;
    return previewRows.filter((r) => r.status === previewFilter);
  }, [previewRows, previewFilter]);

  const activeColumns = isSampleMode ? MOCK_IMPORT_SOURCE_COLUMNS : sourceColumns;

  const missingRequiredFields = useMemo(() => {
    const mappedKeys = new Set(Object.values(columnMap).filter(Boolean));
    return VETRI_IMPORT_FIELDS.filter((f) => f.required && !mappedKeys.has(f.key));
  }, [columnMap]);

  const unmappedColumns = useMemo(
    () => activeColumns.filter((col) => !columnMap[col]),
    [activeColumns, columnMap],
  );

  const validateAndAcceptFile = (file) => {
    setUploadError('');
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (ext === 'doc' || ext === 'docx') {
      setUploadError(
        'Word documents (.doc / .docx) contain unstructured layouts and are not supported for automatic import yet. Please upload a .csv file.',
      );
      return;
    }
    if (ext === 'xlsx' || ext === 'xls') {
      setUploadError(
        'Direct browser-side parsing currently supports .csv files only. Please save/export your Excel file as CSV (.csv) and upload it here.',
      );
      return;
    }
    if (ext !== 'csv') {
      setUploadError('Unsupported file format. Please upload a CSV (.csv) file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = String(e.target?.result ?? '');
      const { headers, rows } = parseCsvText(content);
      if (headers.length === 0 || rows.length === 0) {
        setUploadError('The uploaded CSV file appears to be empty or has no data rows.');
        setSelectedFile(null);
        return;
      }
      setIsSampleMode(false);
      setSourceColumns(headers);
      setRawRows(rows);
      setColumnMap(autoMapColumns(headers));
      setSelectedFile({
        name: file.name,
        size: file.size,
        type: 'CSV',
        rowCount: rows.length,
      });
    };
    reader.onerror = () => {
      setUploadError('Could not read the selected file. Please try again.');
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleLoadSampleFile = () => {
    setUploadError('');
    setIsSampleMode(true);
    setSourceColumns(MOCK_IMPORT_SOURCE_COLUMNS);
    setRawRows([]);
    setColumnMap(MOCK_AUTO_COLUMN_MAP);
    setSelectedFile({
      name: 'vetri360_colleges_2026_27_sample.csv',
      size: 24800,
      type: 'CSV (Sample)',
      rowCount: MOCK_IMPORT_PREVIEW_ROWS.length,
    });
  };

  const handleDownloadTemplate = () => {
    const csv = generateSampleCsvTemplate();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vetri360_college_import_template.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const failedAndDuplicateRows = useMemo(
    () => previewRows.filter((r) => r.status === 'Error' || r.status === 'Duplicate'),
    [previewRows],
  );

  const handleDownloadFailedReport = (rowsOverride) => {
    const rowsToExport = Array.isArray(rowsOverride) ? rowsOverride : failedAndDuplicateRows;
    if (rowsToExport.length === 0) return;
    const headers = [
      'Row Number',
      'College ID',
      'College Name',
      'District',
      'Email',
      'Phone',
      'Website',
      'Status',
      'Reason / Error Message',
    ];
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const lines = [
      headers.map(escapeCell).join(','),
      ...rowsToExport.map((r) =>
        [
          r.rowNumber,
          r.id,
          r.name,
          r.district,
          r.email,
          r.phone,
          r.website,
          r.status,
          (r.errors || []).join(' | '),
        ]
          .map(escapeCell)
          .join(','),
      ),
    ];
    // Prefix UTF-8 BOM so Excel opens Tamil & special characters cleanly
    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vetri360_failed_colleges_report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSimulateImport = () => {
    const importable = previewRows.filter(
      (r) => r.status === 'Valid' || r.status === 'Warning',
    );
    const failedSnapshot = previewRows.filter(
      (r) => r.status === 'Error' || r.status === 'Duplicate',
    );
    setCompletedSnapshot({
      summary: { ...summary, imported: importable.length },
      failedRows: failedSnapshot,
    });
    setStep(4);
    if (onComplete) {
      onComplete(importable, summary);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl border border-brand-100/80 bg-white px-6 py-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-brand-50 hover:text-brand-900 cursor-pointer"
              aria-label="Back to college list"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <h1 className="font-display text-xl font-extrabold text-brand-900 sm:text-2xl">
                Import Colleges
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">
                Frontend simulation wizard — preview mapping and validation before connecting backend APIs.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2 text-xs font-bold text-brand-900 transition hover:bg-brand-100 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Download Template (.csv)</span>
          </button>
        </div>

        {/* Stepper */}
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STEPS.map((s) => {
            const active = step === s.id;
            const done = step > s.id;
            return (
              <div
                key={s.id}
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-bold ${
                  active
                    ? 'border-brand-900 bg-brand-900 text-white'
                    : done
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-slate-50 text-slate-500'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${
                    active
                      ? 'bg-accent-500 text-white'
                      : done
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white text-slate-500'
                  }`}
                >
                  {done ? '✓' : s.id}
                </span>
                <span className="truncate">{s.title}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 1: Upload File */}
      {step === 1 && (
        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm space-y-5">
          <div className="flex items-start gap-2.5 rounded-xl border border-brand-100 bg-brand-50/60 px-4 py-3 text-xs text-brand-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
            <div>
              <strong>Real CSV import enabled:</strong> Upload a <code>.csv</code> file to parse, map columns, validate, and import directly into the table. (For Excel <code>.xlsx</code> files, export as <code>.csv</code> first. Word <code>.docx</code> files are not supported for automatic import.)
            </div>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              validateAndAcceptFile(e.dataTransfer.files?.[0]);
            }}
            className={`rounded-2xl border-2 border-dashed p-10 text-center transition ${
              isDragging
                ? 'border-accent-500 bg-accent-50/40'
                : 'border-slate-200 bg-slate-50/70 hover:border-brand-300'
            }`}
          >
            <UploadCloud className="mx-auto h-10 w-10 text-brand-700" />
            <p className="mt-3 font-display text-base font-extrabold text-brand-900">
              Drag & drop your Excel or CSV file here
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Or choose a file from your computer, or load the sample preview dataset.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,.doc,.docx"
              className="hidden"
              onChange={(e) => validateAndAcceptFile(e.target.files?.[0])}
            />
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-800 cursor-pointer"
              >
                <FileSpreadsheet className="h-4 w-4" />
                <span>Browse File</span>
              </button>
              <button
                type="button"
                onClick={handleLoadSampleFile}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
              >
                <span>Use Sample Preview Data</span>
              </button>
            </div>
          </div>

          {uploadError && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          {selectedFile && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="h-5 w-5 text-emerald-700" />
                <div>
                  <div className="text-sm font-bold text-slate-900">{selectedFile.name}</div>
                  <div className="text-xs text-slate-600">
                    {selectedFile.type} · {formatFileSize(selectedFile.size)}
                    {selectedFile.rowCount ? ` · ${selectedFile.rowCount} row(s) detected` : ''} · Ready for column mapping
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFile(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-white hover:text-slate-800 cursor-pointer"
                aria-label="Remove file"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!selectedFile}
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent-500 px-4 py-2 text-xs font-bold text-white transition hover:bg-accent-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <span>Next: Column Mapping</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Column Mapping */}
      {step === 2 && (
        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-extrabold text-brand-900">
                Map Source Columns to Vetri360 Fields
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                File: <span className="font-semibold text-slate-700">{selectedFile?.name}</span>
              </p>
            </div>
            {unmappedColumns.length > 0 && (
              <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-700">
                {unmappedColumns.length} unmapped column(s)
              </span>
            )}
          </div>

          {missingRequiredFields.length > 0 && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Required fields not yet mapped:{' '}
                {missingRequiredFields.map((f) => f.label).join(', ')}
              </span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-brand-50/70 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="rounded-l-xl px-4 py-3">Uploaded File Column</th>
                  <th className="px-4 py-3">Vetri360 Target Field</th>
                  <th className="rounded-r-xl px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeColumns.map((col) => {
                  const mappedKey = columnMap[col] || '';
                  const fieldMeta = VETRI_IMPORT_FIELDS.find((f) => f.key === mappedKey);
                  return (
                    <tr key={col} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-semibold text-slate-900">{col}</td>
                      <td className="px-4 py-3">
                        <select
                          value={mappedKey}
                          onChange={(e) =>
                            setColumnMap((prev) => ({ ...prev, [col]: e.target.value }))
                          }
                          className="h-9 w-full max-w-xs rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 outline-none focus:border-brand-500 focus:bg-white"
                        >
                          <option value="">— Ignore / Unmapped —</option>
                          {VETRI_IMPORT_FIELDS.map((f) => (
                            <option key={f.key} value={f.key}>
                              {f.label} {f.required ? '(Required)' : '(Optional)'}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        {fieldMeta ? (
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              fieldMeta.required
                                ? 'bg-brand-100 text-brand-900'
                                : 'bg-emerald-50 text-emerald-700'
                            }`}
                          >
                            {fieldMeta.required ? 'Required Mapped' : 'Optional Mapped'}
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-500">
                            Unmapped
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
            <button
              type="button"
              disabled={missingRequiredFields.length > 0}
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent-500 px-4 py-2 text-xs font-bold text-white transition hover:bg-accent-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <span>Next: Preview Data</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Data Preview */}
      {step === 3 && (
        <div className="space-y-4">
          {/* Summary Pills */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="rounded-2xl border border-brand-100 bg-white p-4 shadow-sm">
              <div className="text-[11px] font-bold uppercase text-slate-500">Total</div>
              <div className="mt-1 font-display text-2xl font-extrabold text-brand-900">
                {summary.total}
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="text-[11px] font-bold uppercase text-emerald-700">Valid</div>
              <div className="mt-1 font-display text-2xl font-extrabold text-emerald-800">
                {summary.valid}
              </div>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
              <div className="text-[11px] font-bold uppercase text-amber-700">Missing Info</div>
              <div className="mt-1 font-display text-2xl font-extrabold text-amber-800">
                {summary.warning}
              </div>
            </div>
            <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4">
              <div className="text-[11px] font-bold uppercase text-orange-700">Duplicates</div>
              <div className="mt-1 font-display text-2xl font-extrabold text-orange-800">
                {summary.duplicate}
              </div>
            </div>
            <div className="rounded-2xl border border-red-200 bg-red-50/70 p-4">
              <div className="text-[11px] font-bold uppercase text-red-700">Errors</div>
              <div className="mt-1 font-display text-2xl font-extrabold text-red-800">
                {summary.failed}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-extrabold text-brand-900">
                Validation Preview ({filteredPreviewRows.length})
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {['All', 'Valid', 'Warning', 'Duplicate', 'Error'].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setPreviewFilter(status)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                      previewFilter === status
                        ? 'bg-brand-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-brand-50/70 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="rounded-l-xl px-3 py-3">Row</th>
                    <th className="px-3 py-3">College ID</th>
                    <th className="px-3 py-3">College Name</th>
                    <th className="px-3 py-3">District</th>
                    <th className="px-3 py-3">Email</th>
                    <th className="px-3 py-3">Phone</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="rounded-r-xl px-3 py-3">Validation Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPreviewRows.map((row) => (
                    <tr
                      key={`${row.rowNumber}-${row.id}`}
                      className={
                        row.status === 'Error'
                          ? 'bg-red-50/40'
                          : row.status === 'Duplicate'
                            ? 'bg-orange-50/40'
                            : 'hover:bg-slate-50/70'
                      }
                    >
                      <td className="px-3 py-3 font-mono text-slate-500">#{row.rowNumber}</td>
                      <td className="px-3 py-3 font-mono font-bold text-brand-900">{row.id}</td>
                      <td className="px-3 py-3 font-semibold text-slate-900">
                        {row.name || <span className="italic text-red-600">Missing Name</span>}
                      </td>
                      <td className="px-3 py-3 text-slate-700">{row.district}</td>
                      <td className="px-3 py-3">
                        {row.email ? (
                          <span className="text-slate-700">{row.email}</span>
                        ) : (
                          <span className="italic text-amber-700">Not Available</span>
                        )}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        {row.phone ? (
                          <span className="text-slate-700">{row.phone}</span>
                        ) : (
                          <span className="italic text-amber-700">Not Available</span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                            STATUS_STYLES[row.status] || STATUS_STYLES.Valid
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-[11px]">
                        {row.errors.length > 0 && (
                          <div className="font-semibold text-red-700">{row.errors.join(' ')}</div>
                        )}
                        {row.warnings.length > 0 && (
                          <div className="font-semibold text-amber-700">
                            {row.warnings.join(' · ')}
                          </div>
                        )}
                        {row.errors.length === 0 && row.warnings.length === 0 && (
                          <span className="text-emerald-700 font-semibold">Ready to import</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>
                {failedAndDuplicateRows.length > 0 && (
                  <button
                    type="button"
                    onClick={handleDownloadFailedReport}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100 cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>
                      Download Failed Report ({failedAndDuplicateRows.length})
                    </span>
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={handleSimulateImport}
                disabled={summary.valid + summary.warning === 0}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-40 cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {isSampleMode ? 'Simulate Import' : 'Import'} ({summary.valid + summary.warning} Valid/Warning)
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Import Summary */}
      {step === 4 && (() => {
        const finalSummary = completedSnapshot?.summary || {
          ...summary,
          imported: summary.valid + summary.warning,
        };
        const finalFailedRows = completedSnapshot?.failedRows || failedAndDuplicateRows;
        return (
        <div className="rounded-2xl border border-brand-100 bg-white p-8 text-center shadow-sm space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div>
            <h2 className="font-display text-xl font-extrabold text-brand-900">
              Import Completed
            </h2>
            <p className="mx-auto mt-1 max-w-lg text-xs text-slate-600">
              {finalSummary.imported} college(s) added to the directory preview (frontend session only — no backend API calls made).
            </p>
          </div>

          <div className="mx-auto grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-[11px] font-bold uppercase text-slate-500">Total Records</div>
              <div className="mt-1 font-display text-2xl font-extrabold text-brand-900">
                {finalSummary.total}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="text-[11px] font-bold uppercase text-emerald-700">Imported</div>
              <div className="mt-1 font-display text-2xl font-extrabold text-emerald-800">
                {finalSummary.imported}
              </div>
            </div>
            <div className="rounded-xl border border-red-200 bg-red-50 p-4">
              <div className="text-[11px] font-bold uppercase text-red-700">Failed</div>
              <div className="mt-1 font-display text-2xl font-extrabold text-red-800">
                {finalSummary.failed}
              </div>
            </div>
            <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
              <div className="text-[11px] font-bold uppercase text-orange-700">
                Skipped Duplicates
              </div>
              <div className="mt-1 font-display text-2xl font-extrabold text-orange-800">
                {finalSummary.duplicate}
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800">
            <FileWarning className="h-4 w-4 shrink-0" />
            <span>
              Valid and warning records have been added to the temporary in-memory list for preview.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            {finalFailedRows.length > 0 && (
              <button
                type="button"
                onClick={() => handleDownloadFailedReport(finalFailedRows)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>
                  Download Failed Excel Report ({finalFailedRows.length})
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-brand-800 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Return to College Directory</span>
            </button>
          </div>
        </div>
        );
      })()}
    </div>
  );
}
