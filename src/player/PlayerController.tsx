import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { APP_CONFIG } from '../config/appConfig';
import { TRANSLATIONS } from '../config/i18n';
import { LAB_MACHINES } from '../interaction/AnimatedMachines';
import { resolvePlayerCollision } from '../physics/collision';
import { useAppStore } from '../store/useAppStore';
import { InputManager } from './InputManager';

const DOOR_CENTER_X = 7.91;
const DOOR_CENTER_Z = 0.0;
const DOOR_INTERACT_DIST = 2.25;
const DOOR_AUTO_CLOSE_SEC = 4.0;

const FORWARD_VEC = new THREE.Vector3();
const RIGHT_VEC = new THREE.Vector3();
const DESIRED_VEL = new THREE.Vector3();
const CAM_DIR = new THREE.Vector3();
const TO_TARGET = new THREE.Vector3();
const EULER = new THREE.Euler(0, 0, 0, 'YXZ');

/**
 * First-person player controller:
 * - WASD movement + Shift sprint with smooth acceleration/deceleration (no jumping)
 * - Pointer Lock mouse look with ±80° pitch clamp
 * - Capsule collision (r=0.3m, h=1.7m) sliding along walls/furniture
 * - Keyboard shortcuts: R (respawn), H (help), ` (debug), P (copy JSON coords in debug)
 */
