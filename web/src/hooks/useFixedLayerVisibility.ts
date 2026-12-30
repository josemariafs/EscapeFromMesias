import { useCallback, useState } from 'react';
import type { FixedMarkerType } from '../types/routes';
import type { ExtractFaction } from '../utils/mapExtracts';

export type FixedLayerId =
  | 'default'
  | 'pmc-spawn'
  | 'extract-pmc'
  | 'extract-scav'
  | 'untar-control';

export type FixedLayerVisibility = Record<FixedLayerId, boolean>;

export const FIXED_LAYER_IDS: FixedLayerId[] = [
  'default',
  'pmc-spawn',
  'extract-pmc',
  'extract-scav',
  'untar-control',
];

/** v4: nueva capa opcional UNTAR Control (Season 2). */
const STORAGE_KEY = 'efg-fixed-layer-visibility:v4';

const DEFAULT_VISIBILITY: FixedLayerVisibility = {
  default: true,
  'pmc-spawn': false,
  'extract-pmc': false,
  'extract-scav': false,
  'untar-control': false,
};

function readStored(): FixedLayerVisibility {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_VISIBILITY };
    const parsed = JSON.parse(raw) as Partial<FixedLayerVisibility>;
    return {
      ...DEFAULT_VISIBILITY,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_VISIBILITY };
  }
}

export function fixedMarkerLayerId(markerType?: FixedMarkerType | null): FixedLayerId | null {
  // Documento UC: sin capa propia, siempre visible.
  if (markerType === 'uc-document') return null;
  return 'default';
}

export function isFixedMarkerVisible(
  markerType: FixedMarkerType | undefined,
  visibility: FixedLayerVisibility,
): boolean {
  const layer = fixedMarkerLayerId(markerType);
  return layer ? visibility[layer] : true;
}

export function isExtractLayerVisible(
  faction: ExtractFaction,
  visibility: FixedLayerVisibility,
): boolean {
  if (faction === 'pmc') return visibility['extract-pmc'];
  if (faction === 'scav') return visibility['extract-scav'];
  return visibility['extract-pmc'] || visibility['extract-scav'];
}

export function useFixedLayerVisibility() {
  const [visibility, setVisibility] = useState<FixedLayerVisibility>(readStored);

  const setLayerVisible = useCallback((layer: FixedLayerId, visible: boolean) => {
    setVisibility((prev) => {
      const next = { ...prev, [layer]: visible };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota / private mode
      }
      return next;
    });
  }, []);

  const toggleLayer = useCallback((layer: FixedLayerId) => {
    setVisibility((prev) => {
      const next = { ...prev, [layer]: !prev[layer] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota / private mode
      }
      return next;
    });
  }, []);

  return { visibility, setLayerVisible, toggleLayer };
}
