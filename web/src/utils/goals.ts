import dagre from '@dagrejs/dagre';
import type { GameMode, Task } from '../types';
import { GOAL_BY_ID, type GoalDefinition } from '../data/goals';
import kappaGraph from '../data/kappaGraph.json';
import lightkeeperGraph from '../data/lightkeeperGraph.json';
import taskPrerequisitesFallback from '../data/taskPrerequisitesFallback.json';

export type PrerequisiteOverlayMode = 'regular' | 'seasonal';

const PREREQUISITE_FALLBACK = taskPrerequisitesFallback as unknown as Record<
  PrerequisiteOverlayMode,
  Record<string, string[]>
>;

/** PvE comparte el grafo de requisitos con regular (no hay snapshot propio). */
export function toPrerequisiteOverlayMode(mode: GameMode): PrerequisiteOverlayMode {
  return mode === 'seasonal' ? 'seasonal' : 'regular';
}

const KAPPA_GRAPH = kappaGraph as unknown as {
  collectorId: string | null;
  nodeIds: string[];
  edges: [string, string][];
};

export interface StaticGoalTask {
  id: string;
  name: { es: string; en: string };
  trader: {
    id: string;
    normalizedName: string;
    name: { es: string; en: string };
  };
}

const LIGHTKEEPER_GRAPH = lightkeeperGraph as unknown as {
  targetId: string | null;
  nodeIds: string[];
  edges: [string, string][];
  fallbackTasks: Record<string, StaticGoalTask>;
};

function getPrerequisiteIds(task: Task, mode: PrerequisiteOverlayMode): string[] {
  const ids = new Set<string>();
  for (const req of task.taskRequirements ?? []) {
    if (!req.task?.id) continue;
    // tarkov.dev marca las ramas alternativas con status `active` o `failed`
    // (p. ej. "A Difficult Choice" exige "The Huntsman's Path - Sadist" activa,
    // "Loyalty Buyout" exige "Chemical - Part 4" fallada). Todas son
    // dependencias reales para llegar a la misión, así que se incluyen siempre.
    ids.add(req.task.id);
  }
  for (const pool of task.questPoolRequirements ?? []) {
    for (const questId of pool.quests) {
      if (questId) ids.add(questId);
    }
  }
  if (ids.size === 0 && task.questPoolRequirements === undefined) {
    // Datos antiguos/snapshot sin `otherRequirements`: usar el grafo offline.
    for (const prerequisiteId of PREREQUISITE_FALLBACK[mode]?.[task.id] ?? []) {
      ids.add(prerequisiteId);
    }
  }
  return [...ids];
}

function getDynamicGoalTaskId(goalId: string): string | null {
  return goalId.startsWith('task:') ? goalId.slice('task:'.length) : null;
}

function getGoalDefinition(goalId: string): GoalDefinition | null {
  const staticGoal = GOAL_BY_ID.get(goalId);
  if (staticGoal) return staticGoal;
  const taskId = getDynamicGoalTaskId(goalId);
  if (!taskId) return null;
  return {
    id: goalId,
    title: { es: taskId, en: taskId },
    description: { es: '', en: '' },
    resolver: { type: 'taskId', taskId },
  };
}

function getTargetTaskIds(goal: GoalDefinition, tasks: Task[]): string[] {
  const resolver = goal.resolver;
  if (resolver.type === 'taskId') {
    return [resolver.taskId];
  }
  if (resolver.type === 'kappa') {
    const collector = tasks.filter((task) => task.normalizedName === 'collector');
    if (collector.length > 0) return collector.map((task) => task.id);
    return tasks.filter((task) => task.kappaRequired).map((task) => task.id);
  }
  if (resolver.type === 'task') {
    return tasks
      .filter((task) => task.normalizedName === resolver.normalizedName)
      .map((task) => task.id);
  }
  if (resolver.type === 'lightkeeper') {
    return [];
  }
  if (resolver.type === 'rewardItem') {
    return tasks
      .filter((task) =>
        (task.finishRewards?.items ?? []).some((reward) => reward.item.id === resolver.itemId),
      )
      .map((task) => task.id);
  }
  return tasks
    .filter((task) => resolver.normalizedNames.includes(task.normalizedName))
    .map((task) => task.id);
}

