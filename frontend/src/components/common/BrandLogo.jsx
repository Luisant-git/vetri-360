import { Link } from 'react-router-dom';

export default function BrandLogo({ dark = false, showTagline = true }) {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 group focus:outline-none"
      aria-label="Vetri360 Home"
    >
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-700 to-brand-900 shadow-md shadow-brand-900/20 ring-1 ring-white/15 transition-transform duration-200 group-hover:scale-105">
        <svg
          viewBox="0 0 36 36"
          className="h-6 w-6"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M8 10L18 27L28 10"
            stroke="#FFFFFF"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="10" r="3.2" fill="#F97316" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display text-xl font-extrabold tracking-tight ${
            dark ? 'text-white' : 'text-brand-900'
          }`}
        >
          Vetri<span className="text-accent-500">360</span>
        </span>
        {showTagline && (
          <span
            className={`mt-0.5 text-[10px] font-bold uppercase tracking-[0.14em] ${
              dark ? 'text-brand-100/75' : 'text-slate-500'
            }`}
          >
            Student Portal
          </span>
        )}
      </div>
    </Link>
  );
}
