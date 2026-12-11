import { useState } from 'react';
import { GraduationCap, Award, FileText, Layers, ChevronDown, ExternalLink } from 'lucide-react';
import { GROUP_LABELS, getForYouData } from '../../data/forYouData';
import { useLang } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';

const EDUCATION_LEVELS = [
  { value: '10th', label: 'Completed 10th' },
  { value: '11th', label: 'Completed 11th' },
  { value: '12th', label: 'Completed 12th' },
  { value: 'Diploma', label: 'Completed Diploma' },
  { value: 'UG', label: 'Completed / Studying UG' },
  { value: 'PG', label: 'Completed / Studying PG' },
];

const STAGE_OPTIONS = {
  '10th': [
    { value: 'bm', label: '11th / integrated – Biology + Maths (PCMB)' },
    { value: 'cs', label: '11th / integrated – Computer Science + Maths' },
    { value: 'ps', label: '11th / integrated – Pure Science (PCB)' },
    { value: 'com', label: '11th / integrated – Commerce' },
    { value: 'arts', label: '11th / integrated – Arts / Humanities' },
    { value: 'voc', label: '11th / integrated – Vocational' },
  ],
  '11th': [
    { value: 'bm', label: '12th – Biology + Maths (PCMB)' },
    { value: 'cs', label: '12th – Computer Science + Maths' },
    { value: 'ps', label: '12th – Pure Science (PCB)' },
    { value: 'com', label: '12th – Commerce with Maths' },
    { value: 'comnm', label: '12th – Commerce without Maths' },
    { value: 'arts', label: '12th – Arts / Humanities' },
    { value: 'voc', label: '12th – Vocational' },
  ],
  '12th': [
    { value: 'bm', label: 'Biology – Maths (PCMB)' },
    { value: 'cs', label: 'Computer Science – Maths' },
    { value: 'ps', label: 'Pure Science (PCB, no Maths)' },
    { value: 'com', label: 'Commerce with Maths / Business Maths' },
    { value: 'comnm', label: 'Commerce without Maths' },
    { value: 'arts', label: 'Arts / Humanities' },
    { value: 'voc', label: 'Vocational' },
  ],
  Diploma: [
    { value: 'civil', label: 'Civil Engineering' },
    { value: 'mechanical', label: 'Mechanical Engineering' },
    { value: 'eee', label: 'Electrical & Electronics Engineering' },
    { value: 'ece', label: 'Electronics & Communication Engineering' },
    { value: 'cse', label: 'Computer Engineering / IT' },
    { value: 'mechatronics', label: 'Mechatronics' },
    { value: 'nursing', label: 'Nursing' },
    { value: 'pharmacy', label: 'Pharmacy' },
  ],
  UG: [
    { value: 'engineering', label: 'Engineering / Technology' },
    { value: 'medical', label: 'Medical / Allied Health' },
    { value: 'science', label: 'Science' },
    { value: 'commerce', label: 'Commerce / Management' },
    { value: 'arts', label: 'Arts / Humanities' },
    { value: 'law', label: 'Law' },
  ],
  PG: [
    { value: 'mtech', label: 'M.E / M.Tech' },
    { value: 'msc', label: 'M.Sc' },
    { value: 'mba', label: 'MBA / Management' },
    { value: 'mca', label: 'MCA' },
    { value: 'ma', label: 'MA / Humanities' },
    { value: 'llm', label: 'LLM / Law' },
  ],
};

