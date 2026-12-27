import { useEffect, useId, useRef, useState } from 'react';
import type { Translations } from '../i18n/translations';

interface SeasonStartModalProps {
  open: boolean;
  onClose: (dontShowAgain: boolean) => void;
  t: Translations;
}

export function SeasonStartModal({ open, onClose, t }: SeasonStartModalProps) {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const requestClose = () => onClose(dontShowAgain);

  useEffect(() => {
    if (!open) return;
    setDontShowAgain(false);
    closeButtonRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose(dontShowAgain);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, dontShowAgain]);

  if (!open) return null;

  return (
    <div className="feedback-modal-backdrop" role="presentation" onClick={requestClose}>
      <div
        className="feedback-modal season-start-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="feedback-modal-header">
          <h2 id={titleId}>{t.seasonStartNoticeTitle}</h2>
          <button
            type="button"
            className="feedback-modal-close"
            onClick={requestClose}
            aria-label={t.feedbackClose}
          >
            ×
          </button>
        </header>
        <div className="feedback-modal-body">
          <p className="season-start-modal-text">{t.seasonStartNoticeBody}</p>
          <div className="season-start-modal-paths">
            <div className="season-start-modal-path">
              <span className="season-start-modal-path-label">{t.seasonStartNoticeSteamLabel}</span>
              <code>{t.seasonStartNoticeSteamPath}</code>
              <small>{t.seasonStartNoticeSteamOldPath}</small>
            </div>
            <div className="season-start-modal-path">
              <span className="season-start-modal-path-label">
                {t.seasonStartNoticeBattlestateLabel}
              </span>
              <code>{t.seasonStartNoticeBattlestatePath}</code>
            </div>
          </div>
          <div className="feedback-modal-actions season-start-modal-actions">
            <label className="season-start-modal-remember">
              <input
                type="checkbox"
                checked={dontShowAgain}
                onChange={(event) => setDontShowAgain(event.target.checked)}
              />
              <span>{t.seasonStartNoticeDontShowAgain}</span>
            </label>
            <button
              ref={closeButtonRef}
              type="button"
              className="btn btn-start"
              onClick={requestClose}
            >
              {t.seasonStartNoticeClose}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
