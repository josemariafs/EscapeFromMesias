import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { GOAL_BY_ID, type GoalDefinition } from '../data/goals';
import type { Lang, Translations } from '../i18n/translations';
import type { GameMode, Task, TaskProgressState } from '../types';
import {
  getGoalStaticTask,
  layoutGoalGraph,
  resolveGoalTaskIds,
  toPrerequisiteOverlayMode,
  type PrerequisiteOverlayMode,
} from '../utils/goals';
import { TaskDetail } from './TaskDetail';
import {
  getRelevantRewardMatches,
  getRelevantRewardTasks,
  type RelevantRewardFilter,
} from '../utils/relevantRewards';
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
const REWARD_FILTERS: RelevantRewardFilter[] = ['all', 'case', 'secure'];
/** Objetivos especiales que se listan dentro de la categoría "Deep Goals". */
const DEEP_REWARD_GOAL_IDS = ['lightkeeper-access'];

function GoalGraph({
  goalId,
  tasks,
  taskStates,
  lang,
  t,
  prereqMode,
  onSelectNode,
}: {
  goalId: string;
  tasks: Task[];
  taskStates: Record<string, TaskProgressState>;
  lang: Lang;
  t: Translations;
  prereqMode: PrerequisiteOverlayMode;
  onSelectNode: (goalId: string, taskId: string) => void;
}) {
  const tasksById = useMemo(() => new Map(tasks.map((task) => [task.id, task])), [tasks]);
  const layout = useMemo(
    () => layoutGoalGraph(goalId, tasks, prereqMode),
    [goalId, tasks, prereqMode],
  );
  const shellRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const zoomRef = useRef(1);
  const suppressClickRef = useRef(false);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
    moved: boolean;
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
      moved: false,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const container = scrollRef.current;
    if (!drag || !container || drag.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    if (!drag.moved) {
      if (Math.abs(deltaX) + Math.abs(deltaY) < 5) return;
      drag.moved = true;
      container.setPointerCapture(event.pointerId);
      setIsDragging(true);
    }
    container.scrollLeft = drag.scrollLeft - deltaX;
    container.scrollTop = drag.scrollTop - deltaY;
  };

  const handlePointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const container = scrollRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (container?.hasPointerCapture(event.pointerId)) {
      container.releasePointerCapture(event.pointerId);
    }
    if (drag.moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
      setIsDragging(false);
    }
    dragRef.current = null;
  };

  const handleNodeClick = (taskId: string) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    onSelectNode(goalId, taskId);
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
                className={`goal-graph-edge${edge.kind === 'pool' ? ' goal-graph-edge--pool' : ''}`}
                d={path}
                fill="none"
                stroke="var(--goal-color)"
                strokeWidth={edge.kind === 'pool' ? 1.5 : 2}
                strokeDasharray={edge.kind === 'pool' ? '5 5' : undefined}
                opacity={edge.kind === 'pool' ? 0.45 : 0.7}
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
                <button
                  type="button"
                  className={`goal-graph-node state-${state}${traderImage ? ' has-trader-bg' : ''}`}
                  style={nodeStyle}
                  title={traderName ? `${taskName} (${traderName})` : taskName}
                  onClick={() => handleNodeClick(layoutNode.id)}
                >
                  <span className="goal-graph-node-name">{taskName}</span>
                  <span className="goal-graph-node-trader">{traderName}</span>
                  <span className={`state-badge state-${state}`}>{t.state[state]}</span>
                </button>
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

