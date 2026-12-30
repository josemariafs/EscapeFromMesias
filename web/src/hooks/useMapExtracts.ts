import { useEffect, useState } from 'react';
import { fetchMapGeoData, type MapGeoData } from '../api/mapExtracts';
import type { GameMode } from '../types';
import type { MapExtractsData } from '../utils/mapExtracts';
import type { MapPmcSpawnsData, MapUntarSpawnsData } from '../utils/mapSpawns';

const cache = new Map<string, MapGeoData>();

export function useMapExtracts(lang: 'es' | 'en', gameMode: GameMode) {
  const cacheKey = `${gameMode}:${lang}:geo-v2`;
  const [extracts, setExtracts] = useState<MapExtractsData>(
    () => cache.get(cacheKey)?.extracts ?? {},
  );
  const [pmcSpawns, setPmcSpawns] = useState<MapPmcSpawnsData>(
    () => cache.get(cacheKey)?.pmcSpawns ?? {},
  );
  const [untarSpawns, setUntarSpawns] = useState<MapUntarSpawnsData>(
    () => cache.get(cacheKey)?.untarSpawns ?? {},
  );
  const [loading, setLoading] = useState(() => !cache.has(cacheKey));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const cached = cache.get(cacheKey);
    if (cached) {
      setExtracts(cached.extracts);
      setPmcSpawns(cached.pmcSpawns);
      setUntarSpawns(cached.untarSpawns ?? {});
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    fetchMapGeoData(lang, gameMode)
      .then((data) => {
        if (cancelled) return;
        cache.set(cacheKey, data);
        setExtracts(data.extracts);
        setPmcSpawns(data.pmcSpawns);
        setUntarSpawns(data.untarSpawns ?? {});
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : String(err));
        setExtracts({});
        setPmcSpawns({});
        setUntarSpawns({});
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [cacheKey, lang, gameMode]);

  return { extracts, pmcSpawns, untarSpawns, loading, error };
}
