import { useLang } from '../../context/LanguageContext';

export default function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'center',
  light = false,
}) {
  const { t } = useLang();
  const isLeft = align === 'left';

  return (
    <div className={isLeft ? 'max-w-xl text-left' : 'mx-auto max-w-2xl text-center'}>
      {eyebrow && (
        <span
          className={`inline-block text-xs font-extrabold uppercase tracking-[0.16em] ${
            light ? 'text-accent-400' : 'text-accent-600'
          }`}
        >
          {t(eyebrow)}
        </span>
      )}
      <h2
        className={`mt-2.5 font-display text-3xl font-extrabold tracking-tight sm:text-4xl ${
          light ? 'text-white' : 'text-brand-900'
        }`}
      >
        {t(title)}
      </h2>
      {description && (
        <p
          className={`mt-3 text-base leading-relaxed sm:text-lg ${
            light ? 'text-brand-100/85' : 'text-slate-600'
          }`}
        >
          {t(description)}
        </p>
      )}
    </div>
  );
}
