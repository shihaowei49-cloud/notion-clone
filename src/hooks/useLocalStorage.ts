import { useEffect, useRef } from 'react';
import { AppState } from '../types';
import { saveToLocalStorage } from '../utils/storage';
import { useDebounce } from './useDebounce';

/**
 * Hook to automatically save state to localStorage with debouncing
 * @param state - The state to save
 * @param delay - Debounce delay in milliseconds (default: 1000ms)
 * @returns Save status and manual save function
 */
export function useLocalStorage(state: AppState, delay: number = 1000) {
  const debouncedState = useDebounce(state, delay);
  const isMounted = useRef(false);

  useEffect(() => {
    // Skip saving on initial mount
    if (!isMounted.current) {
      isMounted.current = true;
      return;
    }

    // Save debounced state
    saveToLocalStorage(debouncedState);
  }, [debouncedState]);

  // Manual save function
  const saveNow = () => {
    saveToLocalStorage(state);
  };

  return { saveNow };
}
