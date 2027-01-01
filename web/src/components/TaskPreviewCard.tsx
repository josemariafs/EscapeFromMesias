import type { Task, TaskProgressState } from '../types';
import type { Translations } from '../i18n/translations';

interface TaskPreviewCardProps {
  task: Task;
  state: TaskProgressState;
  t: Translations;
  locale?: string;
}

/** Contenido de la tarjeta de vista previa de una misión (usada en tooltips). */
export function TaskPreviewCard({ task, state, t, locale }: TaskPreviewCardProps) {
  return (
    <>
      <header className="tooltip-header">
        <span className={`state-badge state-${state}`}>{t.state[state]}</span>
        <strong className="tooltip-title">{task.name}</strong>
        <span className="tooltip-trader">{task.trader.name}</span>
      </header>

      <div className="tooltip-stats">
        <span><strong>XP</strong> {task.experience.toLocaleString(locale)}</span>
        {task.minPlayerLevel != null && (
          <span><strong>{t.minLevel}</strong> {task.minPlayerLevel}</span>
        )}
        {task.map && <span>{task.map.name}</span>}
      </div>

      {task.objectives.length > 0 && (
        <div className="tooltip-section">
          <span className="tooltip-section-title">{t.objectives}</span>
          <ol className="tooltip-objectives">
            {task.objectives.slice(0, 6).map((obj) => (
              <li key={obj.id} className={obj.optional ? 'optional' : ''}>
                {obj.description}
                {obj.optional && <span className="optional-tag"> {t.optional}</span>}
              </li>
            ))}
            {task.objectives.length > 6 && (
              <li className="tooltip-more">+{task.objectives.length - 6}</li>
            )}
          </ol>
        </div>
      )}

      {task.finishRewards?.items && task.finishRewards.items.length > 0 && (
        <div className="tooltip-section">
          <span className="tooltip-section-title">{t.rewards}</span>
          <ul className="tooltip-rewards">
            {task.finishRewards.items.slice(0, 4).map((r, i) => (
              <li key={i}>
                {r.count}x {r.item.shortName}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
