import rawColliders from '../data/colliders.json';
import { ColliderBox, ColliderDataset, validateColliderDataset } from '../utils/validateColliders';

export const LAB_COLLIDERS: ColliderDataset = validateColliderDataset(rawColliders);

/**
 * Resolves horizontal 2D circle (player capsule footprint) against an AABB in the XZ plane.
 * Uses minimum translation vector (MTV) push-out so the player smoothly slides along walls
 * and furniture without sticking at corners.
 */
function resolveCircleVsAABB(
  x: number,
  z: number,
  radius: number,
  box: ColliderBox
): [number, number] {
  const minX = box.min[0];
  const maxX = box.max[0];
  const minZ = box.min[2];
  const maxZ = box.max[2];

  // Closest point on AABB to circle center
  const closestX = Math.max(minX, Math.min(x, maxX));
  const closestZ = Math.max(minZ, Math.min(z, maxZ));

  const dx = x - closestX;
  const dz = z - closestZ;
  const distSq = dx * dx + dz * dz;

  if (distSq >= radius * radius) {
    return [x, z];
  }

  // Circle center is outside AABB — push along normal (dx, dz)
  if (distSq > 1e-8) {
    const dist = Math.sqrt(distSq);
    const push = radius - dist;
    return [x + (dx / dist) * push, z + (dz / dist) * push];
  }

  // Circle center is inside AABB — push out via nearest face
  const penLeft = x - minX;
  const penRight = maxX - x;
  const penBack = z - minZ;
  const penFront = maxZ - z;
  const minPen = Math.min(penLeft, penRight, penBack, penFront);

  if (minPen === penLeft) return [minX - radius, z];
  if (minPen === penRight) return [maxX + radius, z];
  if (minPen === penBack) return [x, minZ - radius];
  return [x, maxZ + radius];
}

/**
 * Resolves player capsule [x, z] against all relevant colliders (y overlapping [0, capsuleHeight]).
 * Runs 3 solver iterations so tight corners between two obstacles never trap or clip the player.
 */
export function resolvePlayerCollision(
  targetX: number,
  targetZ: number,
  radius: number,
  capsuleHeight: number,
  doorOpen = false,
  dataset: ColliderDataset = LAB_COLLIDERS
): [number, number] {
  let x = targetX;
  let z = targetZ;

  // Iterative resolution handles multi-collider corners cleanly
  for (let iter = 0; iter < 3; iter++) {
    for (let i = 0; i < dataset.colliders.length; i++) {
      const box = dataset.colliders[i];
      // Disable entrance door collider while the auto-closing door is open
      if (doorOpen && box.id === 'entrance_door') continue;
      // Only collide with boxes that intersect the player's vertical span [0.05, capsuleHeight]
      if (box.max[1] < 0.05 || box.min[1] > capsuleHeight) continue;
      [x, z] = resolveCircleVsAABB(x, z, radius, box);
    }

    // Clamp inside room interior bounds (allow stepping slightly into open doorway threshold)
    const maxZ = doorOpen && x > 7.35 && x < 8.45 ? 0.15 : dataset.bounds.maxZ;
    x = Math.max(dataset.bounds.minX + radius, Math.min(dataset.bounds.maxX - radius, x));
    z = Math.max(dataset.bounds.minZ + radius, Math.min(maxZ - radius, z));
  }

  return [x, z];
}
