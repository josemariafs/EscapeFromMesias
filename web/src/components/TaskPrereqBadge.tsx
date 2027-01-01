import { useRef, useState } from 'react';
import type { Task, TaskProgressState } from '../types';
import type { Translations } from '../i18n/translations';
import { TaskPreviewCard } from './TaskPreviewCard';

interface TaskPrereqBadgeProps {
  dependentTasks: Task[];
  taskStates: Record<string, TaskProgressState>;
  t: Translations;
  locale?: string;
}

/** Badge gris que indica que la misión es requisito de otra(s); al pasar el ratón muestra su tarjeta. */
export function TaskPrereqBadge({ dependentTasks, taskStates, t, locale }: TaskPrereqBadgeProps) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  if (dependentTasks.length === 0) return null;

  const show = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = Math.min(320, window.innerWidth - 16);
    const gap = 10;
    let left = rect.right + gap;
    if (left + width > window.innerWidth - 8) left = rect.left - gap - width;
    left = Math.max(8, Math.min(left, window.innerWidth - width - 8));

    const maxHeight = Math.min(440, window.innerHeight - 16);
    let top = rect.top - 8;
    if (top + maxHeight > window.innerHeight - 8) top = window.innerHeight - 8 - maxHeight;
    top = Math.max(8, top);

    setPos({ left, top });
  };

  return (
    <>
      <span
        ref={triggerRef}
        className="task-prereq-badge"
        onMouseEnter={show}
        onMouseLeave={() => setPos(null)}
      >
        {t.prerequisiteFor(dependentTasks.length)}
      </span>
      {pos && (
        <div
          className="prereq-preview-popover"
          role="tooltip"
          style={{ left: pos.left, top: pos.top }}
        >
          {dependentTasks.map((dep) => (
            <div key={dep.id} className="task-preview-tooltip is-stacked">
              <TaskPreviewCard
                task={dep}
                state={taskStates[dep.id] ?? 'locked'}
                t={t}
                locale={locale}
              />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
