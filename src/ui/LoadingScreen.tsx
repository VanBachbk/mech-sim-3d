import { AlertTriangle, RefreshCw } from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { TRANSLATIONS } from '../config/i18n';
import { useAppStore } from '../store/useAppStore';
import { formatBytesMB } from '../utils/webgl';

export function LoadingScreen() {
  const modelLoaded = useAppStore((s) => s.modelLoaded);
  const loadProgress = useAppStore((s) => s.loadProgress);
  const loadedBytes = useAppStore((s) => s.loadedBytes);
  const totalBytes = useAppStore((s) => s.totalBytes);
  const loadError = useAppStore((s) => s.loadError);
  const retryLoad = useAppStore((s) => s.retryLoad);
  const language = useAppStore((s) => s.settings.language);
  const t = TRANSLATIONS[language];

  if (modelLoaded && !loadError) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-neutral-950/95 px-6 text-neutral-100">
      <div className="w-full max-w-md border border-neutral-800 bg-neutral-900/80 p-8 backdrop-blur-md">
        <div className="mb-1 text-xs font-mono uppercase tracking-[0.22em] text-sky-400">
          Virtual Laboratory Environment
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          {APP_CONFIG.appName}
        </h1>
        <p className="mt-1 text-sm text-neutral-400">{APP_CONFIG.subtitle}</p>

        {loadError ? (
          <div className="mt-6 border border-red-900/70 bg-red-950/40 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
              <div className="text-sm text-red-200">{loadError}</div>
            </div>
            <button
              type="button"
              onClick={retryLoad}
              className="mt-4 inline-flex items-center gap-2 border border-sky-500/60 bg-sky-500/15 px-4 py-2 text-sm font-medium text-sky-200 transition hover:bg-sky-500/25 focus:outline-none focus:ring-2 focus:ring-sky-400"
            >
              <RefreshCw className="h-4 w-4" />
              {t.retryLoad}
            </button>
          </div>
        ) : (
          <div className="mt-8">
            <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
              <span>{t.loadingModel}</span>
              <span>{Math.round(loadProgress)}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden bg-neutral-800">
              <div
                className="h-full bg-sky-400 transition-all duration-150"
                style={{ width: `${loadProgress}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-neutral-500">
              <span>Draco GLB</span>
              <span>
                {totalBytes > 0
                  ? `${formatBytesMB(loadedBytes)} / ${formatBytesMB(totalBytes)}`
                  : t.connecting}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
