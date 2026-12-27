import { useEffect, useMemo, useState, type UIEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  NEGATIVE_PERKS,
  POSITIVE_PERKS,
  getPerkText,
  type Perk,
} from '../data/perks';
import type { Lang, Translations } from '../i18n/translations';

const STORAGE_KEY = 'efg-calc-perks-selection:v1';
const VALID_PERK_IDS = new Set(NEGATIVE_PERKS.concat(POSITIVE_PERKS).map((perk) => perk.id));

function formatSigned(value: number): string {
  if (value > 0) return `+${value}`;
  if (value < 0) return `−${Math.abs(value)}`;
  return '0';
}

function readSelected(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(
      parsed.filter(
        (id): id is string => typeof id === 'string' && VALID_PERK_IDS.has(id),
      ),
    );
  } catch {
    return new Set();
  }
}

function writeSelected(selected: Set<string>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...selected]));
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
  onToggle: () => void;
}

function PerkCard({ perk, lang, selected, onToggle }: PerkCardProps) {
  const text = getPerkText(perk, lang);
  return (
    <button
      type="button"
      className={`calc-perk-card calc-perk-card--${perk.kind}${selected ? ' is-selected' : ''}`}
      aria-pressed={selected}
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

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      writeSelected(next);
      return next;
    });
  };

  const clearSelection = () => {
    const next = new Set<string>();
    writeSelected(next);
    setSelected(next);
  };

  return (
    <div className="calc-perks-view" onScroll={handleScroll}>
      <header className="calc-perks-head">
        <p className="calc-perks-eyebrow">UNTAR CONTROL · SEASON 2</p>
        <h1>{t.calcPerksTitle}</h1>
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
            disabled={selected.size === 0}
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
      </section>

      <div className="calc-perks-columns">
        <section className="calc-perks-column calc-perks-column--negative" aria-labelledby="calc-perks-neg-title">
          <div className="calc-perks-col-head">
            <h2 id="calc-perks-neg-title">{t.calcPerksNegatives}</h2>
            <span className="calc-perks-count">
              {negativeSelectedIds.size} / {NEGATIVE_PERKS.length}
            </span>
          </div>
          <p className="calc-perks-col-hint">{t.calcPerksNegHint}</p>
          <div className="calc-perks-cards">
            {NEGATIVE_SORTED.map((perk) => (
              <PerkCard
                key={perk.id}
                perk={perk}
                lang={lang}
                selected={negativeSelectedIds.has(perk.id)}
                onToggle={() => toggle(perk.id)}
              />
            ))}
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
            {POSITIVE_SORTED.map((perk) => (
              <PerkCard
                key={perk.id}
                perk={perk}
                lang={lang}
                selected={positiveSelectedIds.has(perk.id)}
                onToggle={() => toggle(perk.id)}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
