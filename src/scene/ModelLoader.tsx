import { useEffect, useRef, useState } from 'react';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { APP_CONFIG } from '../config/appConfig';
import { TRANSLATIONS } from '../config/i18n';
import { useAppStore } from '../store/useAppStore';

const FALLBACK_TOTAL_BYTES = 21_760_000; // ~20.75 MB

const LEFT_DOOR_PREFIXES = [
  'Door_Leaf_L',
  'Door_Glass_L',
  'Door_Trim_L_',
  'Door_AuxHandle_',
  'Door_Center_Astragal',
  'Door_Inside_Webcam',
];

const RIGHT_DOOR_PREFIXES = [
  'Door_Leaf_R',
  'Door_Glass_R',
  'Door_Trim_R_',
  'Door_Lock_',
  'Door_SmartLock_',
  'Door_Notice_Paper',
];

function matchesAny(name: string, prefixes: string[]): boolean {
  return prefixes.some((p) => name.startsWith(p));
}

/**
 * Loads the lab GLB model with local Draco decompression, real byte progress,
 * scene statistics inspection, error recovery, and debug surface picking.
 */
export function ModelLoader() {
  const { gl } = useThree();
  const retryNonce = useAppStore((s) => s.retryNonce);
  const quality = useAppStore((s) => s.settings.quality);
  const debugMode = useAppStore((s) => s.debugMode);

  const [sceneGroup, setSceneGroup] = useState<THREE.Group | null>(null);
  const leftDoorPivotRef = useRef<THREE.Group | null>(null);
  const rightDoorPivotRef = useRef<THREE.Group | null>(null);
  const doorAngleRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const store = useAppStore.getState();

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(APP_CONFIG.dracoDecoderPath);

    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    let loadedScene: THREE.Group | null = null;
    let lastBytes = 0;

    gltfLoader.load(
      APP_CONFIG.modelUrl,
      (gltf) => {
        if (cancelled) {
          disposeObject3D(gltf.scene);
          return;
        }
        loadedScene = gltf.scene;

        let meshCount = 0;
        let triangleCount = 0;
        const materialSet = new Set<string>();
        const colMeshes: string[] = [];
        const hsMeshes: string[] = [];

        loadedScene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            meshCount++;
            obj.frustumCulled = true;

            // Hide COL_* meshes if present in future Blender exports
            if (obj.name.startsWith('COL_')) {
              colMeshes.push(obj.name);
              obj.visible = false;
            }
            if (obj.name.startsWith('HS_')) {
              hsMeshes.push(obj.name);
            }

            const geom = obj.geometry;
            if (geom) {
              if (geom.index) {
                triangleCount += Math.floor(geom.index.count / 3);
              } else if (geom.attributes.position) {
                triangleCount += Math.floor(geom.attributes.position.count / 3);
              }
            }

            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (const m of mats) {
              if (m) materialSet.add(m.uuid);
            }
          }
        });

        const box = new THREE.Box3().setFromObject(loadedScene);
        const size = new THREE.Vector3();
        box.getSize(size);

        // Rig entrance double-door leaves onto hinge pivots for smooth auto-closing animation
        loadedScene.updateMatrixWorld(true);
        const leftPivot = new THREE.Group();
        leftPivot.name = 'Entrance_Door_Pivot_L';
        leftPivot.position.set(7.22, 0, 0.02);

        const rightPivot = new THREE.Group();
        rightPivot.name = 'Entrance_Door_Pivot_R';
        rightPivot.position.set(8.6, 0, 0.02);

        loadedScene.add(leftPivot);
        loadedScene.add(rightPivot);
        leftPivot.updateMatrixWorld(true);
        rightPivot.updateMatrixWorld(true);

        const leftMeshes: THREE.Object3D[] = [];
        const rightMeshes: THREE.Object3D[] = [];
        loadedScene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            if (matchesAny(obj.name, LEFT_DOOR_PREFIXES)) leftMeshes.push(obj);
            else if (matchesAny(obj.name, RIGHT_DOOR_PREFIXES)) rightMeshes.push(obj);
          }
        });
        leftMeshes.forEach((m) => leftPivot.attach(m));
        rightMeshes.forEach((m) => rightPivot.attach(m));
        leftDoorPivotRef.current = leftPivot;
        rightDoorPivotRef.current = rightPivot;

        const stats = {
          meshCount,
          triangleCount,
          materialCount: materialSet.size,
          drawCalls: gl.info.render.calls || meshCount,
          boundsMin: [
            Number(box.min.x.toFixed(3)),
            Number(box.min.y.toFixed(3)),
            Number(box.min.z.toFixed(3)),
          ] as [number, number, number],
          boundsMax: [
            Number(box.max.x.toFixed(3)),
            Number(box.max.y.toFixed(3)),
            Number(box.max.z.toFixed(3)),
          ] as [number, number, number],
          boundsSize: [
            Number(size.x.toFixed(3)),
            Number(size.y.toFixed(3)),
            Number(size.z.toFixed(3)),
          ] as [number, number, number],
          fileSizeMB: Number(((lastBytes || FALLBACK_TOTAL_BYTES) / (1024 * 1024)).toFixed(2)),
        };

        console.info('[MECH SIM 3D] Model loaded:', stats, {
          COL_meshes: colMeshes.length,
          HS_meshes: hsMeshes.length,
        });

        setSceneGroup(loadedScene);
        useAppStore.getState().setModelLoaded(stats);
      },
      (xhr) => {
        if (cancelled) return;
        lastBytes = xhr.loaded;
        const total = xhr.lengthComputable && xhr.total > 0 ? xhr.total : FALLBACK_TOTAL_BYTES;
        const pct = Math.min(99, (xhr.loaded / total) * 100);
        store.setLoadProgress(pct, xhr.loaded, total);
      },
      (err) => {
        if (cancelled) return;
        console.error('[MECH SIM 3D] Failed to load model:', err);
        const lang = useAppStore.getState().settings.language;
        store.setLoadError(TRANSLATIONS[lang].loadError);
      }
    );

    return () => {
      cancelled = true;
      dracoLoader.dispose();
      if (loadedScene) {
        disposeObject3D(loadedScene);
      }
    };
  }, [retryNonce, gl]);

  // Smoothly swing entrance double doors open / auto-closed
  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const doorOpen = useAppStore.getState().doorOpen;
    const targetAngle = doorOpen ? (82 * Math.PI) / 180 : 0;
    const prev = doorAngleRef.current;
    if (Math.abs(targetAngle - prev) > 0.001) {
      const next = prev + (targetAngle - prev) * Math.min(1, dt * 6.0);
      doorAngleRef.current = next;
      if (leftDoorPivotRef.current) leftDoorPivotRef.current.rotation.y = -next;
      if (rightDoorPivotRef.current) rightDoorPivotRef.current.rotation.y = next;
    }
  });

  // Update shadow casting when graphics quality changes (without altering materials)
  useEffect(() => {
    if (!sceneGroup) return;
    const enableShadows = APP_CONFIG.qualityPresets[quality].shadows;
    sceneGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = enableShadows;
        obj.receiveShadow = enableShadows;
      }
    });
  }, [sceneGroup, quality]);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!debugMode) return;
    e.stopPropagation();
    const p = e.point;
    const info = {
      name: e.object.name || '(unnamed_mesh)',
      point: [
        Number(p.x.toFixed(3)),
        Number(p.y.toFixed(3)),
        Number(p.z.toFixed(3)),
      ] as [number, number, number],
      distance: Number(e.distance.toFixed(2)),
    };
    useAppStore.getState().setPickedMesh(info);
    console.log('[MECH SIM 3D Debug] Picked mesh:', info);
  };

  if (!sceneGroup) return null;

  return <primitive object={sceneGroup} onClick={handleClick} />;
}

function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat) continue;
        for (const value of Object.values(mat)) {
          if (value instanceof THREE.Texture) {
            value.dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}
