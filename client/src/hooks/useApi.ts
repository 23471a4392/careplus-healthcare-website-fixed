import { useState, useEffect, useCallback } from 'react';

export function useApiQuery<T>(fetcher: () => Promise<T>, deps: any[] = [], enabled = true) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(enabled);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!enabled) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      setData(result);
    } catch (err: any) {
      setError(err?.message || 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  }, deps);

  useEffect(() => {
    if (enabled) {
      reload();
    } else {
      setIsLoading(false);
    }
  }, [enabled, reload]);

  return { data, isLoading, error, reload, setData };
}

export function useAsyncAction<TArgs extends any[], TResult>(fn: (...args: TArgs) => Promise<TResult>) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(
    async (...args: TArgs): Promise<TResult | null> => {
      setIsSubmitting(true);
      setError(null);
      try {
        return await fn(...args);
      } catch (err: any) {
        setError(err?.message || 'Action failed');
        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    [fn]
  );

  return { execute, isSubmitting, error, clearError: () => setError(null) };
}
