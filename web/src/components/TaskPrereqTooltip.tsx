import { useRef, useState } from 'react';
import type { Task, TaskProgressState } from '../types';
import type { Translations } from '../i18n/translations';
import { TaskPreviewCard } from './TaskPreviewCard';

interface TaskPrereqTooltipProps {
  prereqName: string;
  statusLabel: string;
  task: Task | undefined;
  prereqState: TaskProgressState;
  t: Translations;
  locale: string;
}

export function TaskPrereqTooltip({
  prereqName,
  statusLabel,
  task,
  prereqState,
  t,
  locale,
}: TaskPrereqTooltipProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const show = () => {
    const el = triggerRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      setPos({ x: rect.left - 8, y: rect.top + rect.height / 2 });
    }
    setOpen(true);
  };

  return (
    <span
      className="prereq-link-wrap"
      onMouseEnter={show}
      onMouseLeave={() => setOpen(false)}
    >
      <button ref={triggerRef} type="button" className="prereq-link-trigger">
        {prereqName}
        <span className="req-status"> ({statusLabel})</span>
      </button>

      {open && task && (
        <div
          className="task-preview-tooltip"
          role="tooltip"
          style={{ left: pos.x, top: pos.y }}
        >
          <TaskPreviewCard task={task} state={prereqState} t={t} locale={locale} />
        </div>
      )}
    </span>
  );
}
