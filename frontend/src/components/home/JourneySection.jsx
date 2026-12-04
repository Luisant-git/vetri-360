import { Link } from 'react-router-dom';
import {
  BookOpen,
  FlaskConical,
  Target,
  GraduationCap,
  Globe,
  Briefcase,
  ArrowRight,
} from 'lucide-react';
import { STUDENT_JOURNEY } from '../../data/landingData';
import SectionHeader from '../common/SectionHeader';
import { useLang } from '../../context/LanguageContext';

const ICON_MAP = {
  BookOpen,
  FlaskConical,
  Target,
  GraduationCap,
  Globe,
  Briefcase,
};

export default function JourneySection() {
  const { t } = useLang();
  return (
    <section id="journey" className="py-20 sm:py-24">
      <div className="w-full px-5 sm:px-8 lg:px-14 xl:px-20">
        <SectionHeader
          eyebrow="Student Journey"
          title="A roadmap for every stage of a student's life"
          description="Pick your current stage and get a tailored checklist of exams, courses, scholarships, and skills."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {STUDENT_JOURNEY.map((item) => {
            const Icon = ICON_MAP[item.icon] || BookOpen;
            return (
              <Link
                key={item.step}
                to="/register"
                className="group relative flex flex-col rounded-2xl border border-brand-100 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-accent-500 hover:shadow-xl hover:shadow-brand-900/5"
              >
                <span className="absolute right-5 top-5 font-display text-2xl font-extrabold text-brand-100 transition-colors group-hover:text-accent-200">
                  {item.step}
                </span>

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 transition group-hover:bg-accent-500 group-hover:text-white group-hover:ring-accent-500">
                  <Icon className="h-6 w-6" />
                </div>

                <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                  {t(item.stage)}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {t(item.description)}
                </p>

                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition group-hover:text-accent-600">
                  <span>{t('Open roadmap')}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