function getStaticGoalGraph(goal: GoalDefinition): {
  nodeIds: string[];
  edges: [string, string][];
} | null {
  if (goal.resolver.type === 'kappa') return KAPPA_GRAPH;
  if (goal.resolver.type === 'lightkeeper') return LIGHTKEEPER_GRAPH;
  return null;
}

export function getGoalStaticTask(goalId: string, taskId: string): StaticGoalTask | null {
  const goal = getGoalDefinition(goalId);
  if (!goal || goal.resolver.type !== 'lightkeeper') return null;
  return LIGHTKEEPER_GRAPH.fallbackTasks[taskId] ?? null;
}

function getKappaNodeIds(tasks: Task[]): Set<string> | null {
  const taskIds = new Set(tasks.map((task) => task.id));
  const present = KAPPA_GRAPH.nodeIds.filter((id) => taskIds.has(id));
  if (present.length === 0) return null;
  return new Set(present);
}

export function resolveGoalTaskIds(
  goalId: string,
  tasks: Task[],
  mode: PrerequisiteOverlayMode = 'regular',
): Set<string> {
  const goal = getGoalDefinition(goalId);
  if (!goal) return new Set();
  if (goal.resolver.type === 'kappa') {
    const kappaIds = getKappaNodeIds(tasks);
    if (kappaIds) return kappaIds;
  }
  if (goal.resolver.type === 'lightkeeper') {
    return new Set(LIGHTKEEPER_GRAPH.nodeIds);
  }
  const tasksById = new Map(tasks.map((task) => [task.id, task]));
  const result = new Set<string>();
  const walk = (taskId: string) => {
    if (result.has(taskId)) return;
    const task = tasksById.get(taskId);
    if (!task) return;
    result.add(taskId);
    for (const prerequisiteId of getPrerequisiteIds(task, mode)) {
      walk(prerequisiteId);
    }
  };
  for (const targetId of getTargetTaskIds(goal, tasks)) {
    walk(targetId);
  }
  return result;
}

export function resolveGoalsTaskIds(
  goalIds: string[],
  tasks: Task[],
  mode: PrerequisiteOverlayMode = 'regular',
): Set<string> {
  const result = new Set<string>();
  for (const goalId of goalIds) {
    for (const taskId of resolveGoalTaskIds(goalId, tasks, mode)) {
      result.add(taskId);
    }
  }
  return result;
}

export interface GoalGraphNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GoalGraphEdge {
  from: string;
  to: string;
  /** `pool` = requisito alternativo (basta completar N del grupo). */
  kind: 'required' | 'pool';
  points: { x: number; y: number }[];
}

export interface GoalGraphLayout {
  nodes: GoalGraphNode[];
  edges: GoalGraphEdge[];
  width: number;
  height: number;
}

const GOAL_NODE_WIDTH = 188;
const GOAL_NODE_HEIGHT = 60;

interface GoalGraphEdgeInput {
  from: string;
  to: string;
  kind: 'required' | 'pool';
}

