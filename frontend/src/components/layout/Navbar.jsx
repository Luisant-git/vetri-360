import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, Globe, LogOut, LayoutDashboard } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useLang } from '../../context/LanguageContext';

const NAV_LINKS = [
  { label: 'Services', ta: 'சேவைகள்', href: '/#services' },
  { label: 'AI Counsellor', ta: 'AI ஆலோசகர்', href: '/#ai-counsellor' },
  { label: 'Student Journey', ta: 'மாணவர் பயணம்', href: '/#journey' },
  { label: 'How It Works', ta: 'செயல்முறை', href: '/#how-it-works' },
  { label: 'FAQ', ta: 'கேள்விகள்', href: '/#faq' },
];

function getStoredUser() {
  try {
    const raw = localStorage.getItem('vetri360_student');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function formatRole(role) {
  const r = (role || 'student').toLowerCase();
  return r.charAt(0).toUpperCase() + r.slice(1);
}

export default function Navbar() {
  const navigate = useNavigate();
  const { lang, toggleLang, tr } = useLang();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(() => getStoredUser());

  const handleLogout = () => {
    try {
      localStorage.removeItem('vetri360_student');
    } catch {
      // ignore storage errors
    }
    setUser(null);
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-brand-100/80 bg-white/85 backdrop-blur-lg">
      <div
        className={`flex h-18 w-full items-center justify-between gap-4 ${user ? 'px-6' : 'px-5 sm:px-8 lg:px-14 xl:px-20'
          }`}
      >
        <BrandLogo />

        {/* Desktop Nav */}
        {!user && (
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-brand-50 hover:text-brand-800"
              >
                {tr(item.label, item.ta)}
              </a>
            ))}
          </nav>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition hover:border-accent-500 hover:text-accent-600 cursor-pointer"
            aria-label="Toggle language"
          >
            <Globe className="h-3.5 w-3.5 text-brand-700" />
            <span>{lang === 'en' ? 'தமிழ்' : 'EN'}</span>
          </button>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/dashboard"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-900 px-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-brand-800"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-accent-400" />
                <span>{tr('Dashboard', 'டாஷ்போர்டு')}</span>
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center rounded-xl border border-brand-100 bg-brand-50/70 px-3.5 py-1.5 transition hover:border-brand-200 hover:bg-brand-50"
              >
                <span className="text-left leading-tight">
                  <span className="block text-xs font-bold text-brand-900">
                    {user.name || tr('Student', 'மாணவர்')}
                  </span>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-accent-600">
                    {formatRole(user.role)}
                  </span>
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                aria-label="Log out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{tr('Log out', 'வெளியேறு')}</span>
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden h-10 items-center justify-center rounded-xl border border-brand-800/30 bg-white px-4 text-sm font-bold text-brand-800 transition hover:border-brand-700 hover:bg-brand-50 sm:inline-flex"
              >
                {tr('Log in', 'உள்நுழை')}
              </Link>

              <Link
                to="/register"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-accent-500 to-accent-600 px-4 text-sm font-bold text-white shadow-md shadow-accent-500/25 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-accent-500/30"
              >
                <span>{tr('Create Account', 'கணக்கு தொடங்கு')}</span>
                <ArrowRight className="h-4 w-4 hidden sm:inline" />
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 lg:hidden cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-brand-100 bg-white px-4 py-4 lg:hidden">
          {!user && (
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-brand-50 hover:text-brand-800"
                >
                  {tr(item.label, item.ta)}
                </a>
              ))}
            </nav>
          )}
          {user ? (
            <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4">
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-900 text-sm font-bold text-white"
              >
                <LayoutDashboard className="h-4 w-4 text-accent-400" />
                <span>{tr('Dashboard', 'டாஷ்போர்டு')}</span>
              </Link>
              <div className="flex items-center justify-between gap-2.5">
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center"
                >
                  <span className="leading-tight">
                    <span className="block text-sm font-bold text-brand-900">
                      {user.name || tr('Student', 'மாணவர்')}
                    </span>
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-accent-600">
                      {formatRole(user.role)}
                    </span>
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-red-50 hover:text-red-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{tr('Log out', 'வெளியேறு')}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex h-10 items-center justify-center rounded-xl border border-brand-800/30 text-sm font-bold text-brand-800"
              >
                {tr('Log in', 'உள்நுழை')}
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-accent-500 to-accent-600 text-sm font-bold text-white"
              >
                {tr('Create Account', 'கணக்கு தொடங்கு')}
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
