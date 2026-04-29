"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api-client";
import { formatCurrency, formatTime } from "@/lib/utils";
import SummaryCard from "@/components/SummaryCard";
import LowStockAlert from "@/components/LowStockAlert";
import { ArrowUpRight, ArrowDownLeft } from "lucide-react";

interface DashboardData {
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
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const result = await api.dashboard.get();
      setData(result);
    } catch {
      // silently fail, show empty state
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (!data) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-sm text-zinc-500">Memuat data...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-xs text-zinc-500">
          Halo, {data.user.name} —
          {new Date().toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </p>
      </div>

      <div className="flex gap-3">
        <SummaryCard
          title="Pemasukan Hari Ini"
          amount={data.todayIncome}
          variant="income"
        />
        <SummaryCard
          title="Pengeluaran Hari Ini"
          amount={data.todayExpense}
          variant="expense"
        />
      </div>

      <LowStockAlert products={data.lowStockProducts} />

      <div>
        <h2 className="text-sm font-semibold text-zinc-700 mb-2">
          Transaksi Terakhir
        </h2>
        <div className="space-y-2">
          {data.recentTransactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center gap-3 p-3 rounded-xl bg-white border border-zinc-100"
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center ${
                  tx.transactionType === "OUT"
                    ? "bg-emerald-100 text-emerald-600"
                    : "bg-rose-100 text-rose-600"
                }`}
              >
                {tx.transactionType === "OUT" ? (
                  <ArrowUpRight className="h-4 w-4" />
                ) : (
                  <ArrowDownLeft className="h-4 w-4" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-zinc-800">
                    {tx.transactionType === "OUT" ? "Penjualan" : "Pembelian"}
                  </p>
                <p className="text-xs text-zinc-500">
                  {formatTime(tx.createdAt)} — {tx.items.length} item
                </p>
              </div>
              <span
                className={`text-sm font-semibold tabular-nums ${
                  tx.transactionType === "OUT"
                    ? "text-emerald-600"
                    : "text-rose-600"
                }`}
              >
                {tx.transactionType === "OUT" ? "+" : "-"}
                {formatCurrency(tx.totalAmount)}
              </span>
            </div>
          ))}
          {data.recentTransactions.length === 0 && (
            <p className="text-sm text-zinc-500 text-center py-4">
              Belum ada transaksi hari ini
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
