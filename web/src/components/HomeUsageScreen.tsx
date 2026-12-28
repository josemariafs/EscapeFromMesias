import { useState } from 'react';
import type { WeeklyAudience } from '../api/siteAuth';
import type { Translations } from '../i18n/translations';
import { DailyCodeModal } from './DailyCodeModal';
import { VersionNewsCrt } from './VersionNewsCrt';

export type HomeUsageChoice = 'pvp' | 'seasonal' | 'routes' | 'perks' | 'goals';

interface HomeUsageScreenProps {
  t: Translations;
  onChoose: (choice: HomeUsageChoice) => void;
  canRevealDailyCode?: boolean;
  canAccessAdmin?: boolean;
  logoSrc?: string;
}

function IconRoutes() {
  return (
    <svg className="home-usage-card-icon" viewBox="0 0 64 64" aria-hidden>
      <defs>
        <radialGradient id="home-icon-routes-metal" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#c8d4d8" />
          <stop offset="45%" stopColor="#7a8a90" />
          <stop offset="100%" stopColor="#3a454a" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#home-icon-routes-metal)" stroke="#1a2226" strokeWidth="2" />
      <circle cx="32" cy="32" r="24" fill="#1c282c" stroke="#6a7a80" strokeWidth="1.5" />
      <path
        d="M22 40c4-10 8-14 14-14s8 6 12 4"
        fill="none"
        stroke="#9fd9cf"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="22" cy="40" r="3.5" fill="#9fd9cf" />
      <circle cx="36" cy="26" r="3.5" fill="#9fd9cf" />
      <path d="M48 24l-4 10 10-4-8-2z" fill="#c5e8e0" />
    </svg>
  );
}

function IconPvp() {
  return (
    <svg className="home-usage-card-icon" viewBox="0 0 64 64" aria-hidden>
      <defs>
        <radialGradient id="home-icon-pvp-metal" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#d0d6d8" />
          <stop offset="45%" stopColor="#808890" />
          <stop offset="100%" stopColor="#3c4248" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#home-icon-pvp-metal)" stroke="#1a2226" strokeWidth="2" />
      <circle cx="32" cy="32" r="22" fill="none" stroke="#5a656c" strokeWidth="3" strokeDasharray="4 3" />
      <circle cx="32" cy="32" r="18" fill="#1a2428" stroke="#8a949a" strokeWidth="1.2" />
      <path
        d="M32 16c-6 0-10 5-10 11 0 5 3 9 6 12l4 5 4-5c3-3 6-7 6-12 0-6-4-11-10-11z"
        fill="#9aa4aa"
      />
      <path d="M26 30h12M28 35c2 3 6 3 8 0" fill="none" stroke="#1a2428" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="28" cy="28" r="1.4" fill="#1a2428" />
      <circle cx="36" cy="28" r="1.4" fill="#1a2428" />
    </svg>
  );
}

