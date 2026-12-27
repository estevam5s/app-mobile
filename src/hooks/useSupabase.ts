import { useState, useCallback } from 'react';
import { supabase } from '../services/supabase';

type QueryFn<T> = () => Promise<{ data: T | null; error: { message: string } | null }>;

export function useSupabase<T>(queryFn: QueryFn<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: result, error: queryError } = await queryFn();
      if (queryError) {
        setError(queryError.message);
      } else {
        setData(result);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [queryFn]);

  return { data, loading, error, execute, setData };
}

export { supabase };
