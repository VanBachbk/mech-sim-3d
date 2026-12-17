import { LogOut, Play, RotateCcw, Settings, X } from 'lucide-react';
import { APP_CONFIG, QualityLevel } from '../config/appConfig';
import { Language, TRANSLATIONS } from '../config/i18n';
import { useAppStore } from '../store/useAppStore';

export function MenuOverlay() {
  const phase = useAppStore((s) => s.phase);
  const menuOpen = useAppStore((s) => s.menuOpen);
  const settingsOpen = useAppStore((s) => s.settingsOpen);
  const helpOpen = useAppStore((s) => s.helpOpen);
  const settings = useAppStore((s) => s.settings);
  const t = TRANSLATIONS[settings.language];

  const setMenuOpen = useAppStore((s) => s.setMenuOpen);
  const setSettingsOpen = useAppStore((s) => s.setSettingsOpen);
  const setHelpOpen = useAppStore((s) => s.setHelpOpen);
  const triggerRespawn = useAppStore((s) => s.triggerRespawn);
  const exitToLanding = useAppStore((s) => s.exitToLanding);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const resetSettings = useAppStore((s) => s.resetSettings);

  if (phase !== 'exploring') return null;

  const resume = () => {
    setMenuOpen(false);
    setSettingsOpen(false);
    setHelpOpen(false);
    window.dispatchEvent(new Event('mechsim:request-lock'));
  };

  const qualityLabels: Record<QualityLevel, string> = {
    low: t.qualityLow,
    medium: t.qualityMedium,
    high: t.qualityHigh,
  };

  if (helpOpen) {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-neutral-950/70 p-4 backdrop-blur-sm">
        <div className="w-full max-w-md border border-neutral-700 bg-neutral-950/95 p-6 text-neutral-100 shadow-2xl">
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <h2 className="text-base font-semibold">{t.helpTitle}</h2>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              className="text-neutral-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <ul className="mt-4 space-y-2.5 text-sm text-neutral-300">
            <Row k="W A S D" desc={t.helpMove} />
            <Row k="Mouse" desc={t.helpLook} />
            <Row k="Shift" desc={t.helpSprint} />
            <Row k="E" desc={t.helpInteract} />
            <Row k="R" desc={t.helpRespawn} />
            <Row k="H" desc={t.helpToggleHelp} />
            <Row k="ESC" desc={t.helpMenu} />
            <Row k="`" desc={t.helpDebug} />
            <Row k="P (Debug)" desc={t.helpCopyJson} />
          </ul>
          <button
            type="button"
            onClick={resume}
            className="mt-6 w-full border border-sky-400 bg-sky-500/20 py-2.5 text-sm font-medium text-white transition hover:bg-sky-500/30"
          >
            {t.resumeBtn}
          </button>
        </div>
      </div>
    );
  }

  if (!menuOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-neutral-950/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md border border-neutral-700 bg-neutral-950/95 p-6 text-neutral-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
          <div>
            <h2 className="text-base font-semibold">
              {settingsOpen ? t.settingsTitle : t.menuTitle}
            </h2>
            <p className="text-[11px] font-mono text-neutral-400">{APP_CONFIG.appName}</p>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="text-neutral-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {settingsOpen ? (
          <div className="mt-5 space-y-5 text-sm">
            <div>
              <div className="mb-2 text-xs text-neutral-300">{t.languageLabel}</div>
              <div className="grid grid-cols-2 gap-2">
                {(['vi', 'en'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => updateSettings({ language: lang })}
                    className={`border py-2 text-xs font-medium transition ${
                      settings.language === lang
                        ? 'border-sky-400 bg-sky-500/20 text-white'
                        : 'border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {lang === 'vi' ? 'Tiếng Việt (VI)' : 'English (EN)'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-neutral-300">
                <span>{t.speedLabel}</span>
                <span className="font-mono text-sky-300">
                  {Math.round(settings.speedMultiplier * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.0}
                step={0.1}
                value={settings.speedMultiplier}
                onChange={(e) => updateSettings({ speedMultiplier: Number(e.target.value) })}
                className="mt-2 w-full accent-sky-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-neutral-300">
                <span>{t.sensitivityLabel}</span>
                <span className="font-mono text-sky-300">
                  {Math.round(settings.mouseSensitivity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.4}
                max={2.4}
                step={0.1}
                value={settings.mouseSensitivity}
                onChange={(e) => updateSettings({ mouseSensitivity: Number(e.target.value) })}
                className="mt-2 w-full accent-sky-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-neutral-300">
                <span>{t.eyeHeightLabel}</span>
                <span className="font-mono text-sky-300">{settings.eyeHeight.toFixed(2)} m</span>
              </div>
              <input
                type="range"
                min={1.4}
                max={1.85}
                step={0.05}
                value={settings.eyeHeight}
                onChange={(e) => updateSettings({ eyeHeight: Number(e.target.value) })}
                className="mt-2 w-full accent-sky-400"
              />
            </div>

            <div>
              <div className="mb-2 text-xs text-neutral-300">{t.qualityLabel}</div>
              <div className="grid grid-cols-3 gap-2">
                {(['low', 'medium', 'high'] as QualityLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => updateSettings({ quality: lvl })}
                    className={`border py-2 text-xs font-medium transition ${
                      settings.quality === lvl
                        ? 'border-sky-400 bg-sky-500/20 text-white'
                        : 'border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {qualityLabels[lvl]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={resetSettings}
                className="flex-1 border border-neutral-700 py-2 text-xs text-neutral-300 hover:border-neutral-500 hover:text-white"
              >
                {t.resetDefaults}
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="flex-1 border border-sky-400 bg-sky-500/20 py-2 text-xs font-medium text-white hover:bg-sky-500/30"
              >
                {t.backBtn}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 space-y-2.5">
            <button
              type="button"
              onClick={resume}
              className="flex w-full items-center justify-center gap-2 border border-sky-400 bg-sky-500/20 py-2.5 text-sm font-medium text-white hover:bg-sky-500/30"
            >
              <Play className="h-4 w-4" />
              {t.resumeBtn}
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="flex w-full items-center justify-center gap-2 border border-neutral-700 bg-neutral-900 py-2.5 text-sm text-neutral-200 hover:border-neutral-500 hover:text-white"
            >
              <Settings className="h-4 w-4" />
              {t.openSettingsBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                triggerRespawn();
                resume();
              }}
              className="flex w-full items-center justify-center gap-2 border border-neutral-700 bg-neutral-900 py-2.5 text-sm text-neutral-200 hover:border-neutral-500 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
              {t.respawnBtn}
            </button>
            <button
              type="button"
              onClick={exitToLanding}
              className="flex w-full items-center justify-center gap-2 border border-neutral-800 bg-neutral-950 py-2.5 text-sm text-neutral-400 hover:border-neutral-600 hover:text-neutral-200"
            >
              <LogOut className="h-4 w-4" />
              {t.exitLandingBtn}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ k, desc }: { k: string; desc: string }) {
  return (
    <li className="flex items-center justify-between gap-4 border-b border-neutral-800/70 pb-2 last:border-0">
      <kbd className="kbd shrink-0">{k}</kbd>
      <span className="text-right text-xs text-neutral-300">{desc}</span>
    </li>
  );
}
