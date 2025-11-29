import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { StatsResponse } from "../types";

interface StatsChartsProps {
  stats: StatsResponse | null;
}

const tooltipStyles = {
  backgroundColor: "rgba(0,0,0,0.75)",
  border: "none",
  borderRadius: "14px",
  color: "white",
  padding: "12px 16px",
};

export function StatsCharts({ stats }: StatsChartsProps) {
  if (!stats) return null;

  return (
    <div className="charts">
      <div className="chart-card">
        <header>
          <p>Динамика прибыли</p>
          <h4>{stats.timeseries.at(-1)?.label ?? "—"}</h4>
        </header>
        {stats.timeseries.length ? (
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={stats.timeseries} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF6EC7" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#FF6EC7" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="label" stroke="var(--text-tertiary)" />
              <YAxis stroke="var(--text-tertiary)" hide />
              <Tooltip contentStyle={tooltipStyles} />
              <Area type="monotone" dataKey="profit" stroke="#FF6EC7" fillOpacity={1} fill="url(#profitGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p className="muted">Добавьте заказы, чтобы увидеть график.</p>
        )}
      </div>

      <div className="chart-card">
        <header>
          <p>Категории</p>
          <h4>По прибыли</h4>
        </header>
        {stats.byCategory.length ? (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stats.byCategory} margin={{ top: 16, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="category" stroke="var(--text-tertiary)" />
              <YAxis stroke="var(--text-tertiary)" hide />
              <Tooltip contentStyle={tooltipStyles} />
              <Bar dataKey="profit" fill="#38E0B2" radius={[12, 12, 12, 12]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="muted">Пока нет данных по категориям.</p>
        )}
      </div>
    </div>
  );
}
