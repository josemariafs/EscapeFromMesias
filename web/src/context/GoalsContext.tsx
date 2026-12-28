import { createContext, useContext, type ReactNode } from 'react';

interface GoalHighlightValue {
  taskIds: Set<string>;
  color: string;
}

const DEFAULT_VALUE: GoalHighlightValue = {
  taskIds: new Set(),
  color: '#e6a817',
};

const GoalHighlightContext = createContext<GoalHighlightValue>(DEFAULT_VALUE);

export function GoalHighlightProvider({
  value,
  children,
}: {
  value: GoalHighlightValue;
  children: ReactNode;
}) {
  return (
    <GoalHighlightContext.Provider value={value}>
      {children}
    </GoalHighlightContext.Provider>
  );
}

export function useGoalHighlight(): GoalHighlightValue {
  return useContext(GoalHighlightContext);
}
