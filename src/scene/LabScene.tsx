import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { APP_CONFIG } from '../config/appConfig';
import { useAppStore } from '../store/useAppStore';
import { Lighting } from './Lighting';
import { ModelLoader } from './ModelLoader';
import { AnimatedMachines } from '../interaction/AnimatedMachines';
import { PlayerController } from '../player/PlayerController';
import { ColliderDebugView } from '../physics/ColliderDebugView';

/** Samples FPS and live draw calls for the Debug HUD without per-frame React updates */
function PerformanceMonitor() {
  const { gl } = useThree();
  const framesRef = useRef(0);
  const accumRef = useRef(0);

  useFrame((_, delta) => {
    framesRef.current += 1;
    accumRef.current += delta;
    if (accumRef.current >= 0.5) {
      const fps = Math.round(framesRef.current / accumRef.current);
      const store = useAppStore.getState();
      if (store.debugMode) {
        store.setFps(fps);
        if (store.modelStats && gl.info.render.calls > 0) {
          store.modelStats.drawCalls = gl.info.render.calls;
        }
      }
      framesRef.current = 0;
      accumRef.current = 0;
    }
  });

  return null;
}

export function LabScene() {
  const phase = useAppStore((s) => s.phase);
  const menuOpen = useAppStore((s) => s.menuOpen);
  const helpOpen = useAppStore((s) => s.helpOpen);
  const selectedMachineId = useAppStore((s) => s.selectedMachineId);
  const quality = useAppStore((s) => s.settings.quality);
  const preset = APP_CONFIG.qualityPresets[quality];

  const [tabVisible, setTabVisible] = useState(true);
  const canvasDomRef = useRef<HTMLCanvasElement | null>(null);

  // Pause rendering when browser tab is hidden to save GPU/battery
  useEffect(() => {
    const onVisChange = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  const handleCanvasClick = () => {
    const store = useAppStore.getState();
    if (store.phase !== 'exploring' || store.menuOpen || store.helpOpen || store.selectedMachineId)
      return;
    // When in debug mode and unlocked, let clicks inspect meshes unless user double-clicks or uses lock button;
    // in normal mode, clicking the scene immediately locks pointer for smooth first-person look.
    if (!store.debugMode && canvasDomRef.current && !document.pointerLockElement) {
      canvasDomRef.current.requestPointerLock?.();
    }
  };

  return (
    <div
      className={`fixed inset-0 transition-[filter] duration-500 ${
        phase === 'landing' ? 'blur-[3px] scale-[1.01]' : 'blur-0 scale-100'
      }`}
      onClick={handleCanvasClick}
    >
      <Canvas
        frameloop={tabVisible ? 'always' : 'never'}
        dpr={preset.dpr}
        shadows={preset.shadows}
        camera={{
          fov: 62,
          near: 0.08,
          far: 60,
          position: [
            APP_CONFIG.spawn.position[0],
            APP_CONFIG.player.defaultEyeHeight,
            APP_CONFIG.spawn.position[2],
          ],
        }}
        gl={{
          antialias: preset.antialias,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
        onCreated={({ gl }) => {
          canvasDomRef.current = gl.domElement;
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            useAppStore.getState().setWebglLost(true);
          });
          gl.domElement.addEventListener('webglcontextrestored', () => {
            useAppStore.getState().setWebglLost(false);
          });
        }}
      >
        <Lighting />
        <ModelLoader />
        <AnimatedMachines />
        <PlayerController />
        <ColliderDebugView />
        <PerformanceMonitor />
      </Canvas>

      {/* Clickable pointer-lock helper exposed via window for HUD lock button */}
      {phase === 'exploring' && !menuOpen && !helpOpen && !selectedMachineId && (
        <PointerLockBridge canvasRef={canvasDomRef} />
      )}
    </div>
  );
}

function PointerLockBridge({
  canvasRef,
}: {
  canvasRef: React.MutableRefObject<HTMLCanvasElement | null>;
}) {
  useEffect(() => {
    const handler = () => {
      canvasRef.current?.requestPointerLock?.();
    };
    window.addEventListener('mechsim:request-lock', handler);
    return () => window.removeEventListener('mechsim:request-lock', handler);
  }, [canvasRef]);
  return null;
}
