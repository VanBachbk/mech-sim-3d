import { useMemo } from 'react';
import * as THREE from 'three';
import { LAB_COLLIDERS } from './collision';
import { useAppStore } from '../store/useAppStore';

const CATEGORY_COLORS: Record<string, string> = {
  wall: '#38bdf8',
  column: '#f59e0b',
  furniture: '#34d399',
};

/**
 * Renders all active AABB colliders as lightweight wireframe boxes when debug mode is enabled.
 */
export function ColliderDebugView() {
  const debugMode = useAppStore((s) => s.debugMode);
  const doorOpen = useAppStore((s) => s.doorOpen);

  const boxes = useMemo(() => {
    return LAB_COLLIDERS.colliders.map((c) => {
      const sx = Math.max(0.02, c.max[0] - c.min[0]);
      const sy = Math.max(0.02, c.max[1] - c.min[1]);
      const sz = Math.max(0.02, c.max[2] - c.min[2]);
      const cx = (c.min[0] + c.max[0]) * 0.5;
      const cy = (c.min[1] + c.max[1]) * 0.5;
      const cz = (c.min[2] + c.max[2]) * 0.5;
      return {
        id: c.id,
        position: [cx, cy, cz] as [number, number, number],
        size: [sx, sy, sz] as [number, number, number],
        color: CATEGORY_COLORS[c.category] ?? '#34d399',
      };
    });
  }, []);

  if (!debugMode) return null;

  return (
    <group name="DebugColliders">
      {boxes.map((b) => {
        if (doorOpen && b.id === 'entrance_door') return null;
        return (
          <mesh key={b.id} position={b.position} raycast={() => null}>
            <boxGeometry args={b.size} />
            <meshBasicMaterial
              color={b.color}
              wireframe
              transparent
              opacity={0.55}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );
}