function GoalTaskModal({
  goalId,
  taskId,
  tasksById,
  taskStates,
  lang,
  t,
  onClose,
  onViewRequirementTree,
}: {
  goalId: string;
  taskId: string;
  tasksById: Map<string, Task>;
  taskStates: Record<string, TaskProgressState>;
  lang: Lang;
  t: Translations;
  onClose: () => void;
  onViewRequirementTree: (taskId: string) => void;
}) {
  const titleId = useId();
  const task = tasksById.get(taskId) ?? null;
  const fallbackTask = task ? null : getGoalStaticTask(goalId, taskId);
  const state: TaskProgressState = task ? taskStates[taskId] ?? 'locked' : 'locked';

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="goal-task-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="goal-task-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="goal-task-modal-header">
          <h2 id={titleId}>{t.goalsNodeModalTitle}</h2>
          <div className="goal-task-modal-head-actions">
            <button
              type="button"
              className="btn btn-start goal-task-modal-tree-btn"
              onClick={() => onViewRequirementTree(taskId)}
            >
              {t.goalsViewRequirementTree}
            </button>
            <button
              type="button"
              className="feedback-modal-close"
              onClick={onClose}
              aria-label={t.close}
            >
              ×
            </button>
          </div>
        </header>
        <div className="goal-task-modal-body">
          {task ? (
            <TaskDetail
              task={task}
              state={state}
              tasksById={tasksById}
              taskStates={taskStates}
              completedObjectives={{}}
              t={t}
              locale={lang === 'es' ? 'es-ES' : 'en-US'}
              onStart={() => undefined}
              onComplete={() => undefined}
              onReset={() => undefined}
              onToggleObjective={() => undefined}
              readOnly
            />
          ) : fallbackTask ? (
            <div className="goal-task-modal-fallback">
              <h3>{fallbackTask.name[lang]}</h3>
              <p className="goal-task-modal-fallback-trader">{fallbackTask.trader.name[lang]}</p>
              <p>{t.goalsNodeUnavailable}</p>
            </div>
          ) : (
            <p className="goals-empty">{t.goalsNoTasks}</p>
          )}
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
  const [rewardFilter, setRewardFilter] = useState<RelevantRewardFilter>('all');
  const [rewardQuery, setRewardQuery] = useState('');
  const [rewardsOpen, setRewardsOpen] = useState(true);
  const [selectedNode, setSelectedNode] = useState<{ goalId: string; taskId: string } | null>(
    null,
  );
  /** Workflow visible en la columna derecha (solo uno a la vez). */
  const [activeGoalId, setActiveGoalId] = useState<string | null>(() => goalIds[0] ?? null);

  const tasksById = useMemo(() => new Map(tasks.map((task) => [task.id, task])), [tasks]);
  const prereqMode = toPrerequisiteOverlayMode(gameMode);
  const rewardResults = useMemo(
    () => getRelevantRewardTasks(tasks, rewardFilter, rewardQuery),
    [tasks, rewardFilter, rewardQuery],
  );
  const deepGoalResults = useMemo(() => {
    if (rewardFilter !== 'all' && rewardFilter !== 'secure') return [];
    const q = rewardQuery.trim().toLowerCase();
    return DEEP_REWARD_GOAL_IDS
      .map((id) => GOAL_BY_ID.get(id))
      .filter((goal): goal is GoalDefinition => Boolean(goal))
      .filter((goal) => {
        if (!q) return true;
        return [
          goal.title.es,
          goal.title.en,
          goal.description.es,
          goal.description.en,
        ]
          .join(' ')
          .toLowerCase()
          .includes(q);
      });
  }, [rewardFilter, rewardQuery]);
  const rewardResultCount = rewardResults.length + deepGoalResults.length;

  const buildGoalDefinition = useCallback((id: string): GoalDefinition => {
    const staticGoal = GOAL_BY_ID.get(id);
    if (staticGoal) return staticGoal;
    const taskId = id.startsWith('task:') ? id.slice('task:'.length) : id;
    const task = tasksById.get(taskId);
    if (!task) {
      return {
        id,
        title: { es: t.goalsRewardUnavailable, en: t.goalsRewardUnavailable },
        description: { es: '', en: '' },
        resolver: { type: 'taskId', taskId },
      };
    }
    const rewardNames = getRelevantRewardMatches(task).map((match) => match.item.name);
    const description =
      rewardNames.length > 0
        ? t.goalsRewardGoalDescription(rewardNames.join(', '))
        : task.trader.name;
    return {
      id,
      title: { es: task.name, en: task.name },
      description: { es: description, en: description },
      resolver: { type: 'taskId', taskId },
    };
  }, [tasksById, t]);

  // Si no hay workflow activo y el admin tiene objetivos fijados, mostrar el primero.
  useEffect(() => {
    setActiveGoalId((current) => current ?? goalIds[0] ?? null);
  }, [goalIds]);

  const activeGoal = useMemo(
    () => (activeGoalId ? buildGoalDefinition(activeGoalId) : null),
    [activeGoalId, buildGoalDefinition],
  );
  const activeIds = useMemo(
    () => (activeGoal ? resolveGoalTaskIds(activeGoal.id, tasks, prereqMode) : null),
    [activeGoal, tasks, prereqMode],
  );
  const activeCompletedCount = useMemo(() => {
    if (!activeIds) return 0;
    let count = 0;
    for (const id of activeIds) {
      if (taskStates[id] === 'completed') count += 1;
    }
    return count;
  }, [activeIds, taskStates]);
  const activeHasGraph = useMemo(
    () => (activeGoal ? layoutGoalGraph(activeGoal.id, tasks, prereqMode) !== null : false),
    [activeGoal, tasks, prereqMode],
  );
  const activePinned = activeGoal ? goalIds.includes(activeGoal.id) : false;

  const style = { '--goal-color': color } as CSSProperties;

  const rewardFilterLabel = (filter: RelevantRewardFilter) => {
    if (filter === 'case') return t.goalsRewardCategoryCases;
    if (filter === 'secure') return t.goalsRewardCategorySecure;
    return t.goalsRewardCategoryAll;
  };

  const handleViewRequirementTree = (taskId: string) => {
    setActiveGoalId(`task:${taskId}`);
  };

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
            disabled={goalIds.length === 0}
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

      <div className="goals-layout">
        <aside className="goals-sidebar">
          <section
            className={`goal-accordion goal-accordion--grow goals-reward-finder${rewardsOpen ? ' is-open' : ''}`}
            aria-label={t.goalsRewardFilterTitle}
          >
            <button
              type="button"
              className="goal-accordion-head"
              aria-expanded={rewardsOpen}
              onClick={() => setRewardsOpen((open) => !open)}
            >
              <span className="goal-accordion-title">{t.goalsRewardFilterTitle}</span>
              <span className="goal-accordion-meta">{rewardResultCount}</span>
              <span className="goal-accordion-chevron" aria-hidden>▾</span>
            </button>
            {rewardsOpen && (
              <div className="goal-accordion-body goals-reward-body" role="region" aria-label={t.goalsRewardFilterTitle}>
                <p className="goals-reward-hint">{t.goalsRewardFilterHint}</p>
                <div
                  className="goals-reward-categories"
                  role="group"
                  aria-label={t.goalsRewardFilterTitle}
                >
                  {REWARD_FILTERS.map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      className={`goals-reward-category${rewardFilter === filter ? ' is-active' : ''}`}
                      aria-pressed={rewardFilter === filter}
                      onClick={() => setRewardFilter(filter)}
                    >
                      {rewardFilterLabel(filter)}
                    </button>
                  ))}
                </div>
                <div className="goals-reward-search-wrap">
                  <input
                    type="search"
                    className="goals-reward-search"
                    value={rewardQuery}
                    onChange={(event) => setRewardQuery(event.target.value)}
                    placeholder={t.goalsRewardSearchPlaceholder}
                    aria-label={t.goalsRewardSearchPlaceholder}
                  />
                  {rewardQuery && (
                    <button
                      type="button"
                      className="goals-reward-search-clear"
                      onClick={() => setRewardQuery('')}
                      aria-label={t.close}
                      title={t.close}
                    >
                      ×
                    </button>
                  )}
                </div>
                <div className="goals-reward-results">
                  {rewardResultCount === 0 ? (
                    <p className="goals-empty">{t.goalsRewardNoResults}</p>
                  ) : (
                    <>
                    {deepGoalResults.map((goal) => {
                      const pinned = goalIds.includes(goal.id);
                      const isActive = activeGoalId === goal.id;
                      const taskCount = resolveGoalTaskIds(goal.id, tasks, prereqMode).size;
                      return (
                        <div
                          key={goal.id}
                          className={`goal-reward-card goal-reward-card--deep${pinned ? ' is-selected' : ''}${isActive ? ' is-active' : ''}`}
                        >
                          <div className="goal-reward-card-top">
                            <button
                              type="button"
                              className="goal-reward-card-title-btn"
                              title={t.goalsViewRequirementTree}
                              onClick={() => setActiveGoalId(goal.id)}
                            >
                              <strong className="goal-reward-card-name">{goal.title[lang]}</strong>
                            </button>
                            <button
                              type="button"
                              className="goal-reward-add-btn"
                              aria-pressed={pinned}
                              aria-label={`${pinned ? t.goalsRewardSelected : t.goalsRewardAdd}: ${goal.title[lang]}`}
                              onClick={() => onToggleGoal(goal.id)}
                            >
                              {pinned ? t.goalsRewardSelected : t.goalsRewardAdd}
                            </button>
                          </div>
                          <button
                            type="button"
                            className="goal-reward-card-toggle"
                            title={t.goalsViewRequirementTree}
                            onClick={() => setActiveGoalId(goal.id)}
                          >
                            <span className="goal-reward-card-meta">
                              {t.goalsTasksCount(taskCount)}
                            </span>
                            <span className="goal-reward-card-desc">{goal.description[lang]}</span>
                          </button>
                        </div>
                      );
                    })}
                    {rewardResults.map(({ task, matches }) => {
                      const goalId = `task:${task.id}`;
                      const pinned = goalIds.includes(goalId);
                      const isActive = activeGoalId === goalId;
                      return (
                        <div
                          key={task.id}
                          className={`goal-reward-card${pinned ? ' is-selected' : ''}${isActive ? ' is-active' : ''}`}
                        >
                          <div className="goal-reward-card-top">
                            <button
                              type="button"
                              className="goal-reward-card-title-btn"
                              title={t.goalsViewRequirementTree}
                              onClick={() => handleViewRequirementTree(task.id)}
                            >
                              <strong className="goal-reward-card-name">{task.name}</strong>
                            </button>
                            <button
                              type="button"
                              className="goal-reward-add-btn"
                              aria-pressed={pinned}
                              aria-label={`${pinned ? t.goalsRewardSelected : t.goalsRewardAdd}: ${task.name}`}
                              onClick={() => onToggleGoal(goalId)}
                            >
                              {pinned ? t.goalsRewardSelected : t.goalsRewardAdd}
                            </button>
                          </div>
                          <button
                            type="button"
                            className="goal-reward-card-toggle"
                            title={t.goalsViewRequirementTree}
                            onClick={() => handleViewRequirementTree(task.id)}
                          >
                            <span className="goal-reward-card-meta">
                              {task.trader.name} · {t.goalsTasksCount(resolveGoalTaskIds(goalId, tasks, prereqMode).size)}
                            </span>
                            <span className="goal-reward-items">
                              {matches.map((match) => (
                                <span
                                  key={match.item.id}
                                  className={`goal-reward-item${match.category === 'secure' ? ' is-secure' : ''}`}
                                >
                                  {match.item.name}
                                  {match.count > 1 ? ` ×${match.count}` : ''}
                                </span>
                              ))}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                    </>
                  )}
                </div>
              </div>
            )}
          </section>
        </aside>

        <section className="goals-workflow" aria-label={t.goalsTreesTitle}>
          {!activeGoal ? (
            <div className="goals-workflow-empty">
              <p className="goals-empty">{t.goalsNoSelection}</p>
            </div>
          ) : (
            <article className="goal-tree-card">
              <header className="goal-tree-card-head">
                <div className="goal-tree-card-title">
                  <h2>{activeGoal.title[lang]}</h2>
                  <p>{activeGoal.description[lang]}</p>
                </div>
                <div className="goal-tree-head-actions">
                  <button
                    type="button"
                    className={`goal-workflow-pin${activePinned ? ' is-pinned' : ''}`}
                    aria-pressed={activePinned}
                    onClick={() => onToggleGoal(activeGoal.id)}
                  >
                    {activePinned ? t.goalsRewardSelected : t.goalsRewardAdd}
                  </button>
                  <span className="goal-tree-progress">
                    {t.goalsProgress(activeCompletedCount, activeIds?.size ?? 0)}
                  </span>
                </div>
              </header>
              <div className="goal-tree-meta">
                <p className="goal-tree-hint">
                  {t.goalsTreeHint} · {t.gameModeLabel[gameMode]} · {t.goalsZoomHint}
                </p>
                <div className="goal-tree-progressbar" aria-hidden>
                  <span
                    style={{
                      width: `${activeIds && activeIds.size > 0 ? (activeCompletedCount / activeIds.size) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
              {!activeHasGraph ? (
                <p className="goals-empty goal-tree-empty">{t.goalsNoTasks}</p>
              ) : (
                <GoalGraph
                  key={activeGoal.id}
                  goalId={activeGoal.id}
                  tasks={tasks}
                  taskStates={taskStates}
                  lang={lang}
                  t={t}
                  prereqMode={prereqMode}
                  onSelectNode={(goalId, taskId) => setSelectedNode({ goalId, taskId })}
                />
              )}
            </article>
          )}
        </section>
      </div>

      {selectedNode && (
        <GoalTaskModal
          goalId={selectedNode.goalId}
          taskId={selectedNode.taskId}
          tasksById={tasksById}
          taskStates={taskStates}
          lang={lang}
          t={t}
          onClose={() => setSelectedNode(null)}
          onViewRequirementTree={(taskId) => {
            handleViewRequirementTree(taskId);
            setSelectedNode(null);
          }}
        />
      )}
    </div>
  );
}
