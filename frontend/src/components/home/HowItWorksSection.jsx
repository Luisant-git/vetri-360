import { HOW_IT_WORKS } from '../../data/landingData';
import SectionHeader from '../common/SectionHeader';
import { useLang } from '../../context/LanguageContext';

export default function HowItWorksSection() {
  const { t } = useLang();
  return (
    <section id="how-it-works" className="bg-brand-50/70 py-20 sm:py-24">
      <div className="w-full px-5 sm:px-8 lg:px-14 xl:px-20">
        <SectionHeader
          eyebrow="How It Works"
          title="From first enquiry to admission"
          description="Five clear steps to turn confusion into a confident admission plan."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {HOW_IT_WORKS.map((item) => (
            <div
              key={item.step}
              className="relative rounded-2xl border border-brand-100 bg-white p-6 shadow-sm"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-700 to-brand-900 font-display text-sm font-extrabold text-white shadow-md shadow-brand-900/20">
                {item.step}
              </div>
              <h3 className="mt-4 font-display text-base font-bold text-slate-900">
                {t(item.title)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {t(item.description)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
