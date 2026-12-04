import {
  Compass,
  GitBranch,
  GraduationCap,
  Award,
  Globe,
  Briefcase,
  Users,
  Code2,
  Wallet,
  Store,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { STUDENT_SERVICES } from '../../data/landingData';
import SectionHeader from '../common/SectionHeader';
import { useLang } from '../../context/LanguageContext';

const ICON_MAP = {
  Compass,
  GitBranch,
  GraduationCap,
  Award,
  Globe,
  Briefcase,
  Users,
  Code2,
  Wallet,
  Store,
  ShieldCheck,
  Target,
};

export default function ServicesSection() {
  const { t } = useLang();
  return (
    <section id="services" className="py-20 sm:py-24">
      <div className="w-full px-5 sm:px-8 lg:px-14 xl:px-20">
        <SectionHeader
          eyebrow="Student Services"
          title="Everything a student needs to decide, in one place"
          description="From your first career question to your college admission letter, every step is guided and tracked."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STUDENT_SERVICES.map((service) => {
            const Icon = ICON_MAP[service.icon] || Compass;
            return (
              <div
                key={service.id}
                className="group rounded-2xl border border-brand-100 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-accent-400/70 hover:shadow-xl hover:shadow-brand-900/5"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-50 to-accent-50 text-brand-700 ring-1 ring-brand-100 transition group-hover:from-brand-700 group-hover:to-brand-800 group-hover:text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-slate-900">
                  {t(service.title)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {t(service.description)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
