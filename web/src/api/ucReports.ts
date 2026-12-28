import { getStoredSiteSession } from './siteAuth';
import type { FixedMarkerType, RouteEnvironment } from '../types/routes';

export type UcReportStatus = 'pending' | 'accepted' | 'rejected';

export interface UcDocumentReport {
  id: string;
  mapKey: string;
  environment: RouteEnvironment;
  left: number;
  top: number;
  label?: string;
  description?: string;
  imageUrl: string;
  status: UcReportStatus;
  submittedBy?: string;
  createdAt: string;
  updatedAt: string;
  reviewedAt?: string;
  fixedPointId?: string;
}

export interface SubmitUcReportInput {
  mapKey: string;
  environment: RouteEnvironment;
  left: number;
  top: number;
  label?: string;
  description?: string;
  imageUrl: string;
}

export type SubmitUcReportResult =
  | { ok: true; report: UcDocumentReport }
  | { ok: false; error: string };

function authHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

export async function submitUcDocumentReport(
  input: SubmitUcReportInput,
): Promise<SubmitUcReportResult> {
  const token = getStoredSiteSession();
  if (!token) return { ok: false, error: 'session' };

  try {
    const res = await fetch('/api/uc-reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token,
        mapKey: input.mapKey,
        environment: input.environment,
        left: input.left,
        top: input.top,
        label: input.label ?? null,
        description: input.description ?? null,
        imageUrl: input.imageUrl,
      }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      return { ok: false, error: data?.error?.trim() || `http_${res.status}` };
    }
    const data = (await res.json()) as { report: UcDocumentReport };
    return { ok: true, report: data.report };
  } catch {
    return { ok: false, error: 'network' };
  }
}

export async function fetchUcDocumentReports(
  token: string,
  status: UcReportStatus = 'pending',
): Promise<UcDocumentReport[]> {
  const res = await fetch(`/api/uc-reports?status=${encodeURIComponent(status)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(data?.error?.trim() || `http_${res.status}`);
  }
  const data = (await res.json()) as { reports: UcDocumentReport[] };
  return data.reports ?? [];
}

export async function reviewUcDocumentReport(
  token: string,
  reportId: string,
  action: 'accept' | 'reject',
  markerType?: FixedMarkerType,
): Promise<UcDocumentReport> {
  const res = await fetch('/api/uc-reports', {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({
      id: reportId,
      action,
      ...(action === 'accept' && markerType ? { markerType } : {}),
    }),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(data?.error?.trim() || `http_${res.status}`);
  }
  const data = (await res.json()) as { report: UcDocumentReport };
  return data.report;
}

export async function updateUcDocumentReportPosition(
  token: string,
  reportId: string,
  left: number,
  top: number,
): Promise<UcDocumentReport> {
  const res = await fetch('/api/uc-reports', {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ id: reportId, action: 'update', left, top }),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(data?.error?.trim() || `http_${res.status}`);
  }
  const data = (await res.json()) as { report: UcDocumentReport };
  return data.report;
}
