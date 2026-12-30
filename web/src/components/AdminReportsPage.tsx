import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import {
  fetchUcDocumentReports,
  reviewUcDocumentReport,
  updateUcDocumentReportPosition,
  type UcDocumentReport,
  type UcReportStatus,
} from '../api/ucReports';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { useFixedRouteMaps } from '../hooks/useFixedRouteMaps';
import { mapPercentToAreaPoint, useMapPanZoom } from '../hooks/useMapPanZoom';
import { useLanguage } from '../i18n/useLanguage';
import {
  floorMarkerInfo,
  UC_DOCUMENT_MARKER_INFO,
  type FixedMarkerType,
} from '../types/routes';
import { getMapSvgUrl, ROUTE_MAPS } from '../utils/maps';
import { AdminLoginCard } from './AdminLoginCard';
import { AdminToolbar } from './AdminToolbar';
import { FloorMarkerIcon } from './FloorMarkerIcon';
import { MapFloatingTooltip, type MapFloatingTooltipData } from './MapFloatingTooltip';
import { MarkerTypeSelector } from './MarkerTypeSelector';

function mapLabel(mapKey: string): string {
  return ROUTE_MAPS.find((m) => m.key === mapKey)?.name ?? mapKey;
}

export function AdminReportsPage() {
  const { t } = useLanguage();
  const auth = useAdminAuth();
  const [statusFilter, setStatusFilter] = useState<UcReportStatus>('pending');
  const [mapFilter, setMapFilter] = useState<string>('all');
  const [reports, setReports] = useState<UcDocumentReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftPosition, setDraftPosition] = useState<{ left: number; top: number } | null>(null);
  const [draggingPin, setDraggingPin] = useState(false);
  const [reviewMarkerType, setReviewMarkerType] = useState<FixedMarkerType>('uc-document');
  const [markerTooltip, setMarkerTooltip] = useState<
    (MapFloatingTooltipData & { id: string }) | null
  >(null);
  const [markerImageTooltip, setMarkerImageTooltip] = useState<{
    id: string;
    x: number;
    y: number;
    src: string;
    label: string;
    description: string;
    documentStyle: boolean;
  } | null>(null);
  const markerHoverTokenRef = useRef(0);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapImageRef = useRef<HTMLImageElement>(null);
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [areaSize, setAreaSize] = useState({ width: 0, height: 0 });
  const fixedMaps = useFixedRouteMaps('seasonal', {
    enabled: auth.status === 'unlocked',
    fresh: true,
  });

  const load = useCallback(async () => {
    if (!auth.token) return;
    setLoading(true);
    setError(null);
    try {
      const list = await fetchUcDocumentReports(auth.token, statusFilter);
      setReports(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setReports([]);
      setSelectedId(null);
    } finally {
      setLoading(false);
    }
  }, [auth.token, statusFilter]);

  useEffect(() => {
    if (auth.status === 'unlocked') void load();
  }, [auth.status, load]);

  const filteredReports = useMemo(
    () => (mapFilter === 'all' ? reports : reports.filter((r) => r.mapKey === mapFilter)),
    [reports, mapFilter],
  );

  useEffect(() => {
    setSelectedId((current) => {
      if (current && filteredReports.some((r) => r.id === current)) return current;
      return filteredReports[0]?.id ?? null;
    });
  }, [filteredReports]);

  const selected = filteredReports.find((r) => r.id === selectedId) ?? null;
  const mapUrl = selected ? getMapSvgUrl(selected.mapKey) : null;

  const currentMarkers = useMemo(() => {
    if (!selected) return [];
    return fixedMaps.points.filter(
      (point) =>
        point.mapKey === selected.mapKey &&
        point.environment === selected.environment &&
        point.id !== selected.fixedPointId,
    );
  }, [fixedMaps.points, selected]);

  const {
    setContainerRef: setMapAreaRef,
    containerRef: mapAreaRef,
    zoom,
    panX,
    panY,
    isPanning,
    contentStyle,
    zoomBy,
    resetZoom,
    panHandlers,
  } = useMapPanZoom(selected ? `${selected.id}:${selected.mapKey}` : null);

  useEffect(() => {
    setDraftPosition(null);
    setDraggingPin(false);
    setReviewMarkerType('uc-document');
    setMarkerTooltip(null);
    setMarkerImageTooltip(null);
  }, [selectedId]);

  const selectedMapKeyForImages = selected?.mapKey ?? null;
  useEffect(() => {
    if (!selectedMapKeyForImages) return;
    void fixedMaps.prefetchMapImages(selectedMapKeyForImages);
  }, [fixedMaps.prefetchMapImages, selectedMapKeyForImages]);

  useEffect(() => {
    if (!selected || selected.status !== 'accepted') return;
    const fixedPoint = fixedMaps.points.find((point) => point.id === selected.fixedPointId);
    if (fixedPoint) setReviewMarkerType(fixedPoint.markerType ?? 'uc-document');
  }, [selected, fixedMaps.points]);

  const fitMapImage = useCallback(() => {
    const area = mapAreaRef.current;
    const img = mapImageRef.current;
    if (!area) return;
    const areaWidth = area.clientWidth;
    const areaHeight = area.clientHeight;
    if (!img?.naturalWidth || !img.naturalHeight || areaWidth <= 0 || areaHeight <= 0) return;
    const scale = Math.min(areaWidth / img.naturalWidth, areaHeight / img.naturalHeight);
    setAreaSize({ width: areaWidth, height: areaHeight });
    setImageSize({
      width: Math.round(img.naturalWidth * scale),
      height: Math.round(img.naturalHeight * scale),
    });
  }, [mapAreaRef]);

  const projectMarker = useCallback((left: number, top: number) => {
    if (imageSize.width <= 0 || areaSize.width <= 0) return null;
    return mapPercentToAreaPoint(
      left,
      top,
      imageSize.width,
      imageSize.height,
      areaSize.width,
      areaSize.height,
      zoom,
      panX,
      panY,
    );
  }, [areaSize.height, areaSize.width, imageSize.height, imageSize.width, panX, panY, zoom]);

  const selectedReportId = selected?.id ?? null;
  const selectedMapKey = selected?.mapKey ?? null;

  useEffect(() => {
    if (!selectedReportId) return undefined;
    setImageSize({ width: 0, height: 0 });
    fitMapImage();
    const area = mapAreaRef.current;
    if (!area) return undefined;
    const observer = new ResizeObserver(() => fitMapImage());
    observer.observe(area);
    return () => observer.disconnect();
  }, [selectedReportId, selectedMapKey, fitMapImage, mapAreaRef]);

  const handlePinPointerDown = (event: PointerEvent<HTMLSpanElement>) => {
    if (!selected || selected.status !== 'pending' || busyId) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDraggingPin(true);
    const rect = mapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const left = Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100));
    const top = Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100));
    setDraftPosition({ left, top });
  };

  const handlePinPointerMove = (event: PointerEvent<HTMLSpanElement>) => {
    if (!draggingPin || !selected) return;
    const rect = mapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const left = Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100));
    const top = Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100));
    setDraftPosition({ left, top });
  };

  const handlePinPointerUp = async (event: PointerEvent<HTMLSpanElement>) => {
    if (!draggingPin || !selected || !auth.token) return;
    setDraggingPin(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const rect = mapRef.current?.getBoundingClientRect();
    const fallback = draftPosition ?? { left: selected.left, top: selected.top };
    const nextLeft = rect
      ? Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100))
      : fallback.left;
    const nextTop = rect
      ? Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100))
      : fallback.top;
    const roundedLeft = Math.round(nextLeft * 1000) / 1000;
    const roundedTop = Math.round(nextTop * 1000) / 1000;
    setDraftPosition({ left: roundedLeft, top: roundedTop });
    try {
      const updated = await updateUcDocumentReportPosition(
        auth.token,
        selected.id,
        roundedLeft,
        roundedTop,
      );
      setReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setDraftPosition(null);
      await load();
    }
  };

  const handleReview = async (reportId: string, action: 'accept' | 'reject') => {
    if (!auth.token) return;
    setBusyId(reportId);
    setError(null);
    try {
      await reviewUcDocumentReport(
        auth.token,
        reportId,
        action,
        action === 'accept' ? reviewMarkerType : undefined,
      );
      await load();
      if (action === 'accept') await fixedMaps.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyId(null);
    }
  };

  if (auth.status === 'checking') {
    return (
      <div className="admin-page admin-page--login">
        <div className="loader" />
      </div>
    );
  }

  if (auth.status === 'locked') {
    return (
      <div className="admin-page admin-page--login">
        <AdminLoginCard
          title={t.adminReportsTitle}
          subtitle={t.adminReportsHint}
          loginValue={auth.loginValue}
          onLoginValueChange={auth.setLoginValue}
          onSubmit={auth.login}
          loggingIn={auth.loggingIn}
          error={auth.loginError}
        />
      </div>
    );
  }

  return (
    <div className="admin-page admin-reports-page">
      <AdminToolbar
        section="reports"
        title={t.adminReportsTitle}
        appTitle={t.appTitle}
        navDashboard={t.adminNavDashboard}
        navRoutes={t.adminNavRoutes}
        navReports={t.adminReportsNav}
        logoutLabel={t.adminLogout}
        onLogout={auth.logout}
        actions={(
          <button
            type="button"
            className="admin-tool-btn admin-tool-btn--ghost"
            onClick={() => {
              void load();
              void fixedMaps.reload();
            }}
            disabled={loading}
          >
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.5 8A5.5 5.5 0 1 1 11.2 3.4M13.5 2.5v3.2h-3.2"
              />
            </svg>
            <span>{t.adminReportsRefresh}</span>
          </button>
        )}
        secondary={(
          <div className="admin-reports-filters">
            <div className="segmented" role="tablist" aria-label={t.adminReportsFilter}>
              {(['pending', 'accepted', 'rejected'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === status}
                  className={`segmented-item${statusFilter === status ? ' active' : ''}`}
                  onClick={() => setStatusFilter(status)}
                >
                  {status === 'pending'
                    ? t.adminReportsPending
                    : status === 'accepted'
                      ? t.adminReportsAccepted
                      : t.adminReportsRejected}
                </button>
              ))}
            </div>
            <select
              className="admin-usage-select admin-reports-map-select"
              value={mapFilter}
              onChange={(event) => setMapFilter(event.target.value)}
              aria-label={t.adminReportsMapFilter}
              title={t.adminReportsMapFilter}
            >
              <option value="all">{t.adminReportsAllMaps}</option>
              {ROUTE_MAPS.map((map) => (
                <option key={map.key} value={map.key}>{map.name}</option>
              ))}
            </select>
          </div>
        )}
      />

      {error && <p className="admin-action-error">{error}</p>}

      <div className="admin-reports-body">
        <aside className="admin-reports-list">
          {loading && <p className="admin-reports-empty">{t.adminWorking}</p>}
          {!loading && filteredReports.length === 0 && (
            <p className="admin-reports-empty">
              {mapFilter === 'all' ? t.adminReportsEmpty : t.adminReportsEmptyMap}
            </p>
          )}
          <ul>
            {filteredReports.map((report) => (
              <li key={report.id}>
                <button
                  type="button"
                  className={`admin-reports-item${selectedId === report.id ? ' active' : ''}`}
                  onClick={() => setSelectedId(report.id)}
                >
                  <strong>{report.label?.trim() || t.adminMarkerTypeUcDocument}</strong>
                  <span>
                    {mapLabel(report.mapKey)}
                    {' · '}
                    {report.environment === 'regular'
                      ? t.routeEnvironmentRegular
                      : t.routeEnvironmentSeasonal}
                  </span>
                  <span className="admin-reports-item-date">
                    {new Date(report.createdAt).toLocaleString()}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section className="admin-reports-detail">
          {!selected ? (
            <p className="admin-reports-empty">{t.adminReportsSelect}</p>
          ) : (
            <>
              <header className="admin-reports-detail-header">
                <div>
                  <h2>{selected.label?.trim() || t.adminMarkerTypeUcDocument}</h2>
                  <p>
                    {mapLabel(selected.mapKey)}
                    {' · '}
                    {selected.environment === 'regular'
                      ? t.routeEnvironmentRegular
                      : t.routeEnvironmentSeasonal}
                    {selected.submittedBy ? ` · ${selected.submittedBy}` : ''}
                  </p>
                </div>
                {selected.status === 'pending' && (
                  <div className="admin-reports-detail-actions">
                    <button
                      type="button"
                      className="btn btn-wipe"
                      disabled={busyId === selected.id}
                      onClick={() => void handleReview(selected.id, 'reject')}
                    >
                      {t.adminReportsReject}
                    </button>
                    <button
                      type="button"
                      className="btn btn-start"
                      disabled={busyId === selected.id}
                      onClick={() => void handleReview(selected.id, 'accept')}
                    >
                      {t.adminReportsAccept}
                    </button>
                  </div>
                )}
              </header>

              {selected.description && (
                <p className="admin-reports-description">{selected.description}</p>
              )}

              {selected.status === 'pending' && (
                <div className="admin-reports-marker-assign">
                  <span className="admin-reports-marker-assign-label">{t.adminMarkerType}</span>
                  <MarkerTypeSelector
                    value={reviewMarkerType}
                    onChange={setReviewMarkerType}
                    disabled={busyId === selected.id}
                    t={t}
                    includeDefault={false}
                  />
                </div>
              )}

              <div className="admin-reports-preview">
                {mapUrl && (
                  <div className="admin-reports-map">
                    <div
                      className={`admin-reports-map-viewport${zoom > 1 ? ' is-zoomed' : ''}${isPanning ? ' is-panning' : ''}`}
                      ref={setMapAreaRef}
                      onPointerDown={panHandlers.onPointerDown}
                    >
                      <div
                        className="admin-reports-map-content"
                        ref={mapRef}
                        style={{
                          width: imageSize.width > 0 ? `${imageSize.width}px` : undefined,
                          height: imageSize.height > 0 ? `${imageSize.height}px` : undefined,
                          ...contentStyle,
                        }}
                      >
                        <img
                          ref={mapImageRef}
                          className="admin-reports-map-image"
                          src={mapUrl}
                          alt={mapLabel(selected.mapKey)}
                          draggable={false}
                          onLoad={fitMapImage}
                        />
                      </div>
                      {currentMarkers.map((marker) => {
                        const pos = projectMarker(marker.left, marker.top);
                        if (!pos) return null;
                        const isUc = marker.markerType === 'uc-document';
                        const floor = floorMarkerInfo(marker.markerType);
                        const isIconLike = isUc || Boolean(floor);
                        const label = marker.label?.trim() ?? '';
                        const typeTitle = floor
                          ? t.adminMarkerTypeFloor(floor.label)
                          : isUc
                            ? t.adminMarkerTypeUcDocument
                            : t.adminMarkerTypeDefault;
                        const title = label || typeTitle;
                        const accent = floor?.color
                          ?? (isUc ? undefined : marker.color);
                        return (
                          <span
                            key={marker.id}
                            className={[
                              'admin-reports-map-marker',
                              isIconLike ? 'admin-reports-map-marker--floor' : '',
                            ].filter(Boolean).join(' ')}
                            style={{
                              left: `${pos.x}px`,
                              top: `${pos.y}px`,
                              ...(isIconLike
                                ? {}
                                : ({ '--marker-color': marker.color } as CSSProperties)),
                            }}
                            onMouseEnter={(event) => {
                              if (draggingPin) return;
                              const rect = event.currentTarget.getBoundingClientRect();
                              const token = ++markerHoverTokenRef.current;
                              const x = rect.left + rect.width / 2;
                              const y = rect.top;
                              const description = marker.description?.trim() || '';
                              setMarkerImageTooltip(null);
                              setMarkerTooltip({
                                id: marker.id,
                                x,
                                y,
                                title,
                                subtitle: label ? typeTitle : undefined,
                                description: description || undefined,
                                iconFloor: isUc ? UC_DOCUMENT_MARKER_INFO : undefined,
                                iconAlt: title,
                                accent,
                              });
                              if (!marker.imageUrl && !marker.hasImage) return;
                              void (async () => {
                                const src = marker.imageUrl
                                  ?? await fixedMaps.ensureImage(marker.id);
                                if (token !== markerHoverTokenRef.current || !src) return;
                                setMarkerTooltip(null);
                                setMarkerImageTooltip({
                                  id: marker.id,
                                  x,
                                  y,
                                  src,
                                  label: title,
                                  description,
                                  documentStyle: isUc,
                                });
                              })();
                            }}
                            onMouseLeave={() => {
                              markerHoverTokenRef.current += 1;
                              setMarkerTooltip((current) =>
                                current?.id === marker.id ? null : current);
                              setMarkerImageTooltip((current) =>
                                current?.id === marker.id ? null : current);
                            }}
                            data-no-pan
                          >
                            {floor ? (
                              <FloorMarkerIcon
                                label={floor.label}
                                color={floor.color}
                                className="admin-reports-marker-floor-pin"
                              />
                            ) : isUc ? (
                              <FloorMarkerIcon
                                label={UC_DOCUMENT_MARKER_INFO.label}
                                color={UC_DOCUMENT_MARKER_INFO.color}
                                className="admin-reports-marker-floor-pin"
                              />
                            ) : (
                              <span className="admin-reports-map-marker-dot" />
                            )}
                          </span>
                        );
                      })}
                      {(() => {
                        const activePin = draftPosition ?? selected;
                        const pinPos = projectMarker(activePin.left, activePin.top);
                        if (!pinPos) return null;
                        return (
                          <span
                            className={`admin-reports-map-pin${selected.status === 'pending' ? ' is-draggable' : ''}${draggingPin ? ' is-dragging' : ''}`}
                            style={{
                              left: `${pinPos.x}px`,
                              top: `${pinPos.y}px`,
                            }}
                            title={selected.status === 'pending' ? t.adminReportsDragHint : undefined}
                            data-no-pan
                            onPointerDown={handlePinPointerDown}
                            onPointerMove={handlePinPointerMove}
                            onPointerUp={(event) => { void handlePinPointerUp(event); }}
                            onPointerCancel={(event) => { void handlePinPointerUp(event); }}
                          >
                            {(() => {
                              const floor = floorMarkerInfo(reviewMarkerType);
                              const pin = floor ?? (
                                reviewMarkerType === 'uc-document'
                                  ? UC_DOCUMENT_MARKER_INFO
                                  : null
                              );
                              if (pin) {
                                return (
                                  <FloorMarkerIcon
                                    label={pin.label}
                                    color={pin.color}
                                    className="admin-reports-pin-floor"
                                  />
                                );
                              }
                              return <span className="admin-reports-map-marker-dot" />;
                            })()}
                          </span>
                        );
                      })()}
                    </div>
                    <div
                      className="goal-graph-controls admin-reports-map-controls"
                      role="group"
                      aria-label={t.goalsZoomControls}
                    >
                      <button
                        type="button"
                        className="goal-graph-zoom-btn"
                        onClick={() => zoomBy(1 / 1.25)}
                        aria-label={t.goalsZoomOut}
                        title={t.goalsZoomOut}
                      >
                        −
                      </button>
                      <span className="goal-graph-zoom-value">{Math.round(zoom * 100)}%</span>
                      <button
                        type="button"
                        className="goal-graph-zoom-btn"
                        onClick={() => zoomBy(1.25)}
                        aria-label={t.goalsZoomIn}
                        title={t.goalsZoomIn}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="goal-graph-zoom-btn goal-graph-zoom-reset"
                        onClick={resetZoom}
                        aria-label={t.goalsZoomReset}
                        title={t.goalsZoomReset}
                      >
                        ⟲
                      </button>
                    </div>
                    <div className="admin-reports-map-legend">
                      {t.adminReportsMarkersLegend}: {currentMarkers.length}
                    </div>
                  </div>
                )}
                <div className="admin-reports-image">
                  <img src={selected.imageUrl} alt={selected.label ?? ''} />
                </div>
              </div>
              <MapFloatingTooltip
                tooltip={
                  markerTooltip
                  && (!markerImageTooltip || markerImageTooltip.id !== markerTooltip.id)
                    ? markerTooltip
                    : null
                }
              />
              {markerImageTooltip && (
                <div
                  className={[
                    'route-fixed-image-tooltip',
                    markerImageTooltip.documentStyle
                      ? 'route-fixed-image-tooltip--document'
                      : '',
                  ].filter(Boolean).join(' ')}
                  role="tooltip"
                  style={{
                    left: markerImageTooltip.x,
                    top: markerImageTooltip.y,
                  }}
                >
                  {markerImageTooltip.documentStyle && markerImageTooltip.label && (
                    <span className="route-fixed-image-tooltip-label">
                      {markerImageTooltip.label}
                    </span>
                  )}
                  <img
                    src={markerImageTooltip.src}
                    alt={markerImageTooltip.label}
                  />
                  {!markerImageTooltip.documentStyle && markerImageTooltip.label && (
                    <span className="route-fixed-image-tooltip-label">
                      {markerImageTooltip.label}
                    </span>
                  )}
                  {markerImageTooltip.description && (
                    <span className="route-fixed-image-tooltip-desc">
                      {markerImageTooltip.description}
                    </span>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
