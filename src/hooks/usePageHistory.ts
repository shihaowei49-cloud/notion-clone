import { useState, useCallback } from 'react';
import { AppState } from '../types';

const MAX_HISTORY = 50;

interface UsePageHistoryReturn {
  history: AppState[];
  historyIndex: number;
  addToHistory: (state: AppState) => void;
  undo: () => AppState | null;
  redo: () => AppState | null;
  canUndo: boolean;
  canRedo: boolean;
}

/**
 * Hook to manage undo/redo history for page states
 * @param initialState - The initial state
 * @returns History management functions and state
 */
export function usePageHistory(initialState: AppState): UsePageHistoryReturn {
  const [history, setHistory] = useState<AppState[]>([initialState]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const addToHistory = useCallback((state: AppState) => {
    setHistory(prev => {
      // Remove any history after current index (if we're not at the end)
      const newHistory = prev.slice(0, historyIndex + 1);

      // Add new state
      newHistory.push(state);

      // Limit history size
      if (newHistory.length > MAX_HISTORY) {
        newHistory.shift();
        setHistoryIndex(MAX_HISTORY - 1);
        return newHistory;
      }

      setHistoryIndex(newHistory.length - 1);
      return newHistory;
    });
  }, [historyIndex]);

  const undo = useCallback((): AppState | null => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      return history[newIndex];
    }
    return null;
  }, [historyIndex, history]);

  const redo = useCallback((): AppState | null => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      return history[newIndex];
    }
    return null;
  }, [historyIndex, history]);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  return {
    history,
    historyIndex,
    addToHistory,
    undo,
    redo,
    canUndo,
    canRedo
  };
}