export default function ForYouView({ student, onSelectGroup, onSelectEducationLevel }) {
  const { tr } = useLang();
  const { showToast } = useToast();
  const [editingGroup, setEditingGroup] = useState(false);

  const handleLevelSelect = (e) => {
    const nextLevel = e.target.value;
    if (!nextLevel) return;
    onSelectEducationLevel?.(nextLevel);
  };

  const handleGroupSelect = (e) => {
    const nextGroup = e.target.value;
    if (!nextGroup) return;
    onSelectGroup?.(nextGroup);
    setEditingGroup(false);
    showToast(`Updated to ${stageOptions.find((option) => option.value === nextGroup)?.label || nextGroup}`);
  };

  const level = student?.educationLevel || '';
  const levelLabel = EDUCATION_LEVELS.find((item) => item.value === level)?.label || level;
  const stageOptions = STAGE_OPTIONS[level] || STAGE_OPTIONS['12th'];

  if (!student?.group) {
    return (
      <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl font-extrabold text-brand-900">
          {tr('For you', 'உங்களுக்கானவை')}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {tr(
            'Choose your completed level and current group or branch to see matching courses and opportunities.',
            'பொருத்தமான படிப்புகள் மற்றும் வாய்ப்புகளைப் பார்க்க உங்கள் நிறைவு நிலை மற்றும் தற்போதைய பிரிவு/துறையைத் தேர்ந்தெடுக்கவும்.',
          )}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <select
            aria-label="Select completed education level"
            value={level}
            onChange={handleLevelSelect}
            className="rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-xs font-semibold text-brand-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="">Select completed level…</option>
            {EDUCATION_LEVELS.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
          {level && (
            <select
              aria-label="Select group or branch"
              value=""
              onChange={handleGroupSelect}
              className="rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-xs font-semibold text-brand-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="">Select group / branch…</option>
              {stageOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          )}
        </div>
      </div>
    );
  }

  const groupLabel = GROUP_LABELS[student.group] || student.group;
  const { courses, streams, exams, scholarships } = getForYouData(student);
  const targetCourse = (student.course || '').toLowerCase();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-100/80 bg-white px-6 py-5">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-accent-600">
            <GraduationCap className="h-3.5 w-3.5" />
            <span>{tr('Personalized for your group', 'உங்கள் பிரிவிற்கான பரிந்துரைகள்')}</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-brand-900">
            {tr('For you', 'உங்களுக்கானவை')} · {groupLabel}
          </h2>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            {tr(
              `Courses, entrance exams and scholarships filtered for ${levelLabel}${levelLabel ? ' · ' : ''}${stageOptions.find((option) => option.value === student.group)?.label || groupLabel}`,
              `உங்கள் ${levelLabel} மற்றும் பிரிவிற்கு ஏற்ப வடிகட்டப்பட்ட படிப்புகள், தேர்வுகள் & உதவித்தொகைகள்`,
            )}
            {student.community ? ` (${student.community})` : ''}
            {student.gender ? ` · ${student.gender}` : ''}.
          </p>
        </div>

        {editingGroup ? (
          <div className="flex items-center gap-2">
            <select
              aria-label="Change your group or branch"
              value={student.group}
              onChange={handleGroupSelect}
              className="rounded-xl border border-brand-200 bg-white px-3.5 py-2 text-xs font-semibold text-brand-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
            >
              {stageOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setEditingGroup(false)}
              className="rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              {tr('Cancel', 'ரத்து செய்')}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setEditingGroup(true)}
            className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-2 text-xs font-bold text-brand-800 transition hover:bg-brand-100 cursor-pointer"
          >
            {tr('Change group', 'பிரிவை மாற்று')}
          </button>
        )}
      </div>

      {/* 4 Group KPIs */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: tr('Degrees you can join', 'சேரக்கூடிய பட்டங்கள்'), value: courses.length, icon: GraduationCap },
          { label: tr('Streams', 'துறைகள்'), value: streams.length, icon: Layers },
          { label: tr('Entrance exams', 'நுழைவுத் தேர்வுகள்'), value: exams.length, icon: FileText },
          { label: tr('Scholarships for you', 'உதவித்தொகைகள்'), value: scholarships.length, icon: Award },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-brand-100 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  {kpi.label}
                </span>
                <Icon className="h-4 w-4 text-accent-500" />
              </div>
              <div className="mt-1.5 font-display text-2xl font-extrabold text-brand-900">
                {kpi.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Streams & Degrees */}
      <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
        <h3 className="font-display text-lg font-extrabold text-brand-900">
          {tr('Streams & degrees for', 'பிரிவிற்கான துறைகள் & பட்டங்கள்')} {groupLabel}
        </h3>

        <div className="mt-4 space-y-3">
          {streams.map((stream, idx) => {
            const streamCourses = courses.filter((c) => c.stream === stream);
            return (
              <details
                key={stream}
                open={idx === 0}
                className="group rounded-xl border border-slate-200 bg-slate-50/40"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-display text-sm font-bold text-brand-900">
                  <span>
                    {stream}{' '}
                    <span className="ml-1 text-xs font-medium text-slate-500">
                      · {streamCourses.length} {tr('courses', 'படிப்புகள்')}
                    </span>
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-500 transition-transform group-open:rotate-180" />
                </summary>
                <div className="divide-y divide-slate-100 border-t border-slate-200 bg-white px-4">
                  {streamCourses.map((course) => {
                    const isPreferred =
                      targetCourse &&
                      targetCourse.includes(course.name.split(' ')[0].toLowerCase());
                    return (
                      <div
                        key={course.name}
                        className="flex flex-wrap items-center justify-between gap-2 py-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">
                              {course.name}
                            </span>
                            {isPreferred && (
                              <span className="rounded-full bg-accent-100 px-2 py-0.5 text-[10px] font-bold text-accent-700">
                                {tr('Your target', 'உங்கள் இலக்கு')}
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500">
                            {tr('Admission', 'சேர்க்கை')}: {course.admission} ·{' '}
                            {tr('usually', 'பொதுவாக')} {course.minPct}%+ {tr('in 12th', '12-ஆம் வகுப்பில்')}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </details>
            );
          })}
        </div>
      </div>

      {/* Entrance Exams & Scholarships */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
          <h3 className="font-display text-lg font-extrabold text-brand-900">
            {tr('Entrance exams you can write', 'நீங்கள் எழுதக்கூடிய நுழைவுத் தேர்வுகள்')} ({exams.length})
          </h3>
          <div className="mt-4 divide-y divide-slate-100">
            {exams.map((exam) => (
              <div key={exam.name} className="flex items-start justify-between gap-3 py-3">
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {exam.name}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {exam.courses} · {exam.schedule}
                  </div>
                </div>
                <span className="shrink-0 rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800">
                  {exam.fee}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-brand-100 bg-white p-6 shadow-sm">
          <h3 className="font-display text-lg font-extrabold text-brand-900">
            {tr('Scholarships for you', 'உங்களுக்கான கல்வி உதவித்தொகைகள்')} ({scholarships.length})
          </h3>
          <div className="mt-4 divide-y divide-slate-100">
            {scholarships.map((schol) => (
              <div key={schol.name} className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    {schol.name}
                  </span>
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                    {schol.amount}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{schol.criteria}</p>
                {schol.whoCanApply && (
                  <details className="mt-2 rounded-xl border border-brand-100 bg-brand-50/40 px-3 py-2 text-xs">
                    <summary className="cursor-pointer font-bold text-brand-800">
                      {tr('Who can apply', 'யார் விண்ணப்பிக்கலாம்')}
                    </summary>
                    <div className="mt-2 space-y-1 text-slate-700">
                      <div><strong>Course:</strong> {schol.whoCanApply.course}</div>
                      <div><strong>Community:</strong> {schol.whoCanApply.community}</div>
                      <div><strong>Gender:</strong> {schol.whoCanApply.gender}</div>
                      <div><strong>Income limit:</strong> {schol.whoCanApply.incomeLimit}</div>
                      <div><strong>Other:</strong> {schol.whoCanApply.other}</div>
                      <div><strong>Department:</strong> {schol.whoCanApply.department}</div>
                    </div>
                  </details>
                )}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-brand-700">
                    {schol.portal}
                  </span>
                  {schol.portalUrl && (
                    <a
                      href={schol.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-accent-500 px-3 py-1 text-[11px] font-bold text-white transition hover:bg-accent-600"
                    >
                      <span>{tr('Apply', 'விண்ணப்பி')}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
