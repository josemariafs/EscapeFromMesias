/** Punto de ruta dibujado manualmente sobre un mapa (coordenadas en %). */
export interface RoutePoint {
  id: string;
  left: number;
  top: number;
  color: string;
  label?: string;
  source?: 'personal' | 'fixed';
}

/** Flecha dibujada a mano (clic + arrastre) sobre un mapa, coordenadas en %. */
export interface RouteArrow {
  id: string;
  fromLeft: number;
  fromTop: number;
  toLeft: number;
  toTop: number;
  color: string;
}

/** Preview de flecha mientras se arrastra. */
export type RouteArrowDraft = Omit<RouteArrow, 'id'>;

export type FloorMarkerType =
  | 'floor-minus-1'
  | 'floor-1'
  | 'floor-2'
  | 'floor-3'
  | 'floor-4';

export type FixedMarkerType = 'default' | 'uc-document' | FloorMarkerType;

export const DEFAULT_FIXED_MARKER_TYPE: FixedMarkerType = 'default';

/** Marcadores de piso (Untar Control): indican altura/planta dentro de un edificio. */
export const FLOOR_MARKER_TYPES: ReadonlyArray<{
  type: FloorMarkerType;
  label: string;
  color: string;
}> = [
  { type: 'floor-minus-1', label: '-1', color: '#d64545' },
  { type: 'floor-1', label: '1', color: '#4a4266' },
  { type: 'floor-2', label: '2', color: '#6f3fa8' },
  { type: 'floor-3', label: '3', color: '#a52fc9' },
  { type: 'floor-4', label: '4', color: '#e62ac0' },
];

export function floorMarkerInfo(
  markerType?: FixedMarkerType | string | null,
): { label: string; color: string } | null {
  const match = FLOOR_MARKER_TYPES.find((floor) => floor.type === markerType);
  return match ? { label: match.label, color: match.color } : null;
}

export function isFloorMarkerType(markerType?: FixedMarkerType | string | null): boolean {
  return floorMarkerInfo(markerType) !== null;
}

/** Icono del marcador Documento UC: pin con nivel vertical 0. */
export const UC_MARKER_ICON_URL = '/markers/uc-pin.png';
export const UC_DOCUMENT_MARKER_INFO = { label: '0', color: '#1f6fb2' } as const;

/** Pin con icono propio (sin número/texto sobre el mapa). */
export function isIconMarkerType(markerType?: FixedMarkerType | string | null): boolean {
  return markerType === 'uc-document';
}

/** Tipos que no guardan label (solo icono + imagen opcional). */
export function isLabellessMarkerType(_markerType?: FixedMarkerType | string | null): boolean {
  return false;
}

export function allowsFixedPointLabel(markerType?: FixedMarkerType | string | null): boolean {
  return !isLabellessMarkerType(markerType);
}

/** Documento UC: pin UC + label opcional encima de la imagen. */
export function isUcDocumentMarkerType(markerType?: FixedMarkerType | string | null): boolean {
  return markerType === 'uc-document';
}

export function markerTypeIconUrl(markerType?: FixedMarkerType | string | null): string | null {
  if (isUcDocumentMarkerType(markerType)) return UC_MARKER_ICON_URL;
  return null;
}

/**
 * Bucket de mapas PVP (rutas personales del usuario):
 * - `regular`: PVP Zone
 * - `seasonal`: temporada + pantalla Routes
 * Los puntos fijos de admin se muestran igual en Regular y Seasonal.
 */
export type RouteEnvironment = 'regular' | 'seasonal';

export const ROUTE_ENVIRONMENTS: RouteEnvironment[] = ['regular', 'seasonal'];

export function isRouteEnvironment(value: unknown): value is RouteEnvironment {
  return value === 'regular' || value === 'seasonal';
}

/** Punto fijo servido desde Turso (compartido por todos los usuarios). */
export interface FixedRoutePoint extends RoutePoint {
  source: 'fixed';
  mapKey: string;
  environment: RouteEnvironment;
  /** URL http(s) o data URL de imagen para tooltip en hover. */
  imageUrl?: string;
  /** Descripción opcional del punto (documentos, notas de admin). */
  description?: string;
  /** El listado público omite `imageUrl`; este flag indica que hay captura. */
  hasImage?: boolean;
  /**
   * Estilo del pin en el mapa.
   * - `uc-document`: icono UC + label opcional encima de la imagen
   * - `question`: icono ? sin label
   * - `default`: pin normal (con label opcional)
   */
  markerType?: FixedMarkerType;
  createdAt?: string;
  updatedAt?: string;
}

/** mapKey → puntos en orden de la ruta. */
export type RouteMapsData = Record<string, RoutePoint[]>;

/** mapKey → flechas dibujadas a mano. */
export type RouteArrowsData = Record<string, RouteArrow[]>;

/** mapKey → puntos fijos del servidor. */
export type FixedRouteMapsData = Record<string, FixedRoutePoint[]>;

/** color hex → nombre del jugador asignado a ese color. */
export type RouteColorLabels = Record<string, string>;

export const ROUTE_MAPS_STORAGE_KEY = 'efg-route-maps';
export const ROUTE_ARROWS_STORAGE_KEY = 'efg-route-arrows';
export const ROUTE_COLOR_LABELS_STORAGE_KEY = 'efg-route-color-labels';
export const ADMIN_TOKEN_STORAGE_KEY = 'efg-admin-token';

export function routeMapsStorageKey(environment: RouteEnvironment): string {
  return `${ROUTE_MAPS_STORAGE_KEY}:${environment}`;
}

export function routeArrowsStorageKey(environment: RouteEnvironment): string {
  return `${ROUTE_ARROWS_STORAGE_KEY}:${environment}`;
}

export function routeColorLabelsStorageKey(environment: RouteEnvironment): string {
  return `${ROUTE_COLOR_LABELS_STORAGE_KEY}:${environment}`;
}

/** Máximo de series/colores de jugador que puede usar el usuario. */
export const MAX_ROUTE_POINT_COLORS = 5;

export const ROUTE_POINT_COLORS = [
  '#e6a817',
  '#6ec4b6',
  '#3dba6d',
  '#e85d4c',
  '#c77dff',
] as const;

export const DEFAULT_ROUTE_POINT_COLOR = ROUTE_POINT_COLORS[0];

export function pointHasImage(point: Pick<FixedRoutePoint, 'imageUrl' | 'hasImage'>): boolean {
  return Boolean(point.imageUrl) || Boolean(point.hasImage);
}
