import type { MapPosition } from '../types';
import { gamePositionToPercent, getMapProjection } from './mapCoordinates';
import { getMapGroupKey } from './maps';
import { resolveExtractGamePosition } from './mapExtracts';

export interface MapPmcSpawnMarker {
  id: string;
  mapKey: string;
  left: number;
  top: number;
}

/** mapKey → spawns PMC proyectados sobre el SVG. */
export type MapPmcSpawnsData = Record<string, MapPmcSpawnMarker[]>;

export const PMC_SPAWN_ICON_URL = '/markers/pmc-spawn-pin.svg';
export const PMC_SPAWN_COLOR = '#4da3ff';

export type UntarSpawnKind = 'patrol' | 'qrf' | 'sniper' | 'security';

export interface MapUntarSpawnMarker {
  id: string;
  mapKey: string;
  left: number;
  top: number;
  kind: UntarSpawnKind;
}

/** mapKey -> spawns UNTAR (UNTAR Control) proyectados sobre el SVG. */
export type MapUntarSpawnsData = Record<string, MapUntarSpawnMarker[]>;

export const UNTAR_SPAWN_ICON_URL = '/markers/untar-control-pin.svg';
export const UNTAR_SPAWN_COLOR = '#009edb';

export function untarSpawnKindFromCategories(
  categories: string[] | null | undefined,
): UntarSpawnKind | null {
  const cats = (categories ?? []).map((c) => c.trim().toLowerCase());
  if (!cats.some((c) => c.startsWith('season02untar'))) return null;
  if (cats.some((c) => c.includes('qrf'))) return 'qrf';
  if (cats.some((c) => c.includes('sniper'))) return 'sniper';
  if (cats.some((c) => c.includes('security'))) return 'security';
  return 'patrol';
}

export function projectUntarSpawnToMap(
  mapNormalizedName: string,
  spawn: { position?: MapPosition | null; zoneName?: string | null; kind: UntarSpawnKind },
  spawnIndex: number,
): MapUntarSpawnMarker | null {
  const mapKey = getMapGroupKey({
    normalizedName: mapNormalizedName,
    name: mapNormalizedName,
  });
  const projection = getMapProjection(mapKey);
  if (!projection) return null;

  const gamePos = resolveExtractGamePosition({ position: spawn.position, outline: null });
  if (!gamePos) return null;

  const percent = gamePositionToPercent(gamePos, projection);
  if (!percent) return null;

  const zoneKey = (spawn.zoneName ?? '').trim() || String(spawnIndex);
  return {
    id: `spawn:untar:${mapKey}:${spawnIndex}:${zoneKey}`,
    mapKey,
    left: percent.left,
    top: percent.top,
    kind: spawn.kind,
  };
}

export function projectPmcSpawnToMap(
  mapNormalizedName: string,
  spawn: { position?: MapPosition | null; zoneName?: string | null },
  spawnIndex: number,
): MapPmcSpawnMarker | null {
  const mapKey = getMapGroupKey({
    normalizedName: mapNormalizedName,
    name: mapNormalizedName,
  });
  const projection = getMapProjection(mapKey);
  if (!projection) return null;

  const gamePos = resolveExtractGamePosition({ position: spawn.position, outline: null });
  if (!gamePos) return null;

  const percent = gamePositionToPercent(gamePos, projection);
  if (!percent) return null;

  const zoneKey = (spawn.zoneName ?? '').trim() || String(spawnIndex);
  return {
    id: `spawn:pmc:${mapKey}:${spawnIndex}:${zoneKey}`,
    mapKey,
    left: percent.left,
    top: percent.top,
  };
}