export function PlayerController() {
  const { camera, gl } = useThree();
  const phase = useAppStore((s) => s.phase);
  const menuOpen = useAppStore((s) => s.menuOpen);
  const helpOpen = useAppStore((s) => s.helpOpen);
  const selectedMachineId = useAppStore((s) => s.selectedMachineId);
  const respawnNonce = useAppStore((s) => s.respawnNonce);
  const settings = useAppStore((s) => s.settings);

  const inputRef = useRef<InputManager>(new InputManager());
  const posRef = useRef<THREE.Vector3>(
    new THREE.Vector3(...APP_CONFIG.spawn.position)
  );
  const velRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const yawRef = useRef<number>(APP_CONFIG.spawn.yaw);
  const pitchRef = useRef<number>(APP_CONFIG.spawn.pitch);
  const telemetryAccumRef = useRef<number>(0);
  const doorOpenTimerRef = useRef<number>(0);

  // Sync camera immediately to spawn
  const resetToSpawn = () => {
    const [sx, sy, sz] = APP_CONFIG.spawn.position;
    posRef.current.set(sx, sy, sz);
    velRef.current.set(0, 0, 0);
    yawRef.current = APP_CONFIG.spawn.yaw;
    pitchRef.current = APP_CONFIG.spawn.pitch;
    camera.position.set(sx, sy + useAppStore.getState().settings.eyeHeight, sz);
    EULER.set(pitchRef.current, yawRef.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(EULER);
    useAppStore
      .getState()
      .setPlayerTelemetry([sx, sy, sz], yawRef.current, pitchRef.current);
  };

  // Initial spawn + respawn trigger
  useEffect(() => {
    resetToSpawn();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [respawnNonce]);

  // Enable/disable movement input based on app state
  useEffect(() => {
    const canControl = phase === 'exploring' && !menuOpen && !helpOpen && !selectedMachineId;
    inputRef.current.setEnabled(canControl);
  }, [phase, menuOpen, helpOpen, selectedMachineId]);

  // Pointer lock listener + global keyboard shortcuts
  useEffect(() => {
    const input = inputRef.current;

    const handlePointerLockChange = () => {
      const locked = document.pointerLockElement === gl.domElement;
      const store = useAppStore.getState();
      store.setPointerLocked(locked);
      if (!locked) {
        input.clear();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const store = useAppStore.getState();

      // Toggle debug mode with backquote (`)
      if (e.code === 'Backquote') {
        e.preventDefault();
        store.toggleDebugMode();
        return;
      }

      if (store.phase !== 'exploring') return;

      // ESC closes InfoPanel / Help / Settings first, otherwise toggles Pause Menu
      if (e.code === 'Escape') {
        if (store.selectedMachineId) {
          store.setSelectedMachineId(null);
          window.dispatchEvent(new Event('mechsim:request-lock'));
        } else if (store.helpOpen) {
          store.setHelpOpen(false);
        } else if (store.settingsOpen) {
          store.setSettingsOpen(false);
        } else {
          store.setMenuOpen(!store.menuOpen);
        }
        return;
      }

      // Help overlay toggle
      if (e.code === 'KeyH' && !store.menuOpen) {
        e.preventDefault();
        store.dismissInitialHint();
        store.setHelpOpen(!store.helpOpen);
        if (!store.helpOpen && document.pointerLockElement) {
          document.exitPointerLock();
        }
        return;
      }

      // Respawn at entrance
      if (e.code === 'KeyR' && !store.menuOpen && !store.helpOpen) {
        e.preventDefault();
        store.triggerRespawn();
        store.showToast(TRANSLATIONS[store.settings.language].toastRespawn);
        return;
      }

      // Interact (E): open nearest machine InfoPanel OR toggle entrance door
      if (e.code === 'KeyE' && !store.menuOpen && !store.helpOpen) {
        if (store.selectedMachineId) {
          e.preventDefault();
          store.setSelectedMachineId(null);
          window.dispatchEvent(new Event('mechsim:request-lock'));
          return;
        }
        if (store.nearestMachineId) {
          e.preventDefault();
          store.setSelectedMachineId(store.nearestMachineId);
          return;
        }
        if (store.nearDoor) {
          e.preventDefault();
          const nextOpen = !store.doorOpen;
          store.setDoorOpen(nextOpen);
          doorOpenTimerRef.current = 0;
          const t = TRANSLATIONS[store.settings.language];
          store.showToast(nextOpen ? t.toastDoorOpened : t.toastDoorClosed);
          return;
        }
      }

      // Debug coordinate copy (P)
      if (e.code === 'KeyP' && store.debugMode) {
        e.preventDefault();
        const p = posRef.current;
        const eyeY = p.y + store.settings.eyeHeight;
        const lookDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
        const payload = {
          position: [
            Number(p.x.toFixed(3)),
            Number(eyeY.toFixed(3)),
            Number(p.z.toFixed(3)),
          ],
          floorPosition: [
            Number(p.x.toFixed(3)),
            Number(p.y.toFixed(3)),
            Number(p.z.toFixed(3)),
          ],
          yawRad: Number(yawRef.current.toFixed(4)),
          pitchRad: Number(pitchRef.current.toFixed(4)),
          lookDirection: [
            Number(lookDir.x.toFixed(3)),
            Number(lookDir.y.toFixed(3)),
            Number(lookDir.z.toFixed(3)),
          ],
        };
        const json = JSON.stringify(payload, null, 2);
        console.log('[MECH SIM 3D Debug] Copied coordinate JSON:\n', json);
        const t = TRANSLATIONS[store.settings.language];
        if (navigator.clipboard?.writeText) {
          navigator.clipboard
            .writeText(json)
            .then(() => store.showToast(t.toastCopiedJson))
            .catch(() => store.showToast(t.toastLoggedJson));
        } else {
          store.showToast(t.toastLoggedJson);
        }
        return;
      }

      input.onKeyDown(e);
    };

    const handleKeyUp = (e: KeyboardEvent) => input.onKeyUp(e);
    const handleMouseMove = (e: MouseEvent) => input.onMouseMove(e);
    const handleBlur = () => input.clear();

    document.addEventListener('pointerlockchange', handlePointerLockChange);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('blur', handleBlur);
    };
  }, [camera, gl]);

  // Frame update loop
  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05); // Cap delta to prevent collision tunneling on frame spikes

    // Subtle idle camera sway on Landing screen
    if (phase === 'landing') {
      const t = state.clock.elapsedTime;
      const [sx, sy, sz] = APP_CONFIG.spawn.position;
      camera.position.set(sx + Math.sin(t * 0.18) * 0.25, sy + settings.eyeHeight, sz - 0.4);
      EULER.set(-0.04, Math.sin(t * 0.12) * 0.22, 0, 'YXZ');
      camera.quaternion.setFromEuler(EULER);
      return;
    }

    if (menuOpen || helpOpen || selectedMachineId) {
      velRef.current.set(0, 0, 0);
      return;
    }

    const inputState = inputRef.current.consumeFrameState();

    // Mouse look (Pointer Lock)
    if (inputState.lookDeltaX !== 0 || inputState.lookDeltaY !== 0) {
      const sens = APP_CONFIG.player.defaultMouseSensitivity * settings.mouseSensitivity;
      yawRef.current -= inputState.lookDeltaX * sens;
      pitchRef.current = Math.max(
        -APP_CONFIG.player.maxPitchRad,
        Math.min(APP_CONFIG.player.maxPitchRad, pitchRef.current - inputState.lookDeltaY * sens)
      );
    }

    // Horizontal movement vectors from yaw only (no flying/jumping)
    FORWARD_VEC.set(-Math.sin(yawRef.current), 0, -Math.cos(yawRef.current));
    RIGHT_VEC.set(Math.cos(yawRef.current), 0, -Math.sin(yawRef.current));

    const baseSpeed = inputState.sprint
      ? APP_CONFIG.player.sprintSpeed
      : APP_CONFIG.player.walkSpeed;
    const maxSpeed = baseSpeed * settings.speedMultiplier;

    DESIRED_VEL.set(0, 0, 0)
      .addScaledVector(FORWARD_VEC, inputState.forward * maxSpeed)
      .addScaledVector(RIGHT_VEC, inputState.right * maxSpeed);

    // Smooth acceleration / deceleration
    const hasInput = Math.abs(inputState.forward) > 0.01 || Math.abs(inputState.right) > 0.01;
    const rate = hasInput ? APP_CONFIG.player.acceleration : APP_CONFIG.player.deceleration;
    const alpha = 1 - Math.exp(-rate * dt);
    velRef.current.lerp(DESIRED_VEL, alpha);

    // Sub-stepped movement + capsule collision for smooth sliding without tunneling
    const storeState = useAppStore.getState();
    const nextX = posRef.current.x + velRef.current.x * dt;
    const nextZ = posRef.current.z + velRef.current.z * dt;
    const [resolvedX, resolvedZ] = resolvePlayerCollision(
      nextX,
      nextZ,
      APP_CONFIG.player.capsuleRadius,
      APP_CONFIG.player.capsuleHeight,
      storeState.doorOpen
    );

    // Zero velocity component if blocked so player doesn't build momentum into a wall
    if (Math.abs(resolvedX - nextX) > 1e-4) velRef.current.x *= 0.25;
    if (Math.abs(resolvedZ - nextZ) > 1e-4) velRef.current.z *= 0.25;

    posRef.current.x = resolvedX;
    posRef.current.z = resolvedZ;

    // Detect interactive machine ONLY when player is both within radius AND looking at it
    CAM_DIR.set(0, 0, -1).applyQuaternion(camera.quaternion);
    let bestId: string | null = null;
    let bestScore = -Infinity;
    for (let i = 0; i < LAB_MACHINES.length; i++) {
      const m = LAB_MACHINES[i];
      const d = Math.hypot(
        posRef.current.x - m.interactPos[0],
        posRef.current.z - m.interactPos[2]
      );
      if (d > m.interactRadius) continue;
      TO_TARGET.set(
        m.interactPos[0] - camera.position.x,
        m.interactPos[1] - camera.position.y,
        m.interactPos[2] - camera.position.z
      ).normalize();
      const dot = CAM_DIR.dot(TO_TARGET);
      // Require looking within ~30 deg cone of the object
      if (dot >= 0.86 && dot > bestScore) {
        bestScore = dot;
        bestId = m.id;
      }
    }
    storeState.setNearestMachineId(bestId);

    // Auto-closing entrance door proximity (only show prompt when looking toward door)
    const doorDist = Math.hypot(
      posRef.current.x - DOOR_CENTER_X,
      posRef.current.z - DOOR_CENTER_Z
    );
    TO_TARGET.set(
      DOOR_CENTER_X - camera.position.x,
      1.1 - camera.position.y,
      DOOR_CENTER_Z - camera.position.z
    ).normalize();
    const lookingAtDoor = CAM_DIR.dot(TO_TARGET) >= 0.8;
    storeState.setNearDoor(doorDist <= DOOR_INTERACT_DIST && lookingAtDoor);
    if (storeState.doorOpen) {
      doorOpenTimerRef.current += dt;
      // Only auto-close when player is safely clear of the doorway swing plane (z < -0.45)
      if (
        (doorOpenTimerRef.current >= DOOR_AUTO_CLOSE_SEC || doorDist > 2.6) &&
        posRef.current.z < -0.45
      ) {
        doorOpenTimerRef.current = 0;
        storeState.setDoorOpen(false);
      }
    } else {
      doorOpenTimerRef.current = 0;
    }

    // Update camera transform (near plane 0.08m < capsule radius 0.30m ensures no wall clipping)
    camera.position.set(posRef.current.x, posRef.current.y + settings.eyeHeight, posRef.current.z);
    EULER.set(pitchRef.current, yawRef.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(EULER);

    // Throttled telemetry update for Debug HUD (~12 Hz)
    telemetryAccumRef.current += dt;
    if (telemetryAccumRef.current >= 0.08) {
      telemetryAccumRef.current = 0;
      useAppStore
        .getState()
        .setPlayerTelemetry(
          [posRef.current.x, posRef.current.y, posRef.current.z],
          yawRef.current,
          pitchRef.current
        );
    }
  });

  return null;
}
