const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || `Request failed with ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export interface ApiTransaction {
  id: number;
  merchant: string;
  traded_at: string;
  channel: string;
  amount: string;
  transaction_type: "expense" | "income";
  category_name: string;
  note?: string | null;
}

export interface ApiMonthlyReport {
  month: string;
  income_total: string;
  expense_total: string;
  net_balance: string;
  category_shares: Array<{
    name: string;
    amount: string;
    percent: number;
    color: string;
  }>;
  top_merchants: Array<{
    name: string;
    category_name: string;
    amount: string;
  }>;
  ai_insights: string[];
}

export const billingApi = {
  health: () => request<{ status: string }>("/health"),
  categories: () => request<Array<{ id: number; name: string; color: string; sort_order: number }>>("/categories"),
  recentReports: () => request<Array<{ month: string; title: string; amount: string; delta: string; down: boolean }>>("/reports/recent"),
  monthlyReport: (year = new Date().getFullYear(), month = new Date().getMonth() + 1) => request<ApiMonthlyReport>(`/reports/monthly?year=${year}&month=${month}`),
  transactions: (year = new Date().getFullYear(), month = new Date().getMonth() + 1) => request<ApiTransaction[]>(`/transactions?year=${year}&month=${month}`),
  updateTransactionCategory: (id: number, categoryName: string) =>
    request<ApiTransaction>(`/transactions/${id}/category`, {
      method: "PATCH",
      body: JSON.stringify({ category_name: categoryName }),
    }),
};