function getGoalGraphEdges(
  goal: GoalDefinition,
  tasks: Task[],
  nodeIds: Set<string>,
  mode: PrerequisiteOverlayMode,
): GoalGraphEdgeInput[] {
  const tasksById = new Map(tasks.map((task) => [task.id, task]));
  const edgeMap = new Map<string, GoalGraphEdgeInput>();
  const addEdge = (from: string, to: string, kind: 'required' | 'pool') => {
    if (from === to || !nodeIds.has(from) || !nodeIds.has(to)) return;
    const key = `${from}->${to}`;
    const existing = edgeMap.get(key);
    if (existing) {
      if (kind === 'required') existing.kind = 'required';
      return;
    }
    edgeMap.set(key, { from, to, kind });
  };

  for (const id of nodeIds) {
    const task = tasksById.get(id);
    if (!task) continue;
    for (const req of task.taskRequirements ?? []) {
      if (req.task?.id) addEdge(id, req.task.id, 'required');
    }
    if (task.questPoolRequirements !== undefined) {
      for (const pool of task.questPoolRequirements) {
        for (const questId of pool.quests) {
          addEdge(id, questId, 'pool');
        }
      }
    } else if ((task.taskRequirements?.length ?? 0) === 0) {
      // Datos antiguos/snapshot sin `otherRequirements`: usar el grafo offline.
      for (const prerequisiteId of PREREQUISITE_FALLBACK[mode]?.[task.id] ?? []) {
        addEdge(id, prerequisiteId, 'required');
      }
    }
  }

  const staticGraph = getStaticGoalGraph(goal);
  if (staticGraph) {
    const hasDynamicEdges = edgeMap.size > 0;
    for (const [from, to] of staticGraph.edges) {
      if (!nodeIds.has(from) || !nodeIds.has(to)) continue;
      // Solo usar aristas estáticas para nodos que no existen en los datos vivos
      // (tareas de fallback), o si no hubo ninguna arista dinámica.
      if (hasDynamicEdges && tasksById.has(from) && tasksById.has(to)) continue;
      addEdge(from, to, 'required');
    }
  }

  return [...edgeMap.values()];
}

export function layoutGoalGraph(
  goalId: string,
  tasks: Task[],
  mode: PrerequisiteOverlayMode = 'regular',
): GoalGraphLayout | null {
  const goal = getGoalDefinition(goalId);
  if (!goal) return null;
  const nodeIds = resolveGoalTaskIds(goalId, tasks, mode);
  if (nodeIds.size === 0) return null;

  const edges = getGoalGraphEdges(goal, tasks, nodeIds, mode);
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: 'TB',
    nodesep: 18,
    ranksep: 46,
    marginx: 20,
    marginy: 20,
  });
  for (const id of nodeIds) {
    g.setNode(id, { width: GOAL_NODE_WIDTH, height: GOAL_NODE_HEIGHT });
  }
  for (const edge of edges) {
    g.setEdge(edge.from, edge.to);
  }
  dagre.layout(g);

  let minX = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const nodes: GoalGraphNode[] = [];
  for (const id of nodeIds) {
    const pos = g.node(id);
    if (!pos) continue;
    const x = pos.x - GOAL_NODE_WIDTH / 2;
    const y = pos.y - GOAL_NODE_HEIGHT / 2;
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x + GOAL_NODE_WIDTH);
    maxY = Math.max(maxY, y + GOAL_NODE_HEIGHT);
    nodes.push({ id, x, y, width: GOAL_NODE_WIDTH, height: GOAL_NODE_HEIGHT });
  }
  if (nodes.length === 0) return null;

  const padX = 28;
  const shiftedNodes = nodes.map((node) => ({
    ...node,
    x: node.x - minX + padX,
  }));
  const shiftedEdges: GoalGraphEdge[] = edges
    .map((edge) => {
      const edgeData = g.edge(edge.from, edge.to);
      return {
        from: edge.from,
        to: edge.to,
        kind: edge.kind,
        points: (edgeData?.points ?? []).map((point: { x: number; y: number }) => ({
          x: point.x - minX + padX,
          y: point.y,
        })),
      };
    })
    .filter((edge) => edge.points.length > 0);

  return {
    nodes: shiftedNodes,
    edges: shiftedEdges,
    width: Math.max(maxX - minX + padX * 2, 320),
    height: Math.max(maxY + 52, GOAL_NODE_HEIGHT + 48),
  };
}
