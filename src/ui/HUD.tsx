import { useEffect } from 'react';
import {
  Bug,
  DoorOpen,
  Globe,
  HelpCircle,
  Maximize2,
  Menu,
  MousePointerClick,
  RotateCcw,
  Settings,
  X,
} from 'lucide-react';
import { APP_CONFIG } from '../config/appConfig';
import { TRANSLATIONS } from '../config/i18n';
import { LAB_MACHINES } from '../interaction/AnimatedMachines';
import { useAppStore } from '../store/useAppStore';

export function HUD() {
  const phase = useAppStore((s) => s.phase);
  const isPointerLocked = useAppStore((s) => s.isPointerLocked);
  const menuOpen = useAppStore((s) => s.menuOpen);
  const helpOpen = useAppStore((s) => s.helpOpen);
  const showInitialHint = useAppStore((s) => s.showInitialHint);
  const debugMode = useAppStore((s) => s.debugMode);
  const fps = useAppStore((s) => s.fps);
  const playerPos = useAppStore((s) => s.playerPos);
  const playerYaw = useAppStore((s) => s.playerYaw);
  const playerPitch = useAppStore((s) => s.playerPitch);
  const modelStats = useAppStore((s) => s.modelStats);
  const pickedMesh = useAppStore((s) => s.pickedMesh);
  const toastMessage = useAppStore((s) => s.toastMessage);
  const nearDoor = useAppStore((s) => s.nearDoor);
  const doorOpen = useAppStore((s) => s.doorOpen);
  const nearestMachineId = useAppStore((s) => s.nearestMachineId);
  const selectedMachineId = useAppStore((s) => s.selectedMachineId);
  const setSelectedMachineId = useAppStore((s) => s.setSelectedMachineId);
  const eyeHeight = useAppStore((s) => s.settings.eyeHeight);
  const language = useAppStore((s) => s.settings.language);
  const t = TRANSLATIONS[language];

  const dismissInitialHint = useAppStore((s) => s.dismissInitialHint);
  const setMenuOpen = useAppStore((s) => s.setMenuOpen);
  const setSettingsOpen = useAppStore((s) => s.setSettingsOpen);
  const setHelpOpen = useAppStore((s) => s.setHelpOpen);
  const triggerRespawn = useAppStore((s) => s.triggerRespawn);
  const toggleDebugMode = useAppStore((s) => s.toggleDebugMode);
  const toggleLanguage = useAppStore((s) => s.toggleLanguage);
  const toggleDoor = useAppStore((s) => s.toggleDoor);

  useEffect(() => {
    if (phase !== 'exploring' || !showInitialHint) return;
    const id = window.setTimeout(() => dismissInitialHint(), APP_CONFIG.helpAutoHideMs);
    return () => window.clearTimeout(id);
  }, [phase, showInitialHint, dismissInitialHint]);

  if (phase !== 'exploring') return null;

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const requestLock = () => {
    window.dispatchEvent(new Event('mechsim:request-lock'));
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20">
      {/* Top bar */}
      <div className="flex items-start justify-between p-4">
        <div className="pointer-events-auto border border-neutral-700/60 bg-neutral-950/65 px-3.5 py-2 backdrop-blur-md">
          <div className="text-xs font-semibold tracking-wider text-white">
            {APP_CONFIG.appName}
          </div>
          <div className="text-[10px] font-mono text-neutral-400">{t.hudSubtitle}</div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            title={t.tipLang}
            onClick={toggleLanguage}
            className="flex h-9 items-center gap-1.5 border border-neutral-700/60 bg-neutral-950/65 px-2.5 font-mono text-[11px] text-neutral-200 backdrop-blur-md transition hover:border-sky-400 hover:text-white"
          >
            <Globe className="h-3.5 w-3.5 text-sky-400" />
            <span>{language.toUpperCase()}</span>
          </button>
          <IconButton
            title={t.tipHelp}
            onClick={() => {
              dismissInitialHint();
              setHelpOpen(!helpOpen);
            }}
          >
            <HelpCircle className="h-4 w-4" />
          </IconButton>
          <IconButton title={t.tipRespawn} onClick={triggerRespawn}>
            <RotateCcw className="h-4 w-4" />
          </IconButton>
          <IconButton
            title={t.tipSettings}
            onClick={() => {
              setMenuOpen(true);
              setSettingsOpen(true);
            }}
          >
            <Settings className="h-4 w-4" />
          </IconButton>
          <IconButton title={t.tipFullscreen} onClick={toggleFullscreen}>
            <Maximize2 className="h-4 w-4" />
          </IconButton>
          <IconButton title={t.tipDebug} active={debugMode} onClick={toggleDebugMode}>
            <Bug className="h-4 w-4" />
          </IconButton>
          <IconButton title={t.tipMenu} onClick={() => setMenuOpen(!menuOpen)}>
            <Menu className="h-4 w-4" />
          </IconButton>
        </div>
      </div>

      {/* Subtle center reticle when pointer locked */}
      {isPointerLocked && !menuOpen && !helpOpen && (
        <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="h-1.5 w-1.5 rounded-full border border-white/80 bg-sky-400/80 shadow" />
        </div>
      )}

      {/* Nearest Interactive Machine Prompt (CKAS, NAO, Hexapod, InMoov) */}
      {nearestMachineId && !selectedMachineId && !menuOpen && !helpOpen && (
        <div className="fixed left-1/2 top-[58%] -translate-x-1/2">
          {(() => {
            const m = LAB_MACHINES.find((x) => x.id === nearestMachineId);
            if (!m) return null;
            return (
              <button
                type="button"
                onClick={() => setSelectedMachineId(m.id)}
                className="pointer-events-auto flex flex-col items-center border border-sky-400/70 bg-neutral-950/85 px-4 py-2 text-center shadow-lg backdrop-blur-md transition hover:bg-neutral-900"
              >
                <span className="text-xs font-semibold text-white">{m.name[language]}</span>
                <span className="mt-0.5 text-[11px] font-mono text-sky-300">
                  {language === 'vi'
                    ? 'Nhấn E xem & điều khiển · Click trực tiếp để bật/tắt chuyển động'
                    : 'Press E to inspect & control · Click directly to toggle motion'}
                </span>
              </button>
            );
          })()}
        </div>
      )}

      {/* Entrance Door Interaction Prompt */}
      {nearDoor && !nearestMachineId && !selectedMachineId && !menuOpen && !helpOpen && (
        <div className="fixed left-1/2 top-[58%] -translate-x-1/2">
          <button
            type="button"
            onClick={toggleDoor}
            className="pointer-events-auto inline-flex items-center gap-2 border border-sky-400/60 bg-neutral-950/85 px-3.5 py-2 text-xs text-neutral-100 shadow-lg backdrop-blur-md transition hover:bg-neutral-900"
          >
            <DoorOpen className="h-4 w-4 text-sky-400" />
            <span>{doorOpen ? t.doorClosePrompt : t.doorOpenPrompt}</span>
          </button>
        </div>
      )}

      {/* Pointer unlock prompt */}
      {!isPointerLocked && !menuOpen && !helpOpen && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2">
          <button
            type="button"
            onClick={requestLock}
            className="pointer-events-auto inline-flex items-center gap-2 border border-sky-500/50 bg-neutral-950/80 px-4 py-2 text-xs font-medium text-neutral-100 shadow-lg backdrop-blur-md transition hover:border-sky-400 hover:bg-neutral-900"
          >
            <MousePointerClick className="h-4 w-4 text-sky-400" />
            <span>{debugMode ? t.lockPromptDebug : t.lockPromptNormal}</span>
          </button>
        </div>
      )}

      {/* Initial short control hint */}
      {showInitialHint && !menuOpen && !helpOpen && (
        <div className="pointer-events-auto fixed bottom-20 left-1/2 w-[92%] max-w-lg -translate-x-1/2 border border-neutral-700/70 bg-neutral-950/80 px-4 py-3 text-xs text-neutral-200 backdrop-blur-md">
          <div className="flex items-start justify-between gap-3">
            <div className="leading-relaxed">
              <span className="font-semibold text-sky-300">{t.quickControlsLabel}</span>{' '}
              <kbd className="kbd">WASD</kbd> {t.quickControlsMove} ·{' '}
              <kbd className="kbd">Shift</kbd> {t.quickControlsSprint} ·{' '}
              <kbd className="kbd">Mouse</kbd> {t.quickControlsLook} ·{' '}
              <kbd className="kbd">R</kbd> {t.quickControlsRespawn} ·{' '}
              <kbd className="kbd">H</kbd> {t.quickControlsHelp} ·{' '}
              <kbd className="kbd">ESC</kbd> {t.quickControlsMenu}
            </div>
            <button
              type="button"
              onClick={dismissInitialHint}
              aria-label="Close"
              className="text-neutral-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed left-1/2 top-16 -translate-x-1/2 border border-sky-500/50 bg-neutral-950/90 px-4 py-2 text-xs font-mono text-sky-200 shadow-lg backdrop-blur-md">
          {toastMessage}
        </div>
      )}

      {/* Debug Panel (` or ?debug=1) */}
      {debugMode && (
        <div className="pointer-events-auto fixed left-4 top-20 w-72 border border-sky-500/40 bg-neutral-950/85 p-3 font-mono text-[11px] text-neutral-200 backdrop-blur-md">
          <div className="mb-2 flex items-center justify-between border-b border-neutral-800 pb-1.5">
            <span className="font-semibold text-sky-400">DEBUG &amp; COORDS</span>
            <span className="text-emerald-400">{fps} FPS</span>
          </div>
          <div className="space-y-1 text-neutral-300">
            <div>
              Pos (m):{' '}
              <span className="text-white">
                [{playerPos[0].toFixed(2)}, {(playerPos[1] + eyeHeight).toFixed(2)},{' '}
                {playerPos[2].toFixed(2)}]
              </span>
            </div>
            <div>
              Yaw / Pitch:{' '}
              <span className="text-white">
                {((playerYaw * 180) / Math.PI).toFixed(1)}° /{' '}
                {((playerPitch * 180) / Math.PI).toFixed(1)}°
              </span>
            </div>
            {modelStats && (
              <div className="pt-1 text-[10px] text-neutral-400">
                Meshes: {modelStats.meshCount} · Tris:{' '}
                {(modelStats.triangleCount / 1_000_000).toFixed(2)}M · Calls:{' '}
                {modelStats.drawCalls}
              </div>
            )}
          </div>

          {pickedMesh && (
            <div className="mt-2 border-t border-neutral-800 pt-2 text-[10px]">
              <div className="text-amber-300">Mesh: {pickedMesh.name}</div>
              <div className="text-neutral-300">
                Hit: [{pickedMesh.point.join(', ')}] ({pickedMesh.distance}m)
              </div>
            </div>
          )}

          <div className="mt-2 border-t border-neutral-800 pt-1.5 text-[10px] text-neutral-400">
            {t.debugFooter}
          </div>
        </div>
      )}
    </div>
  );
}

function IconButton({
  children,
  title,
  active,
  onClick,
}: {
  children: React.ReactNode;
  title: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      className={`flex h-9 w-9 items-center justify-center border backdrop-blur-md transition focus:outline-none focus:ring-2 focus:ring-sky-400 ${
        active
          ? 'border-sky-400 bg-sky-500/25 text-sky-200'
          : 'border-neutral-700/60 bg-neutral-950/65 text-neutral-200 hover:border-neutral-500 hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}
