import type { Translations } from '../i18n/translations';
import {
  FLOOR_MARKER_TYPES,
  UC_DOCUMENT_MARKER_INFO,
  type FixedMarkerType,
} from '../types/routes';
import { FloorMarkerIcon } from './FloorMarkerIcon';

interface MarkerTypeSelectorProps {
  value: FixedMarkerType;
  onChange: (markerType: FixedMarkerType) => void;
  disabled?: boolean;
  t: Translations;
  /** Incluir el punto normal (por defecto sí). */
  includeDefault?: boolean;
  /** Incluir el icono Documento UC (por defecto sí). */
  includeUcDocument?: boolean;
}

/** Selector de tipo de marcador fijo: normal, Documento UC y pisos (-1, 1, 2, 3, 4). */
export function MarkerTypeSelector({
  value,
  onChange,
  disabled = false,
  t,
  includeDefault = true,
  includeUcDocument = true,
}: MarkerTypeSelectorProps) {
  const normalize = (type: FixedMarkerType) => {
    if (!includeDefault && type === 'default') return 'uc-document';
    if (!includeUcDocument && type === 'uc-document') return 'default';
    return type;
  };

  return (
    <div
      className="route-maps-marker-type-options"
      role="group"
      aria-label={t.adminMarkerType}
    >
      {includeDefault && (
        <button
          type="button"
          className={`route-maps-marker-type-btn${value === 'default' ? ' active' : ''}`}
          aria-pressed={value === 'default'}
          disabled={disabled}
          onClick={() => onChange(normalize('default'))}
        >
          {t.adminMarkerTypeDefault}
        </button>
      )}
      {FLOOR_MARKER_TYPES.filter((floor) => floor.label === '-1').map((floor) => (
        <button
          key={floor.type}
          type="button"
          className={`route-maps-marker-type-btn route-maps-marker-type-btn--floor${value === floor.type ? ' active' : ''}`}
          aria-pressed={value === floor.type}
          aria-label={t.adminMarkerTypeFloor(floor.label)}
          title={t.adminMarkerTypeFloor(floor.label)}
          disabled={disabled}
          onClick={() => onChange(normalize(floor.type))}
        >
          <FloorMarkerIcon label={floor.label} color={floor.color} />
        </button>
      ))}
      {includeUcDocument && (
        <button
          type="button"
          className={`route-maps-marker-type-btn route-maps-marker-type-btn--floor${value === 'uc-document' ? ' active' : ''}`}
          aria-pressed={value === 'uc-document'}
          aria-label={t.adminMarkerTypeUcDocument}
          title={t.adminMarkerTypeUcDocument}
          disabled={disabled}
          onClick={() => onChange(normalize('uc-document'))}
        >
          <FloorMarkerIcon
            label={UC_DOCUMENT_MARKER_INFO.label}
            color={UC_DOCUMENT_MARKER_INFO.color}
          />
        </button>
      )}
      {FLOOR_MARKER_TYPES.filter((floor) => floor.label !== '-1').map((floor) => (
        <button
          key={floor.type}
          type="button"
          className={`route-maps-marker-type-btn route-maps-marker-type-btn--floor${value === floor.type ? ' active' : ''}`}
          aria-pressed={value === floor.type}
          aria-label={t.adminMarkerTypeFloor(floor.label)}
          title={t.adminMarkerTypeFloor(floor.label)}
          disabled={disabled}
          onClick={() => onChange(normalize(floor.type))}
        >
          <FloorMarkerIcon label={floor.label} color={floor.color} />
        </button>
      ))}
    </div>
  );
}
