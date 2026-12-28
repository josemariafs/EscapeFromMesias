import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { GOAL_DEFINITIONS, GOAL_BY_ID } from '../data/goals';
import type { Lang, Translations } from '../i18n/translations';
import type { GameMode, Task, TaskProgressState } from '../types';
import { getGoalStaticTask, layoutGoalGraph, resolveGoalTaskIds } from '../utils/goals';
import { pointsToPath } from '../utils/storylineGraph';
import { getTraderImagePath } from '../utils/traderImages';

interface GoalsViewProps {
  t: Translations;
  lang: Lang;
  tasks: Task[];
  taskStates: Record<string, TaskProgressState>;
  gameMode: GameMode;
  goalIds: string[];
  color: string;
  onToggleGoal: (goalId: string) => void;
  onChangeColor: (color: string) => void;
  onClearGoals: () => void;
  onChangeGameMode: (mode: GameMode) => void;
  onOpenMissions?: (mode: GameMode) => void;
}

const GOAL_GRAPH_MIN_ZOOM = 0.5;
const GOAL_GRAPH_MAX_ZOOM = 2.4;
const GOAL_GRAPH_ZOOM_STEP = 1.18;
const GOAL_GRAPH_PADDING = 9;

function GoalGraph({
  goalId,
  tasks,
  taskStates,
  lang,
  t,
}: {
  goalId: string;
  tasks: Task[];
  taskStates: Record<string, TaskProgressState>;
  lang: Lang;
  t: Translations;
}) {
  const tasksById = useMemo(() => new Map(tasks.map((task) => [task.id, task])), [tasks]);
  const layout = useMemo(() => layoutGoalGraph(goalId, tasks), [goalId, tasks]);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const zoomRef = useRef(1);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
  } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isDragging, setIsDragging] = useState(false);

  const applyZoom = useCallback((nextZoom: number, clientX?: number, clientY?: number) => {
    const container = scrollRef.current;
    const previousZoom = zoomRef.current;
    const clampedZoom = Math.min(
      GOAL_GRAPH_MAX_ZOOM,
      Math.max(GOAL_GRAPH_MIN_ZOOM, nextZoom),
    );
    if (!container || Math.abs(clampedZoom - previousZoom) < 0.001) return;

    const rect = container.getBoundingClientRect();
    const cursorX = clientX ?? rect.left + rect.width / 2;
    const cursorY = clientY ?? rect.top + rect.height / 2;
    const dx = cursorX - rect.left;
    const dy = cursorY - rect.top;
    const ratio = clampedZoom / previousZoom;
    const contentX = container.scrollLeft + dx - GOAL_GRAPH_PADDING;
    const contentY = container.scrollTop + dy - GOAL_GRAPH_PADDING;

    zoomRef.current = clampedZoom;
    setZoom(clampedZoom);
    requestAnimationFrame(() => {
      container.scrollLeft = Math.max(
        0,
        (contentX + GOAL_GRAPH_PADDING) * ratio - dx,
      );
      container.scrollTop = Math.max(
        0,
        (contentY + GOAL_GRAPH_PADDING) * ratio - dy,
      );
    });
  }, []);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    const handleWheel = (event: WheelEvent) => {
      const container = scrollRef.current;
      if (!container) return;
      if (event.target instanceof Element && event.target.closest('.goal-graph-controls')) {
        return;
      }

      if (event.ctrlKey || event.metaKey) {
        if (event.deltaY === 0) return;
        event.preventDefault();
        const factor = Math.exp(-event.deltaY * 0.0015);
        applyZoom(zoomRef.current * factor, event.clientX, event.clientY);
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      const unit =
        event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? container.clientHeight : 1;
      const deltaX = event.deltaX * unit;
      const deltaY = event.deltaY * unit;
      if (event.shiftKey && deltaX === 0) {
        container.scrollLeft += deltaY;
      } else {
        container.scrollLeft += deltaX;
        container.scrollTop += deltaY;
      }
    };
    shell.addEventListener('wheel', handleWheel, { passive: false, capture: true });
    return () => shell.removeEventListener('wheel', handleWheel, { capture: true });
  }, [applyZoom, layout]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const container = scrollRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    if (
      event.clientX - rect.left >= container.clientWidth ||
      event.clientY - rect.top >= container.clientHeight
    ) {
      return;
    }
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      scrollLeft: container.scrollLeft,
      scrollTop: container.scrollTop,
    };
    container.setPointerCapture(event.pointerId);
    setIsDragging(true);
    event.preventDefault();
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const container = scrollRef.current;
    if (!drag || !container || drag.pointerId !== event.pointerId) return;
    container.scrollLeft = drag.scrollLeft - (event.clientX - drag.startX);
    container.scrollTop = drag.scrollTop - (event.clientY - drag.startY);
  };

  const handlePointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const container = scrollRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (container?.hasPointerCapture(event.pointerId)) {
      container.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
    setIsDragging(false);
  };

  if (!layout) return null;

  return (
    <div className="goal-graph-shell" ref={shellRef}>
      <div className="goal-graph-controls" role="group" aria-label={t.goalsZoomControls}>
        <button
          type="button"
          className="goal-graph-zoom-btn"
          onClick={() => applyZoom(zoom / GOAL_GRAPH_ZOOM_STEP)}
          aria-label={t.goalsZoomOut}
          title={t.goalsZoomOut}
        >
          −
        </button>
        <span className="goal-graph-zoom-value">{Math.round(zoom * 100)}%</span>
        <button
          type="button"
          className="goal-graph-zoom-btn"
          onClick={() => applyZoom(zoom * GOAL_GRAPH_ZOOM_STEP)}
          aria-label={t.goalsZoomIn}
          title={t.goalsZoomIn}
        >
          +
        </button>
        <button
          type="button"
          className="goal-graph-zoom-btn goal-graph-zoom-reset"
          onClick={() => applyZoom(1)}
          aria-label={t.goalsZoomReset}
          title={t.goalsZoomReset}
        >
          ⟲
        </button>
      </div>
      <div
        className={`goal-graph-scroll${isDragging ? ' is-dragging' : ''}`}
        ref={scrollRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
      >
        <div
          className="goal-graph-zoom-layer"
          style={{ width: layout.width * zoom, height: layout.height * zoom }}
        >
          <svg
            className="goal-graph-canvas"
            width={layout.width}
            height={layout.height}
            style={{
              width: layout.width,
              height: layout.height,
              transform: `scale(${zoom})`,
            }}
            role="img"
            aria-label={t.goalsTreesTitle}
          >
        <g className="goal-graph-edges">
          {layout.edges.map((edge) => {
            const path = pointsToPath(edge.points);
            if (!path) return null;
            return (
              <path
                key={`${edge.from}-${edge.to}`}
                d={path}
                fill="none"
                stroke="var(--goal-color)"
                strokeWidth={2}
                opacity={0.7}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            );
          })}
        </g>
        <g className="goal-graph-nodes">
          {layout.nodes.map((layoutNode) => {
            const task = tasksById.get(layoutNode.id);
            const fallbackTask = task ? null : getGoalStaticTask(goalId, layoutNode.id);
            if (!task && !fallbackTask) return null;
            const taskName = task?.name ?? fallbackTask?.name[lang] ?? layoutNode.id;
            const trader = task?.trader ?? fallbackTask?.trader;
            const traderName = task?.trader.name ?? fallbackTask?.trader.name[lang] ?? '';
            const state = task ? taskStates[task.id] ?? 'locked' : 'locked';
            const traderImage = trader ? getTraderImagePath(trader) : null;
            const nodeStyle = traderImage
              ? ({ '--trader-image': `url("${traderImage}")` } as CSSProperties)
              : undefined;
            return (
              <foreignObject
                key={layoutNode.id}
                x={layoutNode.x}
                y={layoutNode.y}
                width={layoutNode.width}
                height={layoutNode.height}
                className="goal-graph-node-fo"
              >
                <div
                  className={`goal-graph-node state-${state}${traderImage ? ' has-trader-bg' : ''}`}
                  style={nodeStyle}
                  title={traderName ? `${taskName} (${traderName})` : taskName}
                >
                  <span className="goal-graph-node-name">{taskName}</span>
                  <span className="goal-graph-node-trader">{traderName}</span>
                  <span className={`state-badge state-${state}`}>{t.state[state]}</span>
                </div>
              </foreignObject>
            );
          })}
        </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

export function GoalsView({
  t,
  lang,
  tasks,
  taskStates,
  gameMode,
  goalIds,
  color,
  onToggleGoal,
  onChangeColor,
  onClearGoals,
  onChangeGameMode,
  onOpenMissions,
}: GoalsViewProps) {
  const selectedGoals = goalIds
    .map((id) => GOAL_BY_ID.get(id))
    .filter((goal) => goal !== undefined);
  const style = { '--goal-color': color } as CSSProperties;

  return (
    <div className="goals-view" style={style}>
      <header className="goals-head">
        <div>
          <p className="calc-perks-eyebrow">ADMIN · OBJETIVOS</p>
          <h1>{t.goalsTitle}</h1>
          <p className="calc-perks-hint">{t.goalsHint}</p>
        </div>
        <div className="goals-toolbar">
          <div className="goals-mode" role="group" aria-label={t.goalsModeLabel}>
            <span className="goals-mode-label">{t.goalsModeLabel}</span>
            {(['regular', 'pve', 'seasonal'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                className={`goals-mode-btn${gameMode === mode ? ' is-active' : ''}`}
                aria-pressed={gameMode === mode}
                onClick={() => onChangeGameMode(mode)}
              >
                {t.gameModeLabel[mode]}
              </button>
            ))}
          </div>
          <label className="goals-color-field">
            <span>{t.goalsColor}</span>
            <input
              type="color"
              value={color}
              onChange={(event) => onChangeColor(event.target.value)}
              aria-label={t.goalsColor}
            />
          </label>
          <button
            type="button"
            className="btn btn-reset goals-clear"
            onClick={onClearGoals}
            disabled={selectedGoals.length === 0}
          >
            {t.goalsClear}
          </button>
          {onOpenMissions && (
            <button
              type="button"
              className="btn btn-ghost goals-open-missions"
              onClick={() => onOpenMissions(gameMode)}
            >
              {t.goalsOpenMissions(t.gameModeLabel[gameMode])}
            </button>
          )}
        </div>
      </header>

      <section className="goals-catalog" aria-label={t.goalsTitle}>
        {GOAL_DEFINITIONS.map((goal) => {
          const selected = goalIds.includes(goal.id);
          const taskCount = resolveGoalTaskIds(goal.id, tasks).size;
          return (
            <button
              key={goal.id}
              type="button"
              className={`goal-card${selected ? ' is-selected' : ''}`}
              aria-pressed={selected}
              onClick={() => onToggleGoal(goal.id)}
            >
              <span className="goal-card-head">
                <strong>{goal.title[lang]}</strong>
                <span className="goal-card-count">{t.goalsTasksCount(taskCount)}</span>
              </span>
              <span className="goal-card-desc">{goal.description[lang]}</span>
            </button>
          );
        })}
      </section>

      <section className="goals-trees" aria-label={t.goalsTreesTitle}>
        {selectedGoals.length === 0 ? (
          <p className="goals-empty">{t.goalsNoSelection}</p>
        ) : (
          selectedGoals.map((goal) => {
            const ids = resolveGoalTaskIds(goal.id, tasks);
            const completedCount = [...ids].filter(
              (id) => taskStates[id] === 'completed',
            ).length;
            const hasGraph = layoutGoalGraph(goal.id, tasks) !== null;
            return (
              <article key={goal.id} className="goal-tree-card">
                <header className="goal-tree-card-head">
                  <div>
                    <h2>{goal.title[lang]}</h2>
                    <p>{goal.description[lang]}</p>
                  </div>
                  <span className="goal-tree-progress">
                    {t.goalsProgress(completedCount, ids.size)}
                  </span>
                </header>
                <p className="goal-tree-hint">
                  {t.goalsTreeHint} · {t.gameModeLabel[gameMode]} · {t.goalsZoomHint}
                </p>
                {!hasGraph ? (
                  <p className="goals-empty">{t.goalsNoTasks}</p>
                ) : (
                  <GoalGraph
                    goalId={goal.id}
                    tasks={tasks}
                    taskStates={taskStates}
                    lang={lang}
                    t={t}
                  />
                )}
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}
