import { formatCurrency } from "../lib/format";
import type { StatsResponse } from "../types";

interface TopBarProps {
  name?: string;
  stats: StatsResponse | null;
  periodLabel: string;
}

export function TopBar({ name, stats, periodLabel }: TopBarProps) {
  return (
    <header className="top-bar">
      <div>
        <p className="muted">{periodLabel}</p>
        <h1>Привет, {name ?? "кондитер"}! 🍭</h1>
        <p className="muted">
          {stats
            ? `${stats.ordersCount} заказов · ${formatCurrency(stats.totalProfit)} прибыли`
            : "Синхронизируем данные..."}
        </p>
      </div>
      {stats && (
        <div className="top-bar__chip">
          <span>Выручка</span>
          <strong>{formatCurrency(stats.totalRevenue)}</strong>
        </div>
      )}
    </header>
  );
}
