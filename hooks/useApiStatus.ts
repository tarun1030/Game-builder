'use client';
import { useState, useEffect, useCallback } from 'react';
import { ApiKeyStatus } from '@/lib/types';
import { getApiKeyStatus } from '@/lib/api';

export function useApiStatus() {
  const [status, setStatus] = useState<ApiKeyStatus>({ connected: false });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await getApiKeyStatus();
      setStatus(data);
    } catch {
      setStatus({ connected: false, reason: 'Server unreachable' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 30_000);
    return () => clearInterval(interval);
  }, [refresh]);

  return { status, loading, refresh };
}
