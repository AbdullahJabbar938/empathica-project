import { useCallback, useRef } from 'react';

/**
 * A hook that returns a memoized callback that only changes if dependencies change.
 * Similar to useCallback but with a more predictable behavior.
 */
export function useMemoizedCallback<T extends (...args: any[]) => any>(
  callback: T,
  deps: any[]
): T {
  const ref = useRef(callback);
  
  // Update ref when callback changes
  ref.current = callback;
  
  return useCallback((...args: Parameters<T>): ReturnType<T> => {
    return ref.current(...args);
  }, deps) as T;
}