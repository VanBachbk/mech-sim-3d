export interface ColliderBox {
  id: string;
  label: string;
  category: 'wall' | 'column' | 'furniture';
  min: [number, number, number];
  max: [number, number, number];
}

export interface RoomBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface ColliderDataset {
  bounds: RoomBounds;
  colliders: ColliderBox[];
}

function isVec3(v: unknown): v is [number, number, number] {
  return (
    Array.isArray(v) &&
    v.length === 3 &&
    v.every((n) => typeof n === 'number' && Number.isFinite(n))
  );
}

/**
 * Validates collider JSON data safely. Invalid entries are skipped with a console warning
 * so malformed data can never crash the application.
 */
export function validateColliderDataset(raw: unknown): ColliderDataset {
  const fallbackBounds: RoomBounds = { minX: 0.08, maxX: 11.85, minZ: -9.75, maxZ: -0.1 };
  if (!raw || typeof raw !== 'object') {
    console.warn('[Colliders] Invalid colliders dataset, using fallback bounds.');
    return { bounds: fallbackBounds, colliders: [] };
  }

  const obj = raw as Record<string, unknown>;
  const rawBounds = obj.bounds as Partial<RoomBounds> | undefined;
  const bounds: RoomBounds = {
    minX: typeof rawBounds?.minX === 'number' ? rawBounds.minX : fallbackBounds.minX,
    maxX: typeof rawBounds?.maxX === 'number' ? rawBounds.maxX : fallbackBounds.maxX,
    minZ: typeof rawBounds?.minZ === 'number' ? rawBounds.minZ : fallbackBounds.minZ,
    maxZ: typeof rawBounds?.maxZ === 'number' ? rawBounds.maxZ : fallbackBounds.maxZ,
  };

  const valid: ColliderBox[] = [];
  const rawList = Array.isArray(obj.colliders) ? obj.colliders : [];
  for (let i = 0; i < rawList.length; i++) {
    const item = rawList[i] as Record<string, unknown>;
    if (!item || typeof item.id !== 'string' || !isVec3(item.min) || !isVec3(item.max)) {
      console.warn(`[Colliders] Skipping invalid collider at index ${i}:`, item);
      continue;
    }
    const category =
      item.category === 'wall' || item.category === 'column' || item.category === 'furniture'
        ? item.category
        : 'furniture';
    valid.push({
      id: item.id,
      label: typeof item.label === 'string' ? item.label : item.id,
      category,
      min: item.min,
      max: item.max,
    });
  }

  return { bounds, colliders: valid };
}
