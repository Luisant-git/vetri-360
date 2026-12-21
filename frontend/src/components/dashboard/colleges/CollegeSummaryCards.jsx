import { Building2, CheckCircle2, Landmark, PauseCircle, School } from 'lucide-react';
import { classifyCollegeOwnership } from '../../../data/collegeManagementData';

export default function CollegeSummaryCards({
  colleges = [],
  activeCard = 'all',
  onSelectCard,
}) {
  const total = colleges.length;
  const active = colleges.filter((c) => (c.status || 'Active') === 'Active').length;
  const inactive = colleges.filter((c) => c.status === 'Inactive').length;
  const govt = colleges.filter((c) => classifyCollegeOwnership(c) === 'Government').length;
  const priv = colleges.filter((c) => classifyCollegeOwnership(c) === 'Private').length;

  const pct = (count) => (total > 0 ? `${Math.round((count / total) * 100)}%` : '0%');

  const cards = [
    {
      id: 'all',
      label: 'Total Colleges',
      value: total,
      sub: total === 1 ? '1 record' : `${total} records`,
      icon: Building2,
      iconClass: 'bg-brand-50 text-brand-700',
      valueClass: 'text-brand-900',
      activeRing: 'ring-2 ring-brand-500 border-brand-400',
    },
    {
      id: 'active',
      label: 'Active',
      value: active,
      sub: `${pct(active)} of total`,
      icon: CheckCircle2,
      iconClass: 'bg-emerald-50 text-emerald-600',
      valueClass: 'text-emerald-700',
      activeRing: 'ring-2 ring-emerald-500 border-emerald-400',
    },
    {
      id: 'inactive',
      label: 'Inactive',
      value: inactive,
      sub: `${pct(inactive)} of total`,
      icon: PauseCircle,
      iconClass: 'bg-slate-100 text-slate-500',
      valueClass: 'text-slate-700',
      activeRing: 'ring-2 ring-slate-400 border-slate-400',
    },
    {
      id: 'government',
      label: 'Government',
      value: govt,
      sub: `${pct(govt)} of total`,
      icon: Landmark,
      iconClass: 'bg-indigo-50 text-indigo-600',
      valueClass: 'text-indigo-700',
      activeRing: 'ring-2 ring-indigo-500 border-indigo-400',
    },
    {
      id: 'private',
      label: 'Private',
      value: priv,
      sub: `${pct(priv)} of total`,
      icon: School,
      iconClass: 'bg-amber-50 text-amber-600',
      valueClass: 'text-amber-700',
      activeRing: 'ring-2 ring-amber-500 border-amber-400',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = activeCard === card.id;
        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onSelectCard && onSelectCard(card.id)}
            className={`group relative overflow-hidden rounded-2xl border bg-white px-4.5 py-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${
              isSelected
                ? card.activeRing
                : 'border-slate-200/80 hover:border-slate-300'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {card.label}
              </span>
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${card.iconClass}`}
              >
                <Icon className="h-4.5 w-4.5" />
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span
                className={`font-display text-3xl font-extrabold leading-none tabular-nums ${card.valueClass}`}
              >
                {card.value}
              </span>
              <span className="text-[11px] font-medium text-slate-400">
                {card.sub}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
