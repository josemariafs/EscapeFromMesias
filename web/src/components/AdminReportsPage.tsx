import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import {
  fetchUcDocumentReports,
  reviewUcDocumentReport,
  updateUcDocumentReportPosition,
  type UcDocumentReport,
  type UcReportStatus,
} from '../api/ucReports';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { useLanguage } from '../i18n/useLanguage';
import { UC_MARKER_ICON_URL } from '../types/routes';
import { getMapSvgUrl, ROUTE_MAPS } from '../utils/maps';
import { AdminLoginCard } from './AdminLoginCard';
import { AdminToolbar } from './AdminToolbar';

function mapLabel(mapKey: string): string {
  return ROUTE_MAPS.find((m) => m.key === mapKey)?.name ?? mapKey;
}

export function AdminReportsPage() {
  const { t } = useLanguage();
  const auth = useAdminAuth();
  const [statusFilter, setStatusFilter] = useState<UcReportStatus>('pending');
  const [reports, setReports] = useState<UcDocumentReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftPosition, setDraftPosition] = useState<{ left: number; top: number } | null>(null);
  const [draggingPin, setDraggingPin] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    if (!auth.token) return;
    setLoading(true);
    setError(null);
    try {
      const list = await fetchUcDocumentReports(auth.token, statusFilter);
      setReports(list);
      setSelectedId((current) => {
        if (current && list.some((r) => r.id === current)) return current;
        return list[0]?.id ?? null;
      });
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

  const selected = reports.find((r) => r.id === selectedId) ?? null;
  const mapUrl = selected ? getMapSvgUrl(selected.mapKey) : null;

  useEffect(() => {
    setDraftPosition(null);
    setDraggingPin(false);
  }, [selectedId]);

  const handlePinPointerDown = (event: PointerEvent<HTMLSpanElement>) => {
    if (!selected || selected.status !== 'pending' || busyId) return;
    event.preventDefault();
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
      await reviewUcDocumentReport(auth.token, reportId, action);
      await load();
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
            onClick={() => void load()}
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
        )}
      />

      {error && <p className="admin-action-error">{error}</p>}

      <div className="admin-reports-body">
        <aside className="admin-reports-list">
          {loading && <p className="admin-reports-empty">{t.adminWorking}</p>}
          {!loading && reports.length === 0 && (
            <p className="admin-reports-empty">{t.adminReportsEmpty}</p>
          )}
          <ul>
            {reports.map((report) => (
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

              <div className="admin-reports-preview">
                {mapUrl && (
                  <div className="admin-reports-map" ref={mapRef}>
                    <img src={mapUrl} alt={mapLabel(selected.mapKey)} draggable={false} />
                    <span
                      className={`admin-reports-map-pin${selected.status === 'pending' ? ' is-draggable' : ''}${draggingPin ? ' is-dragging' : ''}`}
                      style={{
                        left: `${(draftPosition ?? selected).left}%`,
                        top: `${(draftPosition ?? selected).top}%`,
                      }}
                      title={selected.status === 'pending' ? t.adminReportsDragHint : undefined}
                      onPointerDown={handlePinPointerDown}
                      onPointerMove={handlePinPointerMove}
                      onPointerUp={(event) => { void handlePinPointerUp(event); }}
                      onPointerCancel={(event) => { void handlePinPointerUp(event); }}
                    >
                      <img src={UC_MARKER_ICON_URL} alt="" draggable={false} />
                    </span>
                  </div>
                )}
                <div className="admin-reports-image">
                  <img src={selected.imageUrl} alt={selected.label ?? ''} />
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
