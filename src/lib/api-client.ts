const BASE_URL = "/api";

let authToken: string | null = null;

export function setToken(token: string | null) {
  authToken = token;
  if (token) {
    localStorage.setItem("pos-token", token);
  } else {
    localStorage.removeItem("pos-token");
  }
}

export function getToken(): string | null {
  if (authToken) return authToken;
  if (typeof window !== "undefined") {
    authToken = localStorage.getItem("pos-token");
  }
  return authToken;
}

async function fetchAPI<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    console.error(`API ${options.method || "GET"} ${path} failed:`, res.status, data.error);
    throw new Error(data.error || "Terjadi kesalahan");
  }

  return data as T;
}

export const api = {
  auth: {
    login: (pin: string) =>
      fetchAPI<{ token: string; user: { id: string; name: string } }>(
        "/auth/login",
        { method: "POST", body: JSON.stringify({ pin }) }
      ),
    register: (name: string, pin: string) =>
      fetchAPI<{ token: string; user: { id: string; name: string } }>(
        "/auth/register",
        { method: "POST", body: JSON.stringify({ name, pin }) }
      ),
  },

  products: {
    list: (search?: string) =>
      fetchAPI<Array<{
        id: string;
        barcode: string | null;
        name: string;
        buyPrice: number;
        sellPrice: number;
        currentStock: number;
        minStockAlert: number;
        image: string;
      }>>(`/products${search ? `?search=${encodeURIComponent(search)}` : ""}`),
    create: (data: {
      name: string;
      barcode?: string;
      buyPrice: number;
      sellPrice: number;
      currentStock?: number;
      minStockAlert?: number;
      image?: string;
    }) => fetchAPI("/products", { method: "POST", body: JSON.stringify(data) }),
    update: (
      id: string,
      data: Partial<{
        name: string;
        barcode: string | null;
        buyPrice: number;
        sellPrice: number;
        currentStock: number;
        minStockAlert: number;
        image: string;
      }>
    ) => fetchAPI(`/products/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) =>
      fetchAPI(`/products/${id}`, { method: "DELETE" }),
  },

  transactions: {
    list: (params?: {
      type?: "IN" | "OUT";
      period?: string;
      limit?: number;
    }) => {
      const searchParams = new URLSearchParams();
      if (params?.type) searchParams.set("type", params.type);
      if (params?.period) searchParams.set("period", params.period);
      if (params?.limit) searchParams.set("limit", params.limit.toString());
      const query = searchParams.toString();
      return fetchAPI(`/transactions${query ? `?${query}` : ""}`);
    },
    create: (data: {
      transactionType: "IN" | "OUT";
      items: Array<{
        productId: string;
        quantity: number;
        pricePerUnit: number;
      }>;
    }) =>
      fetchAPI("/transactions", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  dashboard: {
    get: () =>
      fetchAPI<{
        todayIncome: number;
        todayExpense: number;
        lowStockCount: number;
        lowStockProducts: Array<{
          id: string;
          name: string;
          currentStock: number;
          minStockAlert: number;
        }>;
        recentTransactions: Array<{
          id: string;
          transactionType: string;
          totalAmount: number;
          createdAt: string;
          items: Array<{
            id: string;
            productName: string;
            quantity: number;
            subtotal: number;
          }>;
        }>;
        user: { id: string; name: string };
      }>("/dashboard"),
  },
};
