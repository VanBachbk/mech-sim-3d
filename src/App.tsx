import { useMemo } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { TRANSLATIONS } from './config/i18n';
import { LabScene } from './scene/LabScene';
import { LoadingScreen } from './ui/LoadingScreen';
import { LandingScreen } from './ui/LandingScreen';
import { HUD } from './ui/HUD';
import { InfoPanel } from './ui/InfoPanel';
import { MenuOverlay } from './ui/MenuOverlay';
import { useAppStore } from './store/useAppStore';
import { isWebGLAvailable } from './utils/webgl';

export default function App() {
  const webglSupported = useMemo(() => isWebGLAvailable(), []);
  const webglLost = useAppStore((s) => s.webglLost);
  const fading = useAppStore((s) => s.fading);
  const language = useAppStore((s) => s.settings.language);
  const t = TRANSLATIONS[language];

  if (!webglSupported) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-950 p-6 text-neutral-100">
        <div className="max-w-md border border-neutral-800 bg-neutral-900 p-6 text-center">
          <AlertTriangle className="mx-auto h-10 w-10 text-amber-400" />
          <h1 className="mt-3 text-lg font-semibold">{t.webglUnsupportedTitle}</h1>
          <p className="mt-2 text-sm text-neutral-400">{t.webglUnsupportedDesc}</p>
        </div>
      </div>
    );
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-neutral-950">
      <LabScene />
      <LoadingScreen />
      <LandingScreen />
      <HUD />
      <InfoPanel />
      <MenuOverlay />

      {/* Gentle transition fade overlay */}
      <div
        className={`pointer-events-none fixed inset-0 z-50 bg-neutral-950 transition-opacity duration-300 ${
          fading ? 'opacity-65' : 'opacity-0'
        }`}
      />

      {/* WebGL context lost recovery banner */}
      {webglLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/90 p-6">
          <div className="max-w-md border border-amber-500/40 bg-neutral-900 p-6 text-center">
            <AlertTriangle className="mx-auto h-8 w-8 text-amber-400" />
            <h2 className="mt-3 text-base font-semibold text-white">{t.webglLostTitle}</h2>
            <p className="mt-2 text-xs text-neutral-400">{t.webglLostDesc}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 inline-flex items-center gap-2 border border-sky-400 bg-sky-500/20 px-4 py-2 text-xs font-medium text-white hover:bg-sky-500/30"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {t.reloadPage}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
