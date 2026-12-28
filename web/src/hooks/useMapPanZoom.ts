import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';

const MIN_ZOOM = 1;
const MAX_ZOOM = 5;
const ZOOM_STEP = 1.12;
/** Distancia² mínima para considerar arrastre (pan) y no un click de marcador. */
const PAN_THRESHOLD_SQ = 36; // 6px

interface PanZoomState {
  zoom: number;
  panX: number;
  panY: number;
}

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  target: HTMLElement;
  active: boolean;
}

interface UseMapPanZoomOptions {
  /**
   * Si false, el pan con botón izquierdo se desactiva (p. ej. para dibujar flechas).
   * Con zoom > 1 se puede panear con botón medio o Alt + clic izquierdo.
   */
  leftPanEnabled?: boolean;
}

/**
 * Zoom con rueda (hacia el cursor) y arrastre para panear cuando hay zoom.
 * Un click sin arrastre no inicia pan (permite colocar marcadores).
 */
export function useMapPanZoom(resetKey: unknown, options: UseMapPanZoomOptions = {}) {
  const leftPanEnabled = options.leftPanEnabled !== false;
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const containerRef = useRef<HTMLElement | null>(null);

  const setContainerRef = useCallback((node: HTMLElement | null) => {
    containerRef.current = node;
    setContainer(node);
  }, []);

  const [state, setState] = useState<PanZoomState>({ zoom: 1, panX: 0, panY: 0 });
  const stateRef = useRef(state);
  stateRef.current = state;

  const dragRef = useRef<DragState | null>(null);
  const didPanRef = useRef(false);
  const [isPanning, setIsPanning] = useState(false);

  const clearWindowDragListeners = useRef<(() => void) | null>(null);

  const stopWindowDragTracking = useCallback(() => {
    clearWindowDragListeners.current?.();
    clearWindowDragListeners.current = null;
  }, []);

  useEffect(() => {
    setState({ zoom: 1, panX: 0, panY: 0 });
    dragRef.current = null;
    didPanRef.current = false;
    setIsPanning(false);
    stopWindowDragTracking();
  }, [resetKey, stopWindowDragTracking]);

  useEffect(() => () => stopWindowDragTracking(), [stopWindowDragTracking]);

  useEffect(() => {
    if (!container) return undefined;

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      event.stopPropagation();
      const rect = container.getBoundingClientRect();
      const cursorX = event.clientX - rect.left - rect.width / 2;
      const cursorY = event.clientY - rect.top - rect.height / 2;
      const { zoom, panX, panY } = stateRef.current;

      const direction = event.deltaY > 0 ? 1 / ZOOM_STEP : ZOOM_STEP;
      const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom * direction));
      if (nextZoom === zoom) return;

      const ratio = nextZoom / zoom;
      let nextPanX = cursorX - (cursorX - panX) * ratio;
      let nextPanY = cursorY - (cursorY - panY) * ratio;

      if (nextZoom <= MIN_ZOOM + 0.001) {
        nextPanX = 0;
        nextPanY = 0;
      }

      setState({ zoom: nextZoom, panX: nextPanX, panY: nextPanY });
    };

    container.addEventListener('wheel', onWheel, { passive: false, capture: true });
    return () => container.removeEventListener('wheel', onWheel, { capture: true });
  }, [container]);

  const zoomBy = useCallback((factor: number, clientX?: number, clientY?: number) => {
    const el = containerRef.current;
    const { zoom, panX, panY } = stateRef.current;
    const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom * factor));
    if (nextZoom === zoom) return;

    let cursorX = 0;
    let cursorY = 0;
    if (el) {
      const rect = el.getBoundingClientRect();
      cursorX = (clientX ?? rect.left + rect.width / 2) - rect.left - rect.width / 2;
      cursorY = (clientY ?? rect.top + rect.height / 2) - rect.top - rect.height / 2;
    }

    const ratio = nextZoom / zoom;
    let nextPanX = cursorX - (cursorX - panX) * ratio;
    let nextPanY = cursorY - (cursorY - panY) * ratio;
    if (nextZoom <= MIN_ZOOM + 0.001) {
      nextPanX = 0;
      nextPanY = 0;
    }
    setState({ zoom: nextZoom, panX: nextPanX, panY: nextPanY });
  }, []);

  const resetZoom = useCallback(() => {
    setState({ zoom: 1, panX: 0, panY: 0 });
  }, []);

  const onPointerDown = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    const isMiddle = event.button === 1;
    const isLeftPan = event.button === 0 && (leftPanEnabled || event.altKey);
    if (!isMiddle && !isLeftPan) return;
    if (stateRef.current.zoom <= MIN_ZOOM) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('button, a, input, label, select, [data-no-pan]')) return;

    // Evita el drag nativo de <img>/SVG, que dispara pointercancel y mata el pan.
    event.preventDefault();

    stopWindowDragTracking();

    const drag: DragState = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: stateRef.current.panX,
      originY: stateRef.current.panY,
      target: event.currentTarget,
      active: false,
    };
    dragRef.current = drag;

    const onWindowMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== drag.pointerId) return;
      const dx = moveEvent.clientX - drag.startX;
      const dy = moveEvent.clientY - drag.startY;

      if (!drag.active) {
        if (dx * dx + dy * dy <= PAN_THRESHOLD_SQ) return;
        drag.active = true;
        didPanRef.current = true;
        try {
          drag.target.setPointerCapture(drag.pointerId);
        } catch {
          // ignore
        }
        setIsPanning(true);
      }

      setState((prev) => ({
        ...prev,
        panX: drag.originX + dx,
        panY: drag.originY + dy,
      }));
    };

    const onWindowUp = (upEvent: PointerEvent) => {
      if (upEvent.pointerId !== drag.pointerId) return;
      didPanRef.current = drag.active;
      if (dragRef.current?.pointerId === drag.pointerId) {
        dragRef.current = null;
      }
      setIsPanning(false);
      if (drag.active) {
        try {
          drag.target.releasePointerCapture(drag.pointerId);
        } catch {
          // ignore
        }
      }
      stopWindowDragTracking();
    };

    window.addEventListener('pointermove', onWindowMove);
    window.addEventListener('pointerup', onWindowUp);
    window.addEventListener('pointercancel', onWindowUp);
    clearWindowDragListeners.current = () => {
      window.removeEventListener('pointermove', onWindowMove);
      window.removeEventListener('pointerup', onWindowUp);
      window.removeEventListener('pointercancel', onWindowUp);
    };
  }, [leftPanEnabled, stopWindowDragTracking]);

  const shouldSuppressClick = useCallback(() => {
    if (didPanRef.current) {
      didPanRef.current = false;
      return true;
    }
    return false;
  }, []);

  const contentStyle: CSSProperties = {
    transform: `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`,
    transformOrigin: 'center center',
    willChange: 'transform',
  };

  return {
    containerRef,
    setContainerRef,
    zoom: state.zoom,
    panX: state.panX,
    panY: state.panY,
    isPanning,
    contentStyle,
    zoomBy,
    resetZoom,
    panHandlers: {
      onPointerDown,
    },
    shouldSuppressClick,
  };
}

