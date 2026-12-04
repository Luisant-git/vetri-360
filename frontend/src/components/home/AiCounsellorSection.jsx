import { Link } from 'react-router-dom';
import {
  MessageSquare,
  Mic,
  TrendingUp,
  Headphones,
  ArrowRight,
  Bot,
} from 'lucide-react';
import { AI_FEATURES } from '../../data/landingData';
import SectionHeader from '../common/SectionHeader';
import { useLang } from '../../context/LanguageContext';

const ICON_MAP = {
  Sparkles: MessageSquare,
  Mic,
  TrendingUp,
  Headphones,
};

export default function AiCounsellorSection() {
  const { t } = useLang();
  return (
    <section
      id="ai-counsellor"
      className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 py-16 text-white sm:py-20"
    >
      <div className="grid w-full items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:px-14 xl:px-20">
        {/* Left AI Conversation Visual */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-5 backdrop-blur-md sm:p-6">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-500 text-white">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  {t('Yazhini AI Counsellor')}
                </h3>
                <p className="text-xs text-brand-100/75">
                  {t('24/7 Tamil & English Guidance')}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3 text-sm">
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-brand-700/70 px-4 py-2.5 text-brand-50">
                My 12th cut-off is 184.5 (BC). Which CSE colleges are safe in
                Tamil Nadu?
              </div>
              <div className="max-w-[92%] rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-slate-800">
                <p className="text-[11px] font-bold uppercase tracking-wider text-accent-600">
                  Yazhini AI · Cut-off Match
                </p>
                <p className="mt-1 text-sm leading-relaxed">
                  Based on 2023–2026 TNEA data, you have{' '}
                  <strong className="text-brand-800">12 Safe</strong> and{' '}
                  <strong className="text-accent-600">6 Target</strong> CSE
                  options, plus 2 matching state scholarships.
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-brand-950/50 px-3.5 py-2 text-xs text-brand-100/80">
              <span>{t('Voice & text ready')}</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-accent-400">
                <Mic className="h-3.5 w-3.5" /> {t('Speak in தமிழ்')}
              </span>
            </div>
          </div>
        </div>

        {/* Right Copy & 4 Features */}
        <div className="lg:col-span-7">
          <SectionHeader
            eyebrow="Vetri360 AI"
            title="Meet your AI career counsellor"
            description="Available day and night, trained on our verified cut-off, fee, scholarship and career data."
            align="left"
            light
          />

          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {AI_FEATURES.map((item) => {
              const Icon = ICON_MAP[item.icon] || MessageSquare;
              return (
                <div
                  key={item.title}
                  className="flex gap-3.5 rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-accent-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-white sm:text-base">
                      {t(item.title)}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-brand -100/80 sm:text-sm">
                      {t(item.description)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-7">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-accent-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-accent-600"
            >
              <span>{t('Try Vetri360 AI Free')}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
