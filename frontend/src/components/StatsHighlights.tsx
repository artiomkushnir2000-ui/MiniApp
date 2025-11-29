import { formatCurrency } from "../lib/format";
import type { StatsResponse } from "../types";

interface StatsHighlightsProps {
  stats: StatsResponse | null;
}

export function StatsHighlights({ stats }: StatsHighlightsProps) {
  if (!stats) return null;

  const items = [
    { label: "Прибыль", value: formatCurrency(stats.totalProfit) },
    { label: "Выручка", value: formatCurrency(stats.totalRevenue) },
    { label: "Себестоимость", value: formatCurrency(stats.totalCost) },
    { label: "Заказы", value: stats.ordersCount.toString() },
  ];

  return (
    <div className="stats-grid">
      {items.map((item) => (
        <div key={item.label} className="stats-card">
          <p>{item.label}</p>
          <h4>{item.value}</h4>
        </div>
      ))}
    </div>
  );
}