/** Proyecta un punto en % del mapa a coordenadas px del área (fuera del transform). */
export function mapPercentToAreaPoint(
  leftPct: number,
  topPct: number,
  imageWidth: number,
  imageHeight: number,
  areaWidth: number,
  areaHeight: number,
  zoom: number,
  panX: number,
  panY: number,
): { x: number; y: number } {
  const relX = (leftPct / 100) * imageWidth - imageWidth / 2;
  const relY = (topPct / 100) * imageHeight - imageHeight / 2;
  return {
    x: areaWidth / 2 + panX + relX * zoom,
    y: areaHeight / 2 + panY + relY * zoom,
  };
}

/** Inversa de `mapPercentToAreaPoint`: px del área → % del mapa (0–100). */
export function areaPointToMapPercent(
  x: number,
  y: number,
  imageWidth: number,
  imageHeight: number,
  areaWidth: number,
  areaHeight: number,
  zoom: number,
  panX: number,
  panY: number,
): { left: number; top: number } | null {
  if (imageWidth <= 0 || imageHeight <= 0 || zoom === 0) return null;
  const relX = (x - areaWidth / 2 - panX) / zoom;
  const relY = (y - areaHeight / 2 - panY) / zoom;
  const left = ((relX + imageWidth / 2) / imageWidth) * 100;
  const top = ((relY + imageHeight / 2) / imageHeight) * 100;
  return {
    left: Math.min(100, Math.max(0, left)),
    top: Math.min(100, Math.max(0, top)),
  };
}