function IconPerks() {
  return (
    <svg className="home-usage-card-icon" viewBox="0 0 64 64" aria-hidden>
      <defs>
        <radialGradient id="home-icon-perks-metal" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#d4dadd" />
          <stop offset="45%" stopColor="#808a90" />
          <stop offset="100%" stopColor="#3a4348" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#home-icon-perks-metal)" stroke="#1a2226" strokeWidth="2" />
      <circle cx="32" cy="32" r="22" fill="#182026" stroke="#7e8a92" strokeWidth="1.5" />
      <path d="M32 17v30M20 32h24" fill="none" stroke="#59656d" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
      <circle cx="21.5" cy="32" r="7.5" fill="#93b85a" stroke="#132015" strokeWidth="1.3" />
      <path d="M18 32h7M21.5 28.5v7" fill="none" stroke="#16210f" strokeWidth="2" strokeLinecap="round" />
      <circle cx="42.5" cy="32" r="7.5" fill="#cf6b4d" stroke="#24110c" strokeWidth="1.3" />
      <path d="M39 32h7" fill="none" stroke="#2a120c" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function IconGoals() {
  return (
    <svg className="home-usage-card-icon" viewBox="0 0 64 64" aria-hidden>
      <defs>
        <radialGradient id="home-icon-goals-metal" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#e6d9a8" />
          <stop offset="45%" stopColor="#a08a4a" />
          <stop offset="100%" stopColor="#4a3e20" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#home-icon-goals-metal)" stroke="#1a2226" strokeWidth="2" />
      <circle cx="32" cy="32" r="22" fill="#1c2428" stroke="#d7b74b" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="11" fill="none" stroke="#f0d56a" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="4" fill="#f0d56a" />
      <path d="M32 14v6M32 44v6M14 32h6M44 32h6" stroke="#d7b74b" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function IconAdmin() {
  return (
    <svg className="home-usage-card-icon" viewBox="0 0 64 64" aria-hidden>
      <defs>
        <radialGradient id="home-icon-admin-metal" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#e0c56a" />
          <stop offset="45%" stopColor="#9a7a28" />
          <stop offset="100%" stopColor="#4a3a14" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#home-icon-admin-metal)" stroke="#1a2226" strokeWidth="2" />
      <circle cx="32" cy="32" r="22" fill="#1c2428" stroke="#c9a227" strokeWidth="1.5" />
      <path
        d="M32 18l2.2 6.8h7.1l-5.7 4.2 2.2 6.8L32 31.6l-5.8 4.2 2.2-6.8-5.7-4.2h7.1z"
        fill="#c9a227"
      />
      <path
        d="M22 42h20"
        fill="none"
        stroke="#8a949a"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HomeUsageScreen({
  t,
  onChoose,
  canRevealDailyCode = false,
  canAccessAdmin = false,
  logoSrc = '/logo.png',
}: HomeUsageScreenProps) {
  const [dailyOpen, setDailyOpen] = useState(false);
  const [dailyAudience, setDailyAudience] = useState<WeeklyAudience | null>(null);
  const isGorditosLogo = logoSrc.includes('gorditos');

  const openDailyCode = (audience: WeeklyAudience | null = null) => {
    setDailyAudience(audience);
    setDailyOpen(true);
  };
  const closeDailyCode = () => {
    setDailyOpen(false);
    setDailyAudience(null);
  };

  return (
    <div className="home-usage">
      <div className="home-usage-hero">
        <img
          src={logoSrc}
          alt={t.appTitle}
          className={`home-usage-logo${isGorditosLogo ? ' home-usage-logo--gorditos' : ''}`}
        />
      </div>

      <div
        className={`home-usage-strip${canAccessAdmin ? ' home-usage-strip--with-admin' : ''}`}
        role="list"
      >
        <button
          type="button"
          className="home-usage-card home-usage-card--routes"
          role="listitem"
          title={t.homeRoutesHint}
          onClick={() => onChoose('routes')}
        >
          <IconRoutes />
          <span className="home-usage-card-text">
            <strong className="home-usage-card-title">{t.homeCardRoutes}</strong>
            <span className="home-usage-card-tag">{t.homeCardTagRoutes}</span>
          </span>
        </button>

        <button
          type="button"
          className="home-usage-card home-usage-card--pvp"
          role="listitem"
          title={t.gameModeHint.regular}
          onClick={() => onChoose('pvp')}
        >
          <IconPvp />
          <span className="home-usage-card-text">
            <strong className="home-usage-card-title">{t.homeCardPvp}</strong>
            <span className="home-usage-card-tag">{t.homeCardTagRegular}</span>
          </span>
        </button>

        <button
          type="button"
          className="home-usage-card home-usage-card--seasonal"
          role="listitem"
          title={t.gameModeHint.seasonal}
          onClick={() => onChoose('seasonal')}
        >
          <img
            className="home-usage-card-icon home-usage-card-icon--seasonal"
            src="/brand/untar-control-season-icon.png"
            alt=""
            draggable={false}
          />
          <span className="home-usage-card-text">
            <strong className="home-usage-card-title">{t.homeCardSeasonal}</strong>
            <span className="home-usage-card-tag">{t.homeCardTagSeasonal}</span>
          </span>
          <span className="home-usage-card-info" aria-hidden>i</span>
        </button>

        <button
          type="button"
          className="home-usage-card home-usage-card--perks"
          role="listitem"
          title={t.homePerksHint}
          onClick={() => onChoose('perks')}
        >
          <IconPerks />
          <span className="home-usage-card-text">
            <strong className="home-usage-card-title">{t.homeCardPerks}</strong>
            <span className="home-usage-card-tag">{t.homeCardTagPerks}</span>
          </span>
        </button>

        {canAccessAdmin ? (
          <>
          <button
            type="button"
            className="home-usage-card home-usage-card--goals"
            role="listitem"
            title={t.homeGoalsHint}
            onClick={() => onChoose('goals')}
          >
            <IconGoals />
            <span className="home-usage-card-text">
              <strong className="home-usage-card-title">{t.homeCardGoals}</strong>
              <span className="home-usage-card-tag">{t.homeCardTagGoals}</span>
            </span>
          </button>
          <a
            className="home-usage-card home-usage-card--admin"
            role="listitem"
            href="/admin"
            title={t.openAdminPanel}
          >
            <IconAdmin />
            <span className="home-usage-card-text">
              <strong className="home-usage-card-title">{t.homeCardAdmin}</strong>
              <span className="home-usage-card-tag">{t.homeCardTagAdmin}</span>
            </span>
          </a>
          </>
        ) : null}
      </div>

      {canAccessAdmin ? (
        <div className="home-admin-weekly-codes">
          <button
            type="button"
            className="home-daily-code-btn"
            onClick={() => openDailyCode('public')}
          >
            {t.homeAdminCodePublic}
          </button>
          <button
            type="button"
            className="home-daily-code-btn"
            onClick={() => openDailyCode('mv')}
          >
            {t.homeAdminCodeMv}
          </button>
        </div>
      ) : canRevealDailyCode ? (
        <button
          type="button"
          className="home-daily-code-btn"
          onClick={() => openDailyCode(null)}
        >
          Weekly access code
        </button>
      ) : null}

      <VersionNewsCrt t={t} />

      <DailyCodeModal
        open={dailyOpen}
        audience={dailyAudience}
        onClose={closeDailyCode}
      />
    </div>
  );
}
