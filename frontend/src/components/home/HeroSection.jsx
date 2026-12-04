import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import heroChibiRobot from '../../assets/hero-chibi-robot.png';
import { useLang } from '../../context/LanguageContext';

export default function HeroSection() {
  const { tr } = useLang();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 text-white">
      {/* Subtle ambient glow */}
      <div
        className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-accent-500/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative grid w-full items-center gap-10 px-5 py-14 sm:px-8 sm:py-18 lg:grid-cols-12 lg:gap-10 lg:px-14 lg:py-20 xl:px-20">
        {/* Left Copy */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold text-brand-100 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-accent-500" />
            <span>
              {tr(
                'Vetri360 Student Portal · Tamil Nadu',
                'Vetri360 மாணவர் தளம் · தமிழ்நாடு',
              )}
            </span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
            {tr('Right course. Right college.', 'சரியான படிப்பு. சரியான கல்லூரி.')}{' '}
            <span className="bg-gradient-to-r from-accent-400 to-amber-300 bg-clip-text text-transparent">
              {tr('Right career.', 'சரியான எதிர்காலம்.')}
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-brand-100/90 sm:text-lg">
            {tr(
              'Real TNEA & medical cut-offs, scholarships, and Yazhini AI career counselling in one clean portal — built to guide every student with clarity.',
              'உண்மையான TNEA & மருத்துவ கட்-ஆஃப், கல்வி உதவித்தொகை, மற்றும் யாழினி AI ஆலோசனை அனைத்தும் ஒரே தளத்தில் — மாணவர்களின் தெளிவான வழிகாட்டி.',
            )}
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent-500 to-accent-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-accent-500/25 transition hover:-translate-y-0.5 hover:shadow-xl sm:text-base"
            >
              <span>{tr('Create Student Account', 'மாணவர் கணக்கு தொடங்கு')}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <a
              href="#enquire"
              className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20 sm:text-base"
            >
              {tr('Book a free session', 'இலவச ஆலோசனை பதிவு')}
            </a>
          </div>

          <div className="mt-4">
            <Link
              to="/login"
              className="inline-flex items-center text-sm font-semibold text-brand-100/90 underline-offset-4 transition hover:text-accent-400 hover:underline"
            >
              {tr('Already have an account? Log in', 'ஏற்கனவே கணக்கு உள்ளதா? உள்நுழை')}
            </Link>
          </div>

          {/* Clean Inline Trust Points */}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-white/10 pt-6 text-xs font-medium text-brand-100/85 sm:text-sm">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-accent-400" />
              English &amp; தமிழ் support
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-accent-400" />
              2023–2026 Cut-off predictor
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-accent-400" />
              Free first session
            </span>
          </div>
        </div>

        {/* Right Hero Robot Visual */}
        <div className="lg:col-span-6">
          <div className="relative mx-auto flex w-full max-w-md items-center justify-center">
            <div
              className="pointer-events-none absolute inset-10 rounded-full bg-gradient-to-tr from-brand-500/40 to-accent-500/30 blur-3xl animate-pulse"
              aria-hidden="true"
            />
            <img
              src={heroChibiRobot}
              alt="Vetri360 AI Robot mascot with headphones waving hello"
              className="animate-float-slow relative w-full max-w-[380px] select-none object-contain drop-shadow-[0_24px_38px_rgba(10,4,30,0.55)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
