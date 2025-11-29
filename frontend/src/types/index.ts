export type PeriodPreset = "week" | "month" | "year" | "all";

export interface Filters {
  period: PeriodPreset;
  category: string;
  search: string;
  from?: string;
  to?: string;
}

export interface TelegramUserPayload {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
}

export interface AuthResponse {
  userId: number;
  token: string;
  profile?: TelegramUserPayload;
}

export interface Order {
  id: number;
  userId: number;
  title: string;
  customerName?: string | null;
  category: string;
  cost: number;
  price: number;
  profit: number;
  orderDate: string;
  notes?: string | null;
  photoUrl?: string | null;
}

export interface OrderPayload {
  title: string;
  customerName?: string;
  category: string;
  cost: number;
  price: number;
  orderDate: string;
  notes?: string;
  photoUrl?: string;
}

export interface TimeseriesPoint {
  label: string;
  profit: number;
  revenue: number;
  cost: number;
}

export interface CategoryBreakdown {
  category: string;
  profit: number;
  revenue: number;
  cost: number;
  count: number;
}

export interface StatsResponse {
  totalProfit: number;
  totalRevenue: number;
  totalCost: number;
  ordersCount: number;
  timeseries: TimeseriesPoint[];
  byCategory: CategoryBreakdown[];
}
