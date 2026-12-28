import { useEffect, useMemo, useState, type UIEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  NEGATIVE_PERKS,
  POSITIVE_PERKS,
  getPerkText,
  type Perk,
} from '../data/perks';
import type { Lang, Translations } from '../i18n/translations';
import { ACHIEVEMENTS, type Achievement } from '../data/achievements';
import { PERK_CONFLICTS } from '../data/perkConflicts';

const STORAGE_KEY = 'efg-calc-perks-selection:v1';
const ACHIEVEMENTS_VISIBLE_KEY = 'efg-calc-perks-show-achievements';
const PLANNED_ACHIEVEMENTS_KEY = 'efg-calc-perks-planned-achievements';
const AUTO_ADDED_PERKS_KEY = 'efg-calc-perks-achievement-autoadded:v1';
const VALID_ACHIEVEMENT_IDS = new Set(ACHIEVEMENTS.map((achievement) => achievement.id));
const ACHIEVEMENT_BY_ID = new Map(ACHIEVEMENTS.map((achievement) => [achievement.id, achievement]));
const VALID_PERK_IDS = new Set(NEGATIVE_PERKS.concat(POSITIVE_PERKS).map((perk) => perk.id));
const PERK_BY_ID = new Map(NEGATIVE_PERKS.concat(POSITIVE_PERKS).map((perk) => [perk.id, perk]));
const POSITIVE_SORTED_CHEAPEST = [...POSITIVE_PERKS].sort(sortByCost);
const NEGATIVE_SORTED_CHEAPEST = [...NEGATIVE_PERKS].sort(sortByCost);

function formatSigned(value: number): string {
  if (value > 0) return `+${value}`;
  if (value < 0) return `−${Math.abs(value)}`;
  return '0';
}

function sanitizeSelected(ids: string[]): Set<string> {
  const result = new Set<string>();
  for (const id of ids) {
    if (!VALID_PERK_IDS.has(id)) continue;
    const conflicts = PERK_CONFLICTS[id] ?? [];
    if (conflicts.some((conflictId) => result.has(conflictId))) continue;
    result.add(id);
  }
  return result;
}

function readSelected(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return sanitizeSelected(
      parsed.filter((id): id is string => typeof id === 'string'),
    );
  } catch {
    return new Set();
  }
}

function hasConflictWithSelected(id: string, selected: Set<string>): boolean {
  return (PERK_CONFLICTS[id] ?? []).some((conflictId) => selected.has(conflictId));
}

function writeSelected(selected: Set<string>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...selected]));
  } catch {
    // ignore quota / private mode
  }
}

function getAchievementBlockedIds(
  achievement: Achievement,
  selected: Set<string>,
): string[] {
  const blocked = new Set<string>();
  for (const id of achievement.conflictingPerkIds ?? []) {
    if (selected.has(id)) blocked.add(id);
  }
  for (const requiredId of achievement.requiredPerkIds ?? []) {
    for (const conflictId of PERK_CONFLICTS[requiredId] ?? []) {
      if (selected.has(conflictId)) blocked.add(conflictId);
    }
  }
  if (achievement.zeroPositive) {
    for (const id of selected) {
      if (id.startsWith('p')) blocked.add(id);
    }
  }
  return [...blocked];
}

