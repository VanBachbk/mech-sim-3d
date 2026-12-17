import { useEffect, useRef, useState } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import rawMachines from '../data/machines.json';
import { APP_CONFIG } from '../config/appConfig';
import { useAppStore } from '../store/useAppStore';

export interface MachineConfig {
  id: string;
  modelUrl: string;
  position: [number, number, number];
  rotationY: number;
  interactPos: [number, number, number];
  interactRadius: number;
  type: string;
  hasMotion: boolean;
  name: { vi: string; en: string };
  shortDesc: { vi: string; en: string };
  objective: { vi: string; en: string };
  principle: { vi: string; en: string };
  components: { vi: string[]; en: string[] };
  technologies: string[];
}

export const LAB_MACHINES: MachineConfig[] = rawMachines as MachineConfig[];

const Y_AXIS = new THREE.Vector3(0, 1, 0);
const Z_AXIS = new THREE.Vector3(0, 0, 1);
const QUAT_TMP = new THREE.Quaternion();

interface JointRest {
  obj: THREE.Object3D;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  baseQuat: THREE.Quaternion;
  baseScale: THREE.Vector3;
}

function captureJoint(root: THREE.Object3D, name: string): JointRest | null {
  const obj = root.getObjectByName(name);
  if (!obj) return null;
  return {
    obj,
    basePos: obj.position.clone(),
    baseRot: obj.rotation.clone(),
    baseQuat: obj.quaternion.clone(),
    baseScale: obj.scale.clone(),
  };
}

