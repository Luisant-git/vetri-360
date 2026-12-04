import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../../data/landingData';
import SectionHeader from '../common/SectionHeader';
import { useLang } from '../../context/LanguageContext';

export default function FaqSection() {
  const { t } = useLang();
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="py-20 sm:py-24">
      <div className="w-full px-5 sm:px-8 lg:px-14 xl:px-20">
        <SectionHeader
          eyebrow="FAQ"
          title="Questions students & families ask"
        />

        <div className="mt-10 space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className="overflow-hidden rounded-2xl border border-brand-100 bg-white shadow-sm transition hover:border-brand-200"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4.5 text-left font-display text-base font-bold text-slate-900 cursor-pointer"
                >
                  <span>{t(item.question)}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-brand-700 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-accent-500' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-6 pb-5 pt-3 text-sm leading-relaxed text-slate-600">
                    {t(item.answer)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
