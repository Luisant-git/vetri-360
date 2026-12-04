import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useLang } from '../../context/LanguageContext';

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="bg-brand-950 text-brand-100/80">
      <div className="w-full px-5 py-14 sm:px-8 lg:px-14 xl:px-20">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo dark />
            <p className="max-w-xs text-sm leading-relaxed text-brand-100/75">
              Right course. Right college. Right career. Empowering Tamil Nadu students with real cut-off data, scholarships, and AI mentorship.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              {t('Student Portal')}
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="/#services" className="transition hover:text-accent-400">
                  {t('Services')}
                </a>
              </li>
              <li>
                <a href="/#ai-counsellor" className="transition hover:text-accent-400">
                  {t('Vetri360 AI Counsellor')}
                </a>
              </li>
              <li>
                <a href="/#journey" className="transition hover:text-accent-400">
                  {t('Student Journey')}
                </a>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-accent-400">
                  {t('Create Student Account')}
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-accent-400">
                  {t('Student Login')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              {t('Contact')}
            </h4>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href="tel:+919629014099"
                  className="inline-flex items-center gap-2 transition hover:text-accent-400"
                >
                  <Phone className="h-4 w-4 text-accent-400" />
                  <span>96290 14099</span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+919952324277"
                  className="inline-flex items-center gap-2 transition hover:text-accent-400"
                >
                  <Phone className="h-4 w-4 text-accent-400" />
                  <span>99523 24277</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:Vetri360.in@gmail.com"
                  className="inline-flex items-center gap-2 transition hover:text-accent-400"
                >
                  <Mail className="h-4 w-4 text-accent-400" />
                  <span>Vetri360.in@gmail.com</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Office */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              {t('Office')}
            </h4>
            <div className="mt-4 flex items-start gap-2.5 text-sm leading-relaxed">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" />
              <span>
                5C, VRS Complex, Vengadesapuram, Perambalur, Tamil Nadu
              </span>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-brand-100/60 sm:flex-row">
          <span>© 2026 Vetri360 · SUVI Educational Trust</span>
          <span>Student Career &amp; Admissions Portal</span>
        </div>
      </div>
    </footer>
  );
}
