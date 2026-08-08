import { useCallback, useEffect, useState } from 'react';
import { api, Progress } from '../api';
import { useAuth } from '../state';

export function useProgress() {
  const { user, loading: authLoading } = useAuth();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    if (authLoading) {
      setLoading(true);
      return;
    }
    if (!user) {
      setProgress(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const p = await api.get<Progress>('/api/progress');
      setProgress(p);
    } catch {
      setProgress(null);
    } finally {
      setLoading(false);
    }
  }, [authLoading, user]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { progress, loading, reload };
}
