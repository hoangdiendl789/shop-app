/**
 * useAsyncData — hook tổng quát quản lý vòng đời gọi async trả về Result<T>.
 * Cung cấp { data, loading, error, refetch } cho các hook nghiệp vụ tái dùng.
 */
import { useCallback, useEffect, useState } from 'react';

import type { Result } from '@/types';

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useAsyncData<T>(
  fetcher: () => Promise<Result<T>>,
  deps: ReadonlyArray<unknown> = []
): AsyncState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    const result = await fetcher();
    if (result.success) {
      setData(result.data);
    } else {
      setError(result.error);
    }
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    void run();
  }, [run]);

  return { data, loading, error, refetch: run };
}