function SingleAnimatedMachine({ config }: { config: MachineConfig }) {
  const [scene, setScene] = useState<THREE.Group | null>(null);
  const blendRef = useRef(0);
  const timeRef = useRef(0);
  const jointsRef = useRef<Record<string, JointRest | null>>({});

  useEffect(() => {
    let cancelled = false;
    const draco = new DRACOLoader();
    draco.setDecoderPath(APP_CONFIG.dracoDecoderPath);
    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);

    let loaded: THREE.Group | null = null;
    loader.load(
      `${config.modelUrl}?v=10`,
      (gltf) => {
        if (cancelled) return;
        loaded = gltf.scene;
        loaded.traverse((o) => {
          if (o instanceof THREE.Mesh) {
            o.frustumCulled = true;
          }
        });

        const j: Record<string, JointRest | null> = {};
        if (config.id === 'ckas') {
          j.platform = captureJoint(loaded, 'CKAS_Motion_Platform');
          j.shroudTop = captureJoint(loaded, 'Shroud_Top');
          j.wheel = captureJoint(loaded, 'CKAS_Steering_Wheel');
          // Ensure steering wheel starts centered at 0 on startup
          if (j.wheel) {
            j.wheel.obj.quaternion.copy(j.wheel.baseQuat);
          }
        } else if (config.id === 'nao_v6') {
          j.neck = captureJoint(loaded, 'ALD_Neck-1');
          j.head = captureJoint(loaded, 'ALD_Head-1');
          j.rShoulder = captureJoint(loaded, 'ALD_Shoulder_Right-1');
          j.rElbow = captureJoint(loaded, 'ALD_Elbow_Right-1');
          j.lShoulder = captureJoint(loaded, 'ALD_Shoulder_left-1');
          j.lElbow = captureJoint(loaded, 'ALD_Elbow_Left-1');
        } else if (config.id === 'hexapod') {
          j.root = captureJoint(loaded, 'Hexapod_Root');
          for (let i = 1; i <= 6; i++) {
            j[`c${i}`] = captureJoint(loaded, `Leg${i}_Coxa`);
            j[`f${i}`] = captureJoint(loaded, `Leg${i}_Femur`);
            j[`t${i}`] = captureJoint(loaded, `Leg${i}_Tibia`);
          }
        } else if (config.id === 'inmoov_arm') {
          j.elbow = captureJoint(loaded, 'InMoov_Elbow_Pivot');
          j.hand = captureJoint(loaded, 'InMoov_Hand_Pivot');
        }

        jointsRef.current = j;
        setScene(loaded);
      },
      undefined,
      (err) => {
        console.warn(`[MECH SIM 3D] Failed to load machine ${config.id}:`, err);
      }
    );

    return () => {
      cancelled = true;
      draco.dispose();
      if (loaded) {
        loaded.traverse((o) => {
          if (o instanceof THREE.Mesh) {
            o.geometry?.dispose();
          }
        });
      }
    };
  }, [config.id, config.modelUrl]);

  useFrame((_, rawDelta) => {
    if (!scene) return;
    const dt = Math.min(rawDelta, 0.05);
    const store = useAppStore.getState();
    const active = !!store.machineActive[config.id];
    const targetBlend = active ? 1 : 0;
    blendRef.current += (targetBlend - blendRef.current) * Math.min(1, dt * 4.0);
    const b = blendRef.current;

    if (b < 0.001) return;
    timeRef.current += dt;
    const t = timeRef.current;
    const j = jointsRef.current;

    if (config.id === 'ckas') {
      const mode = store.ckasMode;
      let heave = 0;
      let roll = 0;
      let pitch = 0;

      if (mode === 'heave') {
        heave = Math.sin(t * 1.8) * 0.085;
      } else if (mode === 'roll') {
        roll = Math.sin(t * 1.6) * 0.11;
      } else {
        // Full 6-DOF combined demo
        heave = Math.sin(t * 1.35) * 0.075;
        roll = Math.sin(t * 1.1) * 0.10;
        pitch = Math.sin(t * 0.85) * 0.07;
      }

      if (j.platform) {
        j.platform.obj.position.y = j.platform.basePos.y + heave * b;
        j.platform.obj.rotation.x = j.platform.baseRot.x + roll * b;
        j.platform.obj.rotation.z = j.platform.baseRot.z + pitch * b;
      }
      if (j.shroudTop) {
        j.shroudTop.obj.position.y = j.shroudTop.basePos.y + heave * b;
        j.shroudTop.obj.rotation.x = j.shroudTop.baseRot.x + roll * b;
        j.shroudTop.obj.rotation.z = j.shroudTop.baseRot.z + pitch * b;
      }
      // Keep steering wheel rigidly fixed at 0° on its column with the motion platform
      if (j.wheel) {
        j.wheel.obj.quaternion.copy(j.wheel.baseQuat);
      }
    } else if (config.id === 'nao_v6') {
      if (j.neck) {
        j.neck.obj.rotation.y = j.neck.baseRot.y + Math.sin(t * 1.4) * 0.35 * b;
      }
      if (j.head) {
        j.head.obj.rotation.x = j.head.baseRot.x + Math.sin(t * 2.2) * 0.12 * b;
      }
      if (j.rShoulder) {
        j.rShoulder.obj.rotation.y = j.rShoulder.baseRot.y - (0.65 + Math.sin(t * 2.0) * 0.2) * b;
        j.rShoulder.obj.rotation.z = j.rShoulder.baseRot.z + 0.35 * b;
      }
      if (j.rElbow) {
        j.rElbow.obj.rotation.z = j.rElbow.baseRot.z + Math.sin(t * 4.8) * 0.38 * b;
      }
      if (j.lShoulder) {
        j.lShoulder.obj.rotation.y = j.lShoulder.baseRot.y + Math.sin(t * 1.6) * 0.22 * b;
      }
      if (j.lElbow) {
        j.lElbow.obj.rotation.z = j.lElbow.baseRot.z + Math.sin(t * 1.6) * 0.15 * b;
      }
    } else if (config.id === 'hexapod') {
      const speed = 4.2;
      if (j.root) {
        j.root.obj.position.y = j.root.basePos.y + Math.sin(t * speed) * 0.008 * b;
      }
      for (let i = 1; i <= 6; i++) {
        // Tripod gait: legs (1,3,5) alternate with (2,4,6)
        const phase = t * speed + (i % 2 === 0 ? Math.PI : 0);
        const swing = Math.sin(phase) * 0.22 * b;
        const lift = Math.max(0, Math.cos(phase)) * 0.26 * b;
        const c = j[`c${i}`];
        const f = j[`f${i}`];
        const tb = j[`t${i}`];
        if (c) c.obj.rotation.y = c.baseRot.y + swing;
        if (f) f.obj.rotation.z = f.baseRot.z + lift;
        if (tb) tb.obj.rotation.z = tb.baseRot.z - lift * 0.65;
      }
    } else if (config.id === 'inmoov_arm') {
      if (j.elbow) {
        // Flex elbow forward along local Z axis only (0 -> +0.64 rad), never backward into bicep
        const flexAngle = (0.32 - Math.cos(t * 1.5) * 0.32) * b;
        QUAT_TMP.setFromAxisAngle(Z_AXIS, flexAngle);
        j.elbow.obj.quaternion.copy(j.elbow.baseQuat).multiply(QUAT_TMP);
      }
      if (j.hand) {
        // Coaxial wrist pronation/supination along local Y axis (±25 deg)
        const wristAngle = Math.sin(t * 2.1) * 0.45 * b;
        QUAT_TMP.setFromAxisAngle(Y_AXIS, wristAngle);
        j.hand.obj.quaternion.copy(j.hand.baseQuat).multiply(QUAT_TMP);
      }
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    const store = useAppStore.getState();
    if (store.phase !== 'exploring' || store.menuOpen || store.helpOpen) return;
    if (store.debugMode) {
      e.stopPropagation();
      const p = e.point;
      store.setPickedMesh({
        name: `${config.id}/${e.object.name}`,
        point: [Number(p.x.toFixed(3)), Number(p.y.toFixed(3)), Number(p.z.toFixed(3))],
        distance: Number(e.distance.toFixed(2)),
      });
      return;
    }
    // Direct click on CKAS / NAO / Hexapod / InMoov toggles its motion immediately!
    e.stopPropagation();
    store.toggleMachineMotion(config.id);
    const nowActive = useAppStore.getState().machineActive[config.id];
    const lang = store.settings.language;
    const label = config.name[lang];
    store.showToast(
      lang === 'vi'
        ? `${label}: ${nowActive ? 'Đang hoạt động' : 'Đã dừng'}`
        : `${label}: ${nowActive ? 'Motion ON' : 'Motion OFF'}`
    );
  };

  if (!scene) return null;

  return (
    <group
      name={`Machine_${config.id}`}
      position={config.position}
      rotation={[0, config.rotationY, 0]}
      onClick={handleClick}
    >
      <primitive object={scene} />
    </group>
  );
}

export function AnimatedMachines() {
  return (
    <group name="AnimatedLabMachines">
      {LAB_MACHINES.map((m) => (
        <SingleAnimatedMachine key={m.id} config={m} />
      ))}
    </group>
  );
}