function getAchievementMissingPerks(
  achievement: Achievement,
  selected: Set<string>,
): string[] {
  const missing = new Set<string>();
  const next = new Set(selected);
  const tryAdd = (id: string): boolean => {
    if (next.has(id)) return true;
    if (!VALID_PERK_IDS.has(id)) return false;
    if (hasConflictWithSelected(id, next)) return false;
    next.add(id);
    missing.add(id);
    return true;
  };
  for (const id of achievement.requiredPerkIds ?? []) {
    tryAdd(id);
  }
  if (achievement.anyOf) {
    const have = achievement.anyOf.perkIds.filter((id) => selected.has(id)).length;
    let need = Math.max(0, achievement.anyOf.count - have);
    for (const id of achievement.anyOf.perkIds) {
      if (need <= 0) break;
      if (selected.has(id)) continue;
      if (tryAdd(id)) need -= 1;
    }
  }
  if (achievement.minPositive) {
    const have = [...selected].filter((id) => id.startsWith('p')).length;
    let need = Math.max(0, achievement.minPositive - have);
    for (const perk of POSITIVE_SORTED_CHEAPEST) {
      if (need <= 0) break;
      if (tryAdd(perk.id)) need -= 1;
    }
  }
  if (achievement.minNegative) {
    const have = [...selected].filter((id) => id.startsWith('n')).length;
    let need = Math.max(0, achievement.minNegative - have);
    for (const perk of NEGATIVE_SORTED_CHEAPEST) {
      if (need <= 0) break;
      if (tryAdd(perk.id)) need -= 1;
    }
  }
  return [...missing];
}

function isAchievementComplete(
  achievement: Achievement,
  selected: Set<string>,
): boolean {
  if (getAchievementBlockedIds(achievement, selected).length > 0) return false;
  if ((achievement.requiredPerkIds ?? []).some((id) => !selected.has(id))) return false;
  if (achievement.anyOf) {
    const have = achievement.anyOf.perkIds.filter((id) => selected.has(id)).length;
    if (have < achievement.anyOf.count) return false;
  }
  const positiveCount = [...selected].filter((id) => id.startsWith('p')).length;
  const negativeCount = [...selected].filter((id) => id.startsWith('n')).length;
  if (achievement.minPositive && positiveCount < achievement.minPositive) return false;
  if (achievement.minNegative && negativeCount < achievement.minNegative) return false;
  if (achievement.zeroPositive && positiveCount > 0) return false;
  return true;
}

