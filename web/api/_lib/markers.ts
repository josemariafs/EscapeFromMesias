export const FIXED_MARKER_TYPES = [
  'default',
  'uc-document',
  'floor-minus-1',
  'floor-1',
  'floor-2',
  'floor-3',
  'floor-4',
] as const;

/** Tipos retirados (se ignoran en lectura). */
export const RETIRED_MARKER_TYPES = ['kb', 'kb-document', 'kb-underground', 'question'] as const;

export type FixedMarkerType = (typeof FIXED_MARKER_TYPES)[number];

export const DEFAULT_FIXED_MARKER_TYPE: FixedMarkerType = 'default';

export function isRetiredMarkerType(value: string | null | undefined): boolean {
  if (!value) return false;
  const trimmed = value.trim().toLowerCase();
  return (RETIRED_MARKER_TYPES as readonly string[]).includes(trimmed);
}

/** Tipos que no permiten etiqueta persistida. */
export function isLabellessMarkerType(_value: string | null | undefined): boolean {
  return false;
}

export function resolveMarkerType(value: string | null | undefined): FixedMarkerType {
  if (!value) return DEFAULT_FIXED_MARKER_TYPE;
  const trimmed = value.trim().toLowerCase();
  if ((FIXED_MARKER_TYPES as readonly string[]).includes(trimmed)) {
    return trimmed as FixedMarkerType;
  }
  return DEFAULT_FIXED_MARKER_TYPE;
}

export function normalizeMarkerType(value: unknown): {
  ok: true;
  value: FixedMarkerType | undefined;
} | {
  ok: false;
  error: string;
} {
  if (value === undefined) return { ok: true, value: undefined };
  if (value == null || value === '') {
    return { ok: true, value: DEFAULT_FIXED_MARKER_TYPE };
  }
  if (typeof value !== 'string') {
    return { ok: false, error: 'Invalid markerType' };
  }
  const trimmed = value.trim().toLowerCase();
  if ((FIXED_MARKER_TYPES as readonly string[]).includes(trimmed)) {
    return { ok: true, value: trimmed as FixedMarkerType };
  }
  return { ok: false, error: 'Invalid markerType' };
}
