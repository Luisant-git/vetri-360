import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Plus,
  Search,
  Share2,
  ShieldCheck,
  SquarePen,
  X,
} from 'lucide-react';
import feesData from '../../data/collegeFeesData.json';
import { useLang } from '../../context/LanguageContext';
import { loadCatalog } from '../../utils/adminCatalog';

function rowMatchesStudent(rowText, student) {
  if (!student?.course) return false;
  const target = student.course.toLowerCase();
  const text = rowText.toLowerCase();
  const keywords = target
    .replace(/[()/]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !['and', 'the', 'for', 'with'].includes(w));
  return keywords.some((kw) => text.includes(kw));
}

export default function CollegeFeesView({
  student,
  apps = [],
  onShortlist,
  onAskCounsellor,
  onEditCollege,
}) {
  const { tr } = useLang();
  const [region, setRegion] = useState('tn');
  const [mode, setMode] = useState('browse'); // 'browse' | 'course'
  const [districtIdx, setDistrictIdx] = useState(-1);
  const [query, setQuery] = useState('');
  const [selectedCollege, setSelectedCollege] = useState(null);

  const dists = feesData.dists || [];
  const colleges = useMemo(() => {
    const list = loadCatalog('college_fees');
    return list
      .filter((c) => (c.region || 'tn') === region)
      .map((c) => {
        const dIdx = dists.findIndex(
          (dn) => dn.toLowerCase() === (c.district || '').trim().toLowerCase(),
        );
        const sectionBlocks =
          Array.isArray(c.sections) && c.sections.length > 0
            ? c.sections.flatMap((sec) => {
                const cols =
                  Array.isArray(sec.columns) && sec.columns.length > 0
                    ? sec.columns
                    : ['PROGRAMME', 'Sem 1', 'Sem 2'];
                const rows =
                  Array.isArray(sec.tableRows) && sec.tableRows.length > 0
                    ? sec.tableRows
                    : [['—', ...cols.slice(1).map(() => '—')]];
                return [
                  ['h', sec.title || 'COURSE FEE STRUCTURE'],
                  ['t', [cols, ...rows]],
                ];
              })
            : [
                ['h', c.category || 'COURSE FEE STRUCTURE'],
                [
                  't',
                  [
                    Array.isArray(c.columns) && c.columns.length > 0
                      ? c.columns
                      : ['PROGRAMME', 'FEE'],
                    ...(Array.isArray(c.tableRows) && c.tableRows.length > 0
                      ? c.tableRows
                      : Array.isArray(c.rows) && c.rows.length > 0
                        ? c.rows.map((r) => [r.programme, r.fee])
                        : [[c.programme || 'General Programme', c.fee || 'Contact institution']]),
                  ],
                ],
              ];
        return {
          n: c.name,
          d: dIdx,
          b: [
            ...(c.district ? [['p', `${c.district}${c.notes ? ` · ${c.notes}` : ''}`]] : []),
            ...sectionBlocks,
          ],
        };
      });
  }, [dists, region]);

  const buildEditPayload = (c) => {
    const distName = typeof c.d === 'number' && c.d >= 0 ? dists[c.d] : '';
    const extractedRows = [];
    (c.b || []).forEach(([type, content]) => {
      if (type === 't' && Array.isArray(content) && content.length > 1) {
        const headers = content[0] || [];
        const progIdx = headers.findIndex((h) => /prog|course/i.test(String(h)));
        const nameCol = progIdx >= 0 ? progIdx : 0;
        content.slice(1).forEach((row) => {
          const prog = String(row[nameCol] || '').trim();
          const feeCols = row
            .filter((_, i) => i !== nameCol && i !== 0)
            .map((v, idx2) => {
              const hdr = headers[idx2 + (nameCol === 0 ? 1 : 0)];
              return hdr && row.length > 2 ? `${hdr}: ${v}` : String(v);
            })
            .filter(Boolean);
          const feeText = feeCols.join(' | ') || String(row[row.length - 1] || '');
          if (prog) {
            extractedRows.push({ programme: prog, fee: feeText });
          }
        });
      }
    });
    return {
      name: c.n,
      region,
      district: distName,
      category: 'COURSE FEE STRUCTURE',
      notes: '',
      rows:
        extractedRows.length > 0
          ? extractedRows.slice(0, 12)
          : [{ programme: '', fee: '' }],
    };
  };

  const availableDistricts = useMemo(() => {
    const ids = [
      ...new Set(
        colleges
          .map((c) => c.d)
          .filter((d) => typeof d === 'number' && d >= 0),
      ),
    ];
    return ids.sort((a, b) => (dists[a] || '').localeCompare(dists[b] || ''));
  }, [colleges, dists]);

  const filteredColleges = useMemo(() => {
    const q = query.trim().toLowerCase();
    return colleges.filter((c) => {
      if (districtIdx >= 0 && c.d !== districtIdx) return false;
      if (q && !c.n.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [colleges, districtIdx, query]);

  const courseMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (mode !== 'course' || q.length < 2) return [];
    const out = [];
    colleges.forEach((c) => {
      if (districtIdx >= 0 && c.d !== districtIdx) return;
      let sec = '';
      const hits = [];
      c.b.forEach((x) => {
        if (x[0] === 'h') {
          sec = x[1];
          return;
        }
        if (x[0] !== 't' || x[2]) return;
        const rows = x[1];
        const matched = rows
          .slice(1)
          .filter((r) => r.length > 1 && r.join(' ').toLowerCase().includes(q));
        if (matched.length) {
          hits.push({ section: sec, table: [rows[0], ...matched] });
        }
      });
      if (hits.length) out.push({ college: c, hits });
    });
    return out.slice(0, 40);
  }, [colleges, districtIdx, mode, query]);

  const hasFilter = districtIdx >= 0 || query.trim().length > 0;

  // Detail view for a selected college
  if (selectedCollege) {
    const distName =
      typeof selectedCollege.d === 'number' && selectedCollege.d >= 0
        ? dists[selectedCollege.d]
        : '';
    const isShortlisted = apps.some(
      (a) => a.college.toLowerCase() === selectedCollege.n.toLowerCase(),
    );
    const hiddenStaffBlocks = selectedCollege.b.filter((x) => x[2]).length;

    const previewRows = [];
    selectedCollege.b.forEach((b) => {
      if (b[0] === 't' && !b[2] && Array.isArray(b[1])) {
        b[1].slice(1).forEach((r) => {
          if (r.length > 1 && previewRows.length < 6) {
            previewRows.push(`${r[0]}: ${r[r.length - 1]}`);
          }
        });
      }
    });
    const waText = encodeURIComponent(
      `${selectedCollege.n} (${distName || (region === 'tn' ? 'Tamil Nadu' : 'Bengaluru')}) — 2026-27 Fee Structure via Vetri360:\n` +
      (previewRows.length ? previewRows.map((x) => `• ${x}`).join('\n') : '') +
      `\n\nCheck full details on Vetri360.`,
    );

    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => setSelectedCollege(null)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-xs font-bold text-brand-900 shadow-xs transition hover:bg-brand-50 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{tr('All colleges', 'அனைத்து கல்லூரிகள்')}</span>
        </button>

        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-display text-xl font-extrabold text-brand-900">
                {selectedCollege.n}
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-500">
                {region === 'tn' ? 'Tamil Nadu' : 'Bengaluru'}
                {distName ? ` · ${distName}` : ''} · Fee structure 2026-27
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onEditCollege && (
                <button
                  type="button"
                  onClick={() => onEditCollege(buildEditPayload(selectedCollege))}
                  className="inline-flex items-center gap-1 rounded-xl border border-blue-400 bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100 cursor-pointer"
                >
                  <SquarePen className="h-3.5 w-3.5" />
                  <span>Edit fees</span>
                </button>
              )}
              {isShortlisted ? (
                <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />{' '}
                  {tr('Shortlisted', 'சேர்க்கப்பட்டது')}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    onShortlist(
                      selectedCollege.n,
                      student?.course || '2026-27 Fee Structure',
                      distName || (region === 'tn' ? 'Tamil Nadu' : 'Bengaluru'),
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-xl bg-accent-500 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-accent-600 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />{' '}
                  {tr('Add to Shortlist', 'பட்டியலில் சேர்')}
                </button>
              )}

              <a
                href={`https://wa.me/?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>{tr('Share on WhatsApp', 'WhatsApp-ல் பகிர்')}</span>
              </a>

              <button
                type="button"
                onClick={onAskCounsellor}
                className="rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2 text-xs font-bold text-brand-800 transition hover:bg-brand-100 cursor-pointer"
              >
                {tr('Ask a counsellor', 'ஆலோசகரிடம் கேளுங்கள்')}
              </button>
            </div>
          </div>

          {/* Vetri360 Fee Discount & Scholarship Callout */}
          <div className="mt-4 flex flex-wrap items-center gap-2.5 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-900">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              <strong>{tr('Vetri360 Benefit:', 'Vetri360 சலுகை:')}</strong>{' '}
              {tr(
                'Pay tuition through Vetri360 for 1%–15% fee savings, plus free scholarship & education loan guidance.',
                'Vetri360 மூலம் கட்டணம் செலுத்தி 1%–15% சேமிப்பு மற்றும் இலவச உதவித்தொகை / கல்விக் கடன் வழிகாட்டுதல் பெறுங்கள்.',
              )}
            </span>
          </div>

          <div className="mt-5 space-y-6">
            {selectedCollege.b.map((block, idx) => {
              const [type, content, staffOnly] = block;
              if (staffOnly) return null;

              if (type === 'h') {
                return (
                  <h4
                    key={idx}
                    className="font-display text-base font-extrabold text-brand-900"
                  >
                    {content}
                  </h4>
                );
              }

              if (type === 'p') {
                return (
                  <p
                    key={idx}
                    className="whitespace-pre-line text-xs leading-relaxed text-slate-600"
                  >
                    {content}
                  </p>
                );
              }

              if (type === 't' && Array.isArray(content) && content.length > 0) {
                const hasHead = content[0].length > 1;
                const head = hasHead ? content[0] : null;
                const body = hasHead ? content.slice(1) : content;
                const colCount = Math.max(...content.map((r) => r.length));

                return (
                  <div
                    key={idx}
                    className="overflow-x-auto rounded-xl border border-slate-200"
                  >
                    <table className="w-full text-left text-xs">
                      {head && (
                        <thead className="bg-slate-50 text-slate-600">
                          <tr className="border-b border-slate-200">
                            {head.map((cell, ci) => (
                              <th
                                key={ci}
                                className={`px-3.5 py-2.5 font-bold ${ci > 0 ? 'text-right' : ''
                                  }`}
                              >
                                {cell}
                              </th>
                            ))}
                          </tr>
                        </thead>
                      )}
                      <tbody className="divide-y divide-slate-100">
                        {body.map((row, ri) =>
                          row.length === 1 ? (
                            <tr key={ri} className="bg-brand-50/70">
                              <td
                                colSpan={colCount}
                                className="px-3.5 py-2 font-bold text-brand-900"
                              >
                                {row[0]}
                              </td>
                            </tr>
                          ) : (
                            <tr
                              key={ri}
                              className={
                                rowMatchesStudent(row.join(' '), student)
                                  ? 'bg-amber-50/80'
                                  : 'hover:bg-slate-50/70'
                              }
                            >
                              {row.map((cell, ci) => (
                                <td
                                  key={ci}
                                  className={`px-3.5 py-2.5 ${ci === 0 || (ci === 1 && /^\d+\.?$/.test(row[0]))
                                    ? 'font-semibold text-slate-900'
                                    : 'text-right tabular-nums text-slate-700'
                                    }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ),
                        )}
                      </tbody>
                    </table>
                  </div>
                );
              }

              return null;
            })}

            {hiddenStaffBlocks > 0 && (
              <p className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                Some management-quota details for this college are shared by a
                Vetri360 counsellor on request.
              </p>
            )}
          </div>

          <p className="mt-6 border-t border-slate-100 pt-4 text-[11px] text-slate-500">
            Fees as collected by SUVI Educational Trust for 2026-27. Colleges may
            revise fees; confirm with Vetri360 before paying.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
        <h3 className="font-display text-lg font-extrabold text-brand-900">
          {tr('College fee structures 2026–27', 'கல்லூரி கட்டண விவரங்கள் 2026–27')}
        </h3>
        <p className="mt-1 text-xs text-slate-600">
          {feesData.tn.length + feesData.blr.length} colleges from Vetri360 fee
          books: {feesData.tn.length} in Tamil Nadu, {feesData.blr.length} in
          Bengaluru.
        </p>

        {/* State / Region + Search Mode Selectors */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'tn', label: `Tamil Nadu (${feesData.tn.length})` },
              { id: 'blr', label: `Bengaluru (${feesData.blr.length})` },
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setRegion(r.id);
                  setDistrictIdx(-1);
                  setQuery('');
                  setSelectedCollege(null);
                }}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${region === r.id
                  ? 'bg-brand-900 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-brand-50'
                  }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="flex gap-1.5 rounded-xl bg-slate-100 p-1">
            {[
              { id: 'browse', label: tr('By college', 'கல்லூரி வாரியாக') },
              { id: 'course', label: tr('By course', 'படிப்பு வாரியாக') },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${mode === m.id
                  ? 'bg-white text-brand-900 shadow-xs'
                  : 'text-slate-600 hover:text-brand-900'
                  }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Inputs */}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {mode === 'course'
                ? tr('Course name', 'படிப்பு பெயர்')
                : tr('College name', 'கல்லூரி பெயர்')}
            </label>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  mode === 'course'
                    ? 'e.g. nursing, CSE, B.Pharm, MBA'
                    : 'e.g. PMIST, Dhanalakshmi, PSG, SRM'
                }
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-8 text-sm text-slate-900 outline-none focus:border-brand-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-2.5 rounded p-0.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {availableDistricts.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                {tr('District', 'மாவட்டம்')}
              </label>
              <select
                value={districtIdx}
                onChange={(e) => setDistrictIdx(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-brand-900 outline-none focus:border-brand-500"
              >
                <option value={-1}>
                  {tr('All districts', 'அனைத்து மாவட்டங்கள்')}
                </option>
                {availableDistricts.map((id) => (
                  <option key={id} value={id}>
                    {dists[id]}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Results Area */}
      {mode === 'course' ? (
        query.trim().length < 2 ? (
          <div className="rounded-2xl border border-brand-100 bg-white p-6 text-sm text-slate-600 shadow-sm">
            {tr(
              'Type at least 2 letters of a course (e.g. "nursing", "CSE", "B.Pharm", "MBA") to see colleges and fees.',
              'படிப்பின் பெயரை (எ.கா. "nursing", "CSE", "MBA") உள்ளிட்டு கட்டண விவரங்களைப் பார்க்கவும்.',
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-xs font-semibold text-slate-500">
              {courseMatches.length} college
              {courseMatches.length === 1 ? '' : 's'} list &ldquo;{query.trim()}&rdquo;
            </div>
            {courseMatches.map(({ college, hits }) => {
              const distName =
                typeof college.d === 'number' && college.d >= 0
                  ? dists[college.d]
                  : '';
              return (
                <div
                  key={college.n}
                  className="rounded-2xl border border-brand-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-display text-base font-extrabold text-brand-900">
                        {college.n}
                      </h4>
                      <span className="text-xs text-slate-500">
                        {distName || 'Bengaluru'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedCollege(college)}
                      className="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-800 hover:bg-brand-100 cursor-pointer"
                    >
                      Full fee structure →
                    </button>
                  </div>

                  <div className="mt-3 space-y-3">
                    {hits.slice(0, 2).map((h, hi) => (
                      <div key={hi} className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 text-slate-600">
                            <tr className="border-b border-slate-200">
                              {h.table[0].map((cell, ci) => (
                                <th
                                  key={ci}
                                  className={`px-3 py-2 font-bold ${ci > 0 ? 'text-right' : ''}`}
                                >
                                  {cell}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {h.table.slice(1).map((row, ri) => (
                              <tr key={ri}>
                                {row.map((cell, ci) => (
                                  <td
                                    key={ci}
                                    className={`px-3 py-2 ${ci === 0 ? 'font-semibold text-slate-900' : 'text-right tabular-nums text-slate-700'
                                      }`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : !hasFilter && region === 'tn' ? (
        <div className="rounded-2xl border border-brand-100 bg-white p-6 text-sm text-slate-600 shadow-sm">
          {tr(
            'Type a college name or select a district above to view 2026–27 fee structures.',
            '2026–27 கட்டண விவரங்களைப் பார்க்க கல்லூரி பெயரைத் தேடவும் அல்லது மாவட்டத்தைத் தேர்ந்தெடுக்கவும்.',
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-slate-500">
            {filteredColleges.length} college
            {filteredColleges.length === 1 ? '' : 's'}
          </div>
          {filteredColleges.map((c) => {
            const distName =
              typeof c.d === 'number' && c.d >= 0 ? dists[c.d] : '';
            const tableCount = c.b.filter((x) => x[0] === 't').length;
            return (
              <div
                key={c.n}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-brand-100 bg-white p-4 shadow-xs transition hover:border-brand-300 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => setSelectedCollege(c)}
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <div className="font-display text-sm font-extrabold text-brand-900">
                    {c.n}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {distName ? `${distName} · ` : 'Bengaluru · '}
                    {tableCount} fee {tableCount === 1 ? 'table' : 'tables'}
                  </div>
                </button>
                <div className="flex shrink-0 items-center gap-2">
                  {onEditCollege && (
                    <button
                      type="button"
                      onClick={() => onEditCollege(buildEditPayload(c))}
                      title="Edit college fees"
                      aria-label="Edit college fees"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-blue-400 bg-blue-50 text-blue-600 transition hover:bg-blue-100 cursor-pointer"
                    >
                      <SquarePen className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedCollege(c)}
                    className="rounded-lg bg-brand-50 px-3 py-1 text-xs font-bold text-brand-800 hover:bg-brand-100 cursor-pointer"
                  >
                    View →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
