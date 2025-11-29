import type { AuthResponse, Filters, Order, OrderPayload, StatsResponse } from "../types";

const API_BASE = import.meta.env.VITE_API_BASE ?? "/api";

type RequestOptions = RequestInit & { skipJson?: boolean };

async function request<T>(endpoint: string, token?: string, options: RequestOptions = {}) {
  const headers: Record<string, string> = {};
  if (options.headers) {
    if (options.headers instanceof Headers) {
      options.headers.forEach((value, key) => {
        headers[key] = value;
      });
    } else if (Array.isArray(options.headers)) {
      for (const [key, value] of options.headers) {
        headers[key] = value;
      }
    } else {
      Object.assign(headers, options.headers as Record<string, string>);
    }
  }

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed: ${response.status}`);
  }

  if (options.skipJson) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function authenticateWithTelegram(initData: string) {
  return request<AuthResponse>("/auth/telegram", undefined, {
    method: "POST",
    body: JSON.stringify({ initData }),
  });
}

export async function fetchOrders(token: string, filters: Filters) {
  const params = new URLSearchParams();
  if (filters.from) params.append("from", filters.from);
  if (filters.to) params.append("to", filters.to);
  if (filters.category && filters.category !== "all") {
    params.append("category", filters.category);
  }
  if (filters.search) params.append("search", filters.search);

  const query = params.toString() ? `?${params.toString()}` : "";
  const data = await request<{ orders: Order[] }>(`/orders${query}`, token);
  return data.orders;
}

export async function createOrder(token: string, payload: OrderPayload) {
  const data = await request<{ order: Order }>("/orders", token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.order;
}

export async function updateOrder(token: string, id: number, payload: Partial<OrderPayload>) {
  const data = await request<{ order: Order }>(`/orders/${id}`, token, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return data.order;
}

export async function deleteOrder(token: string, id: number) {
  await request<void>(`/orders/${id}`, token, {
    method: "DELETE",
    skipJson: true,
  });
}

export async function uploadPhoto(token: string, file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await request<{ photoUrl: string }>("/upload", token, {
    method: "POST",
    body: formData,
  });
  return response.photoUrl;
}

export async function fetchStats(token: string, filters: Filters) {
  const params = new URLSearchParams();
  if (filters.from) params.append("from", filters.from);
  if (filters.to) params.append("to", filters.to);
  const query = params.toString() ? `?${params.toString()}` : "";
  return request<StatsResponse>(`/stats${query}`, token);
}
