import { useCallback, useEffect, useMemo, useState } from "react";
import { createOrder, deleteOrder, fetchOrders, updateOrder } from "../api/client";
import type { Filters, Order, OrderPayload } from "../types";

export function useOrders(token: string | null, filters: Filters) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtersKey = useMemo(() => JSON.stringify(filters), [filters]);

  const loadOrders = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      setError(null);
      const data = await fetchOrders(token, filters);
      setOrders(data);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Не удалось загрузить заказы");
    } finally {
      setLoading(false);
    }
  }, [token, filters]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders, filtersKey]);

  const create = useCallback(
    async (payload: OrderPayload) => {
      if (!token) return;
      await createOrder(token, payload);
      await loadOrders();
    },
    [token, loadOrders],
  );

  const update = useCallback(
    async (id: number, payload: Partial<OrderPayload>) => {
      if (!token) return;
      await updateOrder(token, id, payload);
      await loadOrders();
    },
    [token, loadOrders],
  );

  const remove = useCallback(
    async (id: number) => {
      if (!token) return;
      await deleteOrder(token, id);
      await loadOrders();
    },
    [token, loadOrders],
  );

  return {
    orders,
    loading,
    error,
    refresh: loadOrders,
    create,
    update,
    remove,
  };
}
