import { useCallback, useEffect, useState } from 'react';
import { GOAL_BY_ID } from '../data/goals';

const STORAGE_KEY = 'efg-admin-goals:v1';
export const DEFAULT_GOAL_COLOR = '#e6a817';

interface StoredGoals {
  goalIds: string[];
  color: string;
}

function isAllowedGoalId(id: string): boolean {
  return GOAL_BY_ID.has(id) || /^task:[A-Za-z0-9_-]+$/.test(id);
}

function normalizeColor(value: unknown): string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value)
    ? value
    : DEFAULT_GOAL_COLOR;
}

function readStored(): StoredGoals {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { goalIds: [], color: DEFAULT_GOAL_COLOR };
    const parsed = JSON.parse(raw) as Partial<StoredGoals>;
    const goalIds = Array.isArray(parsed.goalIds)
      ? parsed.goalIds.filter(
          (id): id is string => typeof id === 'string' && isAllowedGoalId(id),
        )
      : [];
    return { goalIds, color: normalizeColor(parsed.color) };
  } catch {
    return { goalIds: [], color: DEFAULT_GOAL_COLOR };
  }
}

function writeStored(value: StoredGoals): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // ignore quota / private mode
  }
}

export function useAdminGoals() {
  const [state, setState] = useState<StoredGoals>(readStored);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      setState(readStored());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggleGoal = useCallback((goalId: string) => {
    setState((prev) => {
      const nextIds = prev.goalIds.includes(goalId)
        ? prev.goalIds.filter((id) => id !== goalId)
        : [...prev.goalIds, goalId];
      const next = { ...prev, goalIds: nextIds };
      writeStored(next);
      return next;
    });
  }, []);

  const setColor = useCallback((color: string) => {
    setState((prev) => {
      const next = { ...prev, color: normalizeColor(color) };
      writeStored(next);
      return next;
    });
  }, []);

  const clearGoals = useCallback(() => {
    setState((prev) => {
      const next = { ...prev, goalIds: [] };
      writeStored(next);
      return next;
    });
  }, []);

  return {
    goalIds: state.goalIds,
    color: state.color,
    toggleGoal,
    setColor,
    clearGoals,
  };
}
