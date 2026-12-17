import { ArrowRight, Globe } from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { TRANSLATIONS } from '../config/i18n';
import { useAppStore } from '../store/useAppStore';

export function LandingScreen() {
  const phase = useAppStore((s) => s.phase);
  const modelLoaded = useAppStore((s) => s.modelLoaded);
  const enterLab = useAppStore((s) => s.enterLab);
  const language = useAppStore((s) => s.settings.language);
  const toggleLanguage = useAppStore((s) => s.toggleLanguage);
  const t = TRANSLATIONS[language];

  if (phase !== 'landing' || !modelLoaded) return null;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-neutral-950/55 px-6 backdrop-blur-[2px]">
      {/* Language Switcher top-right */}
      <button
        type="button"
        onClick={toggleLanguage}
        className="fixed right-5 top-5 inline-flex items-center gap-2 border border-neutral-700/70 bg-neutral-950/75 px-3 py-1.5 text-xs font-mono text-neutral-200 backdrop-blur-md transition hover:border-sky-400 hover:text-white"
      >
        <Globe className="h-3.5 w-3.5 text-sky-400" />
        <span>{language === 'vi' ? 'VI / EN' : 'EN / VI'}</span>
      </button>

      <div className="w-full max-w-xl border border-neutral-700/70 bg-neutral-950/75 p-10 text-center shadow-2xl backdrop-blur-md">
        <div className="mb-3 inline-block border border-sky-500/40 bg-sky-500/10 px-3 py-1 text-[11px] font-mono uppercase tracking-[0.2em] text-sky-300">
          {t.virtualLabBadge}
        </div>
        <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
          {APP_CONFIG.appName}
        </h1>
        <p className="mt-2 text-sm font-mono tracking-wide text-sky-300/90">
          {APP_CONFIG.subtitle}
        </p>
        <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-neutral-300">
          {t.tagline}
        </p>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={enterLab}
            className="group inline-flex items-center gap-3 border border-sky-400 bg-sky-500/20 px-7 py-3.5 text-sm font-semibold tracking-wider text-white transition hover:bg-sky-500/35 focus:outline-none focus:ring-2 focus:ring-sky-400"
          >
            <span>{t.enterLabBtn}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        <p className="mt-6 text-xs font-mono text-neutral-400">{t.landingHint}</p>
      </div>
    </div>
  );
}
