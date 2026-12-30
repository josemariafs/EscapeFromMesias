interface FloorMarkerIconProps {
  label: string;
  color: string;
  className?: string;
}

/**
 * Pin de mapa con forma de marcador clásico (cabeza redonda + punta abajo)
 * para los pisos de Untar Control (-1, 1, 2, 3, 4). El número va recto y legible
 * dentro de la cabeza del pin.
 */
export function FloorMarkerIcon({ label, color, className }: FloorMarkerIconProps) {
  const singleChar = label.length <= 1;
  return (
    <svg
      className={className ? `floor-marker-pin ${className}` : 'floor-marker-pin'}
      viewBox="0 0 36 46"
      aria-hidden
      focusable="false"
    >
      <path
        d="M18 44.5C18 44.5 3.5 27.5 3.5 16.5C3.5 8.44 10 2 18 2C26 2 32.5 8.44 32.5 16.5C32.5 27.5 18 44.5 18 44.5Z"
        fill={color}
        stroke="#ffffff"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <text
        x="18"
        y={singleChar ? 22.2 : 21.2}
        textAnchor="middle"
        fontSize={singleChar ? 16.5 : 12.5}
        fontWeight="800"
        fill="#ffffff"
        stroke="rgba(0, 0, 0, 0.35)"
        strokeWidth="0.9"
        paintOrder="stroke"
        style={{ fontFamily: 'inherit', letterSpacing: '-0.02em' }}
      >
        {label}
      </text>
    </svg>
  );
}
