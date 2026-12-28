export type GoalResolver =
  | { type: 'kappa' }
  | { type: 'lightkeeper' }
  | { type: 'task'; normalizedName: string }
  | { type: 'taskId'; taskId: string }
  | { type: 'rewardItem'; itemId: string }
  | { type: 'manualTasks'; normalizedNames: string[] };

export interface GoalDefinition {
  id: string;
  title: { es: string; en: string };
  description: { es: string; en: string };
  resolver: GoalResolver;
}

export const GOAL_DEFINITIONS: GoalDefinition[] = [
  {
    id: 'kappa',
    title: { es: 'Kappa', en: 'Kappa' },
    description: {
      es: 'Consigue el Secure Container Kappa completando las misiones necesarias.',
      en: 'Get the Kappa Secure Container by completing the required quests.',
    },
    resolver: { type: 'kappa' },
  },
  {
    id: 'lightkeeper-access',
    title: { es: 'Acceso a Lightkeeper', en: 'Lightkeeper Access' },
    description: {
      es: 'Desbloquea el Digital secure DSP radio transmitter y completa sus misiones previas para poder acceder a Lightkeeper.',
      en: 'Unlock the Digital secure DSP radio transmitter and complete its prerequisite quests to access Lightkeeper.',
    },
    resolver: { type: 'lightkeeper' },
  },
];

export const GOAL_BY_ID = new Map(GOAL_DEFINITIONS.map((goal) => [goal.id, goal]));
