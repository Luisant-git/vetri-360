import { useEffect, useRef, useState } from 'react';
import { HERO_STATS } from '../../data/landingData';
import { useLang } from '../../context/LanguageContext';

function parseStatValue(rawValue) {
  const match = String(rawValue).match(/^([\d,]+)(.*)$/);
  if (!match) return { target: 0, suffix: String(rawValue), useGrouping: false };
  const numericStr = match[1];
  return {
    target: Number(numericStr.replace(/,/g, '')),
    suffix: match[2] || '',
    useGrouping: numericStr.includes(','),
  };
}

function AnimatedStatNumber({ value, start }) {
  const { target, suffix, useGrouping } = parseStatValue(value);
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!start) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || target === 0) {
      setDisplayValue(target);
      return;
    }

    const duration = 1400;
    let startTime = null;
    let rafId = 0;

    const tick = (now) => {
      if (startTime === null) startTime = now;
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(eased * target));

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [start, target]);

  const formatted = useGrouping
    ? displayValue.toLocaleString('en-US')
    : String(displayValue);

  return (
    <>
      {formatted}
      {suffix}
    </>
  );
}

export default function StatsBar() {
  const { t } = useLang();
  const sectionRef = useRef(null);
  const [hasEntered, setHasEntered] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="border-b border-brand-100 bg-white">
      <div className="grid w-full grid-cols-2 gap-6 px-5 py-8 sm:grid-cols-3 sm:px-8 lg:grid-cols-5 lg:px-14 xl:px-20">
        {HERO_STATS.map((stat) => (
          <div
            key={stat.label}
            className="border-l-4 border-accent-500 pl-4"
          >
            <div className="font-display text-2xl font-extrabold tabular-nums text-brand-900 sm:text-3xl">
              <AnimatedStatNumber value={stat.value} start={hasEntered} />
            </div>
            <div className="mt-0.5 text-xs font-medium text-slate-600 sm:text-sm">
              {t(stat.label)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
