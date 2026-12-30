import { useCallback, useState } from 'react';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { useFixedRouteMaps } from '../hooks/useFixedRouteMaps';
import { useMapExtracts } from '../hooks/useMapExtracts';
import { useLanguage } from '../i18n/useLanguage';
import {
  allowsFixedPointLabel,
  DEFAULT_FIXED_MARKER_TYPE,
  DEFAULT_ROUTE_POINT_COLOR,
  isLabellessMarkerType,
  type FixedMarkerType,
} from '../types/routes';
import { fileToCompressedDataUrl } from '../utils/routePointImage';
import { AdminLoginCard } from './AdminLoginCard';
import { AdminToolbar } from './AdminToolbar';
import { RouteMapsView } from './RouteMapsView';

export function AdminRoutesPage() {
  const { lang, t } = useLanguage();
  const auth = useAdminAuth();
  const fixed = useFixedRouteMaps('seasonal', { fresh: true });
  const mapExtracts = useMapExtracts(lang, 'seasonal');
  const [selectedMapKey, setSelectedMapKey] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string>(DEFAULT_ROUTE_POINT_COLOR);
  const [draftLabel, setDraftLabel] = useState('');
  const [draftImageUrl, setDraftImageUrl] = useState<string | null>(null);
  const [draftMarkerType, setDraftMarkerType] = useState<FixedMarkerType>(DEFAULT_FIXED_MARKER_TYPE);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [importingMarkers, setImportingMarkers] = useState(false);
  const [importNotice, setImportNotice] = useState<string | null>(null);

  const token = auth.token;
  const fixedPoints = selectedMapKey ? fixed.getPoints(selectedMapKey) : [];

  const handleLogout = () => {
    auth.logout();
    setSelectedMapKey(null);
  };

  const handleAddPoint = useCallback(async (left: number, top: number) => {
    if (!selectedMapKey || !token) return;
    setBusy(true);
    setActionError(null);
    try {
      await fixed.addPoint(token, {
        mapKey: selectedMapKey,
        left,
        top,
        color: selectedColor,
        label: allowsFixedPointLabel(draftMarkerType) ? (draftLabel.trim() || null) : null,
        imageUrl: draftImageUrl,
        markerType: draftMarkerType,
      });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : t.adminLoginError);
    } finally {
      setBusy(false);
    }
  }, [
    draftImageUrl,
    draftLabel,
    draftMarkerType,
    fixed,
    selectedColor,
    selectedMapKey,
    t.adminLoginError,
    token,
  ]);

  const handleRemoveFixed = useCallback(async (pointId: string) => {
    if (!token) return;
    if (!window.confirm(t.adminDeletePoint)) return;
    setBusy(true);
    setActionError(null);
    try {
      await fixed.removePoint(token, pointId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : t.adminLoginError);
    } finally {
      setBusy(false);
    }
  }, [fixed, t.adminDeletePoint, t.adminLoginError, token]);

  const handleMoveFixed = useCallback(async (pointId: string, left: number, top: number) => {
    if (!token) return;
    setActionError(null);
    try {
      await fixed.patchPoint(token, pointId, { left, top });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : t.adminLoginError);
    }
  }, [fixed, t.adminLoginError, token]);

  const handleUpdateLabel = useCallback(async (pointId: string, label: string) => {
    if (!token) return;
    setBusy(true);
    setActionError(null);
    try {
      await fixed.patchPoint(token, pointId, { label: label || null });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : t.adminLoginError);
    } finally {
      setBusy(false);
    }
  }, [fixed, t.adminLoginError, token]);

  const handleUpdateImage = useCallback(async (pointId: string, imageUrl: string | null) => {
    if (!token) return;
    setBusy(true);
    setActionError(null);
    try {
      await fixed.patchPoint(token, pointId, { imageUrl });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : t.adminLoginError);
    } finally {
      setBusy(false);
    }
  }, [fixed, t.adminLoginError, token]);

  const handleUpdateMarkerType = useCallback(async (pointId: string, markerType: FixedMarkerType) => {
    if (!token) return;
    setBusy(true);
    setActionError(null);
    try {
      await fixed.patchPoint(token, pointId, {
        markerType,
        ...(isLabellessMarkerType(markerType) ? { label: null } : {}),
      });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : t.adminLoginError);
    } finally {
      setBusy(false);
    }
  }, [fixed, t.adminLoginError, token]);

  const handleImportTarkovDocs = useCallback(async () => {
    if (!token) return;
    setImportingMarkers(true);
    setActionError(null);
    setImportNotice(null);
    try {
      const res = await fetch('/api/fixed-routes?action=import-tarkovdocs', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error || `HTTP ${res.status}`);
      }
      const data = (await res.json()) as { count?: number; added?: number };
      await fixed.reload();
      setImportNotice(t.adminRoutesMarkersImported(data.added ?? data.count ?? 0));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : t.adminLoginError);
    } finally {
      setImportingMarkers(false);
    }
  }, [fixed, t.adminLoginError, t.adminRoutesMarkersImported, token]);

  const handleDraftImageFile = useCallback(async (file: File | null) => {
    if (!file) {
      setDraftImageUrl(null);
      return;
    }
    setActionError(null);
    try {
      setDraftImageUrl(await fileToCompressedDataUrl(file));
    } catch {
      setActionError(t.adminPointImageError);
    }
  }, [t.adminPointImageError]);

  const handlePointImageFile = useCallback(async (pointId: string, file: File | null) => {
    if (!file) {
      await handleUpdateImage(pointId, null);
      return;
    }
    setActionError(null);
    try {
      const imageUrl = await fileToCompressedDataUrl(file);
      await handleUpdateImage(pointId, imageUrl);
    } catch {
      setActionError(t.adminPointImageError);
    }
  }, [handleUpdateImage, t.adminPointImageError]);

  if (auth.status === 'checking') {
    return (
      <div className="admin-routes-page admin-routes-page--login">
        <p className="admin-muted">{t.adminWorking}</p>
      </div>
    );
  }

  if (auth.status === 'locked') {
    return (
      <div className="admin-routes-page admin-routes-page--login">
        <AdminLoginCard
          title={t.adminLoginTitle}
          subtitle={t.adminRoutesHint}
          loginValue={auth.loginValue}
          onLoginValueChange={auth.setLoginValue}
          onSubmit={auth.login}
          loggingIn={auth.loggingIn}
          error={auth.loginError ? t.adminLoginError : null}
        />
        <a className="admin-back-link" href="/">{t.routesBackToMaps}</a>
      </div>
    );
  }

  return (
    <div className="admin-routes-page">
      <AdminToolbar
        section="routes"
        title={t.adminNavRoutes}
        appTitle={t.appTitle}
        navDashboard={t.adminNavDashboard}
        navRoutes={t.adminNavRoutes}
        navReports={t.adminReportsNav}
        logoutLabel={t.adminLogout}
        onLogout={handleLogout}
        actions={(
          <button
            type="button"
            className="admin-tool-btn admin-tool-btn--primary"
            onClick={() => { void handleImportTarkovDocs(); }}
            disabled={importingMarkers || busy}
          >
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5v3h-3"
              />
            </svg>
            <span>
              {importingMarkers ? t.adminRoutesImportingMarkers : t.adminRoutesImportMarkers}
            </span>
          </button>
        )}
      />
      {actionError && <p className="admin-action-error">{actionError}</p>}
      {importNotice && <p className="admin-action-notice">{importNotice}</p>}
      <div className="admin-routes-body">
        <RouteMapsView
          mode="admin"
          routes={{}}
          fixedRoutes={fixed.routes}
          selectedMapKey={selectedMapKey}
          onSelectMap={setSelectedMapKey}
          points={[]}
          fixedPoints={fixedPoints}
          mapExtracts={
            selectedMapKey ? mapExtracts.extracts[selectedMapKey] ?? [] : []
          }
          mapPmcSpawns={
            selectedMapKey ? mapExtracts.pmcSpawns[selectedMapKey] ?? [] : []
          }
          mapUntarSpawns={
            selectedMapKey ? mapExtracts.untarSpawns[selectedMapKey] ?? [] : []
          }
          selectedColor={selectedColor}
          colorLabels={{}}
          onChangeColor={setSelectedColor}
          onAddPoint={(left, top) => { void handleAddPoint(left, top); }}
          onRemovePoint={() => {}}
          draftLabel={draftLabel}
          onChangeDraftLabel={setDraftLabel}
          draftImageUrl={draftImageUrl}
          onChangeDraftImageFile={(file) => { void handleDraftImageFile(file); }}
          onClearDraftImage={() => setDraftImageUrl(null)}
          draftMarkerType={draftMarkerType}
          onChangeDraftMarkerType={setDraftMarkerType}
          onRemoveFixedPoint={(id) => { void handleRemoveFixed(id); }}
          onMoveFixedPoint={(id, left, top) => { void handleMoveFixed(id, left, top); }}
          onUpdateFixedLabel={(id, label) => { void handleUpdateLabel(id, label); }}
          onUpdateFixedImage={(id, file) => { void handlePointImageFile(id, file); }}
          onUpdateFixedMarkerType={(id, markerType) => { void handleUpdateMarkerType(id, markerType); }}
          fixedLoading={fixed.loading}
          fixedError={fixed.error}
          onEnsureFixedImage={fixed.ensureImage}
          onPrefetchFixedImages={fixed.prefetchMapImages}
          busy={busy}
          title={t.adminRoutesTitle}
          hint={t.adminRoutesHint}
          t={t}
        />
      </div>
    </div>
  );
}
