import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchStats } from "../api/client";
import type { Filters, StatsResponse } from "../types";

export function useStats(token: string | null, filters: Filters) {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtersKey = useMemo(() => JSON.stringify(filters), [filters]);

  const loadStats = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      setError(null);
      const data = await fetchStats(token, filters);
      setStats(data);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Не удалось загрузить статистику");
    } finally {
      setLoading(false);
    }
  }, [token, filters]);

  useEffect(() => {
    void loadStats();
  }, [loadStats, filtersKey]);

  return { stats, loading, error, refresh: loadStats };
}