function readPlannedAchievements(): Set<string> {
  try {
    const raw = localStorage.getItem(PLANNED_ACHIEVEMENTS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(
      parsed.filter(
        (id): id is string => typeof id === 'string' && VALID_ACHIEVEMENT_IDS.has(id),
      ),
    );
  } catch {
    return new Set();
  }
}

function writePlannedAchievements(ids: Set<string>): void {
  try {
    localStorage.setItem(PLANNED_ACHIEVEMENTS_KEY, JSON.stringify([...ids]));
  } catch {
    // ignore quota / private mode
  }
}

function isPerkNeededByAchievement(
  achievement: Achievement,
  perkId: string,
  selected: Set<string>,
): boolean {
  if ((achievement.requiredPerkIds ?? []).includes(perkId)) return true;
  if (achievement.anyOf?.perkIds.includes(perkId)) {
    const count = achievement.anyOf.perkIds.filter((id) => selected.has(id)).length;
    if (count <= achievement.anyOf.count) return true;
  }
  if (achievement.minPositive && perkId.startsWith('p')) {
    const count = [...selected].filter((id) => id.startsWith('p')).length;
    if (count <= achievement.minPositive) return true;
  }
  if (achievement.minNegative && perkId.startsWith('n')) {
    const count = [...selected].filter((id) => id.startsWith('n')).length;
    if (count <= achievement.minNegative) return true;
  }
  return false;
}

function readAutoAddedPerks(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(AUTO_ADDED_PERKS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: Record<string, string[]> = {};
    for (const [achievementId, ids] of Object.entries(parsed as Record<string, unknown>)) {
      if (!VALID_ACHIEVEMENT_IDS.has(achievementId) || !Array.isArray(ids)) continue;
      result[achievementId] = ids.filter(
        (id): id is string => typeof id === 'string' && VALID_PERK_IDS.has(id),
      );
    }
    return result;
  } catch {
    return {};
  }
}

function writeAutoAddedPerks(map: Record<string, string[]>): void {
  try {
    localStorage.setItem(AUTO_ADDED_PERKS_KEY, JSON.stringify(map));
  } catch {
    // ignore quota / private mode
  }
}

function readAchievementsVisible(): boolean {
  try {
    return localStorage.getItem(ACHIEVEMENTS_VISIBLE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeAchievementsVisible(visible: boolean): void {
  try {
    localStorage.setItem(ACHIEVEMENTS_VISIBLE_KEY, visible ? '1' : '0');
  } catch {
    // ignore quota / private mode
  }
}

function sortByCost(a: Perk, b: Perk): number {
  return Math.abs(a.points) - Math.abs(b.points) || a.name.localeCompare(b.name);
}

const NEGATIVE_SORTED = [...NEGATIVE_PERKS].sort(sortByCost);
const POSITIVE_SORTED = [...POSITIVE_PERKS].sort(sortByCost);

interface PerkCardProps {
  perk: Perk;
  lang: Lang;
  selected: boolean;
  conflictBlocked: boolean;
  conflictTitle?: string;
  onToggle: () => void;
}

function PerkCard({
  perk,
  lang,
  selected,
  conflictBlocked,
  conflictTitle,
  onToggle,
}: PerkCardProps) {
  const text = getPerkText(perk, lang);
  return (
    <button
      type="button"
      className={`calc-perk-card calc-perk-card--${perk.kind}${selected ? ' is-selected' : ''}${conflictBlocked ? ' is-conflict-blocked' : ''}`}
      aria-pressed={selected}
      disabled={conflictBlocked}
      title={conflictBlocked ? conflictTitle : undefined}
      onClick={onToggle}
    >
      <img
        className="calc-perk-icon"
        src={perk.icon}
        alt=""
        loading="lazy"
        draggable={false}
      />
      <span className="calc-perk-body">
        <span className="calc-perk-head">
          <strong className="calc-perk-name">{text.name}</strong>
          <span className="calc-perk-points">{formatSigned(perk.points)} pts</span>
        </span>
        <span className="calc-perk-effects">
          {text.effects.map((effect, index) => (
            <span key={index} className="calc-perk-effect">{effect}</span>
          ))}
        </span>
      </span>
    </button>
  );
}

interface SelectedPerkChipProps {
  perk: Perk;
  lang: Lang;
  showDescription: boolean;
}

function SelectedPerkChip({ perk, lang, showDescription }: SelectedPerkChipProps) {
  const text = getPerkText(perk, lang);
  const [tooltip, setTooltip] = useState<{
    left: number;
    top: number;
    below: boolean;
  } | null>(null);

  const showTooltip = (element: HTMLElement) => {
    const rect = element.getBoundingClientRect();
    const maxWidth = Math.min(320, window.innerWidth - 24);
    const half = maxWidth / 2;
    const left = Math.min(
      Math.max(rect.left + rect.width / 2, half + 12),
      window.innerWidth - half - 12,
    );
    const below = rect.top < 170;
    setTooltip({
      left,
      top: below ? rect.bottom + 8 : rect.top - 8,
      below,
    });
  };

  return (
    <span
      role="listitem"
      tabIndex={0}
      className={`calc-perks-selected-item calc-perks-selected-item--${perk.kind}${showDescription ? ' has-description' : ''}`}
      onMouseEnter={(event) => showTooltip(event.currentTarget)}
      onMouseLeave={() => setTooltip(null)}
      onFocus={(event) => showTooltip(event.currentTarget)}
      onBlur={() => setTooltip(null)}
    >
      <img
        className="calc-perks-selected-icon"
        src={perk.icon}
        alt=""
        loading="lazy"
        draggable={false}
      />
      <span className="calc-perks-selected-body">
        <span className="calc-perks-selected-head">
          <span className="calc-perks-selected-name">{text.name}</span>
          <span className="calc-perks-selected-points">
            {formatSigned(perk.points)} pts
          </span>
        </span>
        {showDescription && text.effects.length > 0 && (
          <span className="calc-perks-selected-desc">{text.effects.join(' ')}</span>
        )}
      </span>
      {tooltip
        ? createPortal(
            <span
              role="tooltip"
              className={`calc-perks-tooltip${tooltip.below ? ' is-below' : ''}`}
              style={{ left: tooltip.left, top: tooltip.top }}
            >
              <strong className="calc-perks-tooltip-name">{text.name}</strong>
              {text.effects.map((effect, index) => (
                <span key={index} className="calc-perks-tooltip-effect">
                  {effect}
                </span>
              ))}
            </span>,
            document.body,
          )
        : null}
    </span>
  );
}

interface PerkFooterProps {
  perks: Perk[];
  lang: Lang;
  showDescriptions: boolean;
}

function PerkFooter({ perks, lang, showDescriptions }: PerkFooterProps) {
  if (perks.length === 0) return null;
  return (
    <div className="calc-perks-summary-footer" role="list">
      {perks.map((perk) => (
        <SelectedPerkChip
          key={perk.id}
          perk={perk}
          lang={lang}
          showDescription={showDescriptions}
        />
      ))}
    </div>
  );
}

export function CalcPerksView({ t, lang }: { t: Translations; lang: Lang }) {
  const [selected, setSelected] = useState<Set<string>>(readSelected);
  const [atTop, setAtTop] = useState(true);
  const [showAchievements, setShowAchievements] = useState(readAchievementsVisible);
  const [plannedAchievements, setPlannedAchievements] = useState<Set<string>>(
    readPlannedAchievements,
  );
  const [autoAddedByAchievement, setAutoAddedByAchievement] = useState<
    Record<string, string[]>
  >(readAutoAddedPerks);

  const toggleAchievements = () => {
    setShowAchievements((prev) => {
      const next = !prev;
      writeAchievementsVisible(next);
      return next;
    });
  };

  const toggleAchievement = (achievement: Achievement) => {
    const wasPlanned = plannedAchievements.has(achievement.id);
    if (!wasPlanned && getAchievementBlockedIds(achievement, selected).length > 0) return;

    if (!wasPlanned) {
      const missing = getAchievementMissingPerks(achievement, selected);
      setPlannedAchievements((prev) => {
        const next = new Set(prev);
        next.add(achievement.id);
        writePlannedAchievements(next);
        return next;
      });
      setAutoAddedByAchievement((prev) => {
        const next = { ...prev, [achievement.id]: missing };
        writeAutoAddedPerks(next);
        return next;
      });
      if (missing.length > 0) {
        setSelected((prev) => {
          const next = new Set(prev);
          for (const id of missing) next.add(id);
          writeSelected(next);
          return next;
        });
      }
      return;
    }

    // Deselect: remove perks that were auto-added for this achievement
    // unless another planned achievement still needs them.
    const remainingPlanned = new Set(plannedAchievements);
    remainingPlanned.delete(achievement.id);
    const nextAuto: Record<string, string[]> = { ...autoAddedByAchievement };
    const removedAuto = nextAuto[achievement.id] ?? [];
    delete nextAuto[achievement.id];
    const nextSelected = new Set(selected);
    for (const perkId of removedAuto) {
      if (!nextSelected.has(perkId)) continue;
      const neededBy = [...remainingPlanned].filter((achievementId) => {
        const other = ACHIEVEMENT_BY_ID.get(achievementId);
        return other ? isPerkNeededByAchievement(other, perkId, nextSelected) : false;
      });
      if (neededBy.length === 0) {
        nextSelected.delete(perkId);
      } else {
        const owner = neededBy.find(
          (achievementId) => !(nextAuto[achievementId] ?? []).includes(perkId),
        );
        if (owner) {
          nextAuto[owner] = [...(nextAuto[owner] ?? []), perkId];
        }
      }
    }
    setPlannedAchievements((prev) => {
      const next = new Set(prev);
      next.delete(achievement.id);
      writePlannedAchievements(next);
      return next;
    });
    setAutoAddedByAchievement(nextAuto);
    writeAutoAddedPerks(nextAuto);
    if (nextSelected.size !== selected.size) {
      setSelected(nextSelected);
      writeSelected(nextSelected);
    }
  };

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    setAtTop(event.currentTarget.scrollTop <= 4);
  };

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      setSelected(readSelected());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const negativeSelectedIds = useMemo(
    () => new Set([...selected].filter((id) => id.startsWith('n'))),
    [selected],
  );
  const positiveSelectedIds = useMemo(
    () => new Set([...selected].filter((id) => id.startsWith('p'))),
    [selected],
  );

  const negativePoints = useMemo(
    () => NEGATIVE_PERKS.reduce(
      (sum, perk) => (negativeSelectedIds.has(perk.id) ? sum + perk.points : sum),
      0,
    ),
    [negativeSelectedIds],
  );
  const positivePoints = useMemo(
    () => POSITIVE_PERKS.reduce(
      (sum, perk) => (positiveSelectedIds.has(perk.id) ? sum + perk.points : sum),
      0,
    ),
    [positiveSelectedIds],
  );
  const total = negativePoints + positivePoints;
  const valid = total >= 0;
  const negativeSelectedPerks = useMemo(
    () => NEGATIVE_SORTED.filter((perk) => negativeSelectedIds.has(perk.id)),
    [negativeSelectedIds],
  );
  const positiveSelectedPerks = useMemo(
    () => POSITIVE_SORTED.filter((perk) => positiveSelectedIds.has(perk.id)),
    [positiveSelectedIds],
  );
  const achievableAchievements = useMemo(
    () => ACHIEVEMENTS.filter((achievement) => isAchievementComplete(achievement, selected)),
    [selected],
  );

  const toggle = (id: string) => {
    setSelected((prev) => {
      if (prev.has(id)) {
        const next = new Set(prev);
        next.delete(id);
        writeSelected(next);
        return next;
      }
      if (hasConflictWithSelected(id, prev)) return prev;
      const next = new Set(prev);
      next.add(id);
      writeSelected(next);
      return next;
    });
  };

  const clearSelection = () => {
    const next = new Set<string>();
    writeSelected(next);
    setSelected(next);
    setAutoAddedByAchievement({});
    writeAutoAddedPerks({});
    writePlannedAchievements(next);
    setPlannedAchievements(new Set());
  };

  return (
    <div className="calc-perks-view" onScroll={handleScroll}>
      <header className="calc-perks-head">
        <div className="calc-perks-head-top">
          <div>
            <p className="calc-perks-eyebrow">UNTAR CONTROL · SEASON 2</p>
            <h1>{t.calcPerksTitle}</h1>
          </div>
          <button
            type="button"
            className={`calc-perks-achievements-toggle${showAchievements ? ' is-active' : ''}`}
            aria-pressed={showAchievements}
            onClick={toggleAchievements}
          >
            {showAchievements ? t.calcPerksAchievementsHide : t.calcPerksAchievementsShow}
          </button>
        </div>
        <p className="calc-perks-hint">{t.calcPerksHint}</p>
      </header>

      <section className="calc-perks-summary" aria-label={t.calcPerksSummaryLabel}>
        <article className="calc-perks-summary-card calc-perks-summary-card--neg">
          <div className="calc-perks-summary-card-main">
            <span className="calc-perks-summary-label">{t.calcPerksNegatives}</span>
            <strong>{formatSigned(negativePoints)}</strong>
            <small>{negativeSelectedIds.size} {t.calcPerksSelected}</small>
          </div>
          <PerkFooter
            perks={negativeSelectedPerks}
            lang={lang}
            showDescriptions={atTop}
          />
        </article>
        <article className="calc-perks-summary-card calc-perks-summary-card--pos">
          <div className="calc-perks-summary-card-main">
            <span className="calc-perks-summary-label">{t.calcPerksPositives}</span>
            <strong>{formatSigned(positivePoints)}</strong>
            <small>{positiveSelectedIds.size} {t.calcPerksSelected}</small>
          </div>
          <PerkFooter
            perks={positiveSelectedPerks}
            lang={lang}
            showDescriptions={atTop}
          />
        </article>
        <div className="calc-perks-summary-tail">
          <div className="calc-perks-summary-tail-row">
            <article
              className={`calc-perks-summary-card calc-perks-summary-card--total${valid ? ' is-valid' : ' is-invalid'}`}
            >
              <div className="calc-perks-summary-card-main">
                <span className="calc-perks-summary-label">{t.calcPerksBalance}</span>
                <strong>{formatSigned(total)}</strong>
                <small className="calc-perks-status">
                  {valid ? t.calcPerksValid : t.calcPerksInvalid}
                </small>
              </div>
            </article>
            <button
              type="button"
              className="btn btn-reset btn-icon calc-perks-clear"
              onClick={clearSelection}
              disabled={selected.size === 0 && plannedAchievements.size === 0}
              aria-label={t.calcPerksClear}
              title={t.calcPerksClear}
            >
              <svg
                className="calc-perks-clear-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M4 7h16" />
                <path d="M9 7V5h6v2" />
                <path d="M6.5 7l.8 12h9.4l.8-12" />
                <path d="M10 11v5M14 11v5" />
              </svg>
            </button>
          </div>

          {showAchievements && (
            <section
              className="calc-perks-achievable"
              aria-label={t.calcPerksAchievementsAvailable}
            >
              <div className="calc-perks-achievable-head">
                <span className="calc-perks-achievable-label">
                  {t.calcPerksAchievementsAvailable}
                </span>
                <span className="calc-perks-achievable-count">
                  {achievableAchievements.length}
                </span>
              </div>
              <div className="calc-perks-achievable-list">
                {achievableAchievements.length === 0 ? (
                  <span className="calc-perks-achievable-empty">
                    {t.calcPerksAchievementsNoneAvailable}
                  </span>
                ) : (
                  achievableAchievements.map((achievement) => (
                    <span
                      key={achievement.id}
                      className={`calc-perks-achievable-item${plannedAchievements.has(achievement.id) ? ' is-planned' : ''}`}
                      title={achievement.description}
                    >
                      <img
                        className="calc-perks-achievable-icon"
                        src={achievement.icon}
                        alt=""
                        loading="lazy"
                        draggable={false}
                      />
                      <span>{achievement.name}</span>
                    </span>
                  ))
                )}
              </div>
            </section>
          )}
        </div>
      </section>

      <div className={`calc-perks-columns${showAchievements ? ' calc-perks-columns--with-achievements' : ''}`}>
        <section className="calc-perks-column calc-perks-column--negative" aria-labelledby="calc-perks-neg-title">
          <div className="calc-perks-col-head">
            <h2 id="calc-perks-neg-title">{t.calcPerksNegatives}</h2>
            <span className="calc-perks-count">
              {negativeSelectedIds.size} / {NEGATIVE_PERKS.length}
            </span>
          </div>
          <p className="calc-perks-col-hint">{t.calcPerksNegHint}</p>
          <div className="calc-perks-cards">
            {NEGATIVE_SORTED.map((perk) => {
              const conflictIds = (PERK_CONFLICTS[perk.id] ?? []).filter((id) =>
                negativeSelectedIds.has(id) || positiveSelectedIds.has(id),
              );
              const conflictBlocked = !negativeSelectedIds.has(perk.id) && conflictIds.length > 0;
              const conflictTitle = conflictBlocked
                ? t.calcPerksConflictBlocked(
                    conflictIds
                      .map((id) => {
                        const other = PERK_BY_ID.get(id);
                        return other ? getPerkText(other, lang).name : id;
                      })
                      .join(', '),
                  )
                : undefined;
              return (
                <PerkCard
                  key={perk.id}
                  perk={perk}
                  lang={lang}
                  selected={negativeSelectedIds.has(perk.id)}
                  conflictBlocked={conflictBlocked}
                  conflictTitle={conflictTitle}
                  onToggle={() => toggle(perk.id)}
                />
              );
            })}
          </div>
        </section>

        <section className="calc-perks-column calc-perks-column--positive" aria-labelledby="calc-perks-pos-title">
          <div className="calc-perks-col-head">
            <h2 id="calc-perks-pos-title">{t.calcPerksPositives}</h2>
            <span className="calc-perks-count">
              {positiveSelectedIds.size} / {POSITIVE_PERKS.length}
            </span>
          </div>
          <p className="calc-perks-col-hint">{t.calcPerksPosHint}</p>
          <div className="calc-perks-cards">
            {POSITIVE_SORTED.map((perk) => {
              const conflictIds = (PERK_CONFLICTS[perk.id] ?? []).filter((id) =>
                negativeSelectedIds.has(id) || positiveSelectedIds.has(id),
              );
              const conflictBlocked = !positiveSelectedIds.has(perk.id) && conflictIds.length > 0;
              const conflictTitle = conflictBlocked
                ? t.calcPerksConflictBlocked(
                    conflictIds
                      .map((id) => {
                        const other = PERK_BY_ID.get(id);
                        return other ? getPerkText(other, lang).name : id;
                      })
                      .join(', '),
                  )
                : undefined;
              return (
                <PerkCard
                  key={perk.id}
                  perk={perk}
                  lang={lang}
                  selected={positiveSelectedIds.has(perk.id)}
                  conflictBlocked={conflictBlocked}
                  conflictTitle={conflictTitle}
                  onToggle={() => toggle(perk.id)}
                />
              );
            })}
          </div>
        </section>

        {showAchievements && (
          <section
            className="calc-perks-column calc-perks-column--achievements"
            aria-labelledby="calc-perks-ach-title"
          >
            <div className="calc-perks-col-head">
              <h2 id="calc-perks-ach-title">{t.calcPerksAchievements}</h2>
              <span className="calc-perks-count">
                {plannedAchievements.size}
                {' / '}
                {ACHIEVEMENTS.length}
              </span>
            </div>
            <p className="calc-perks-col-hint">{t.calcPerksAchievementsHint}</p>
            <div className="calc-perks-achievements-list">
              {ACHIEVEMENTS.map((achievement) => {
                const blockedIds = getAchievementBlockedIds(achievement, selected);
                const blocked = blockedIds.length > 0;
                const planned = plannedAchievements.has(achievement.id);
                const blockedNames = blockedIds
                  .map((id) => {
                    const perk = PERK_BY_ID.get(id);
                    return perk ? getPerkText(perk, lang).name : id;
                  })
                  .join(', ');
                return (
                  <button
                    key={achievement.id}
                    type="button"
                    className={`calc-perk-achievement${blocked ? ' is-blocked' : ''}${planned ? ' is-planned' : ''}`}
                    aria-pressed={planned}
                    disabled={blocked && !planned}
                    onClick={() => toggleAchievement(achievement)}
                    title={blocked ? t.calcPerksAchievementBlocked(blockedNames) : undefined}
                  >
                    <img
                      className="calc-perk-achievement-icon"
                      src={achievement.icon}
                      alt=""
                      loading="lazy"
                      draggable={false}
                    />
                    <span className="calc-perk-achievement-body">
                      <span className="calc-perk-achievement-head">
                        <strong className="calc-perk-achievement-name">{achievement.name}</strong>
                        {planned && (
                          <span className="calc-perk-achievement-badge">
                            {t.calcPerksAchievementSelected}
                          </span>
                        )}
                      </span>
                      <span className="calc-perk-achievement-desc">{achievement.description}</span>
                      {blocked && (
                        <span className="calc-perk-achievement-blocked">
                          {t.calcPerksAchievementBlocked(blockedNames)}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
