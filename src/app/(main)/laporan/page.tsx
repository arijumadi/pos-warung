"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api-client";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ArrowUpRight, ArrowDownLeft, Calendar } from "lucide-react";

type Period = "all" | "today" | "week" | "month";

interface Transaction {
  id: string;
  transactionType: string;
  totalAmount: number;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    quantity: number;
    subtotal: number;
    capitalPrice: number;
    product?: {
      buyPrice: number;
    };
  }>;
}

export default function LaporanPage() {
  const [period, setPeriod] = useState<Period>("all");
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const fetchTransactions = useCallback(async () => {
    try {
      const data = await api.transactions.list({ period });
      setTransactions(data as Transaction[]);
    } catch {
      // silently fail
    }
  }, [period]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const totalIncome = transactions
    .filter((t) => t.transactionType === "OUT")
    .reduce((s, t) => s + t.totalAmount, 0);

  const totalExpense = transactions
    .filter((t) => t.transactionType === "IN")
    .reduce((s, t) => s + t.totalAmount, 0);

  const netCashFlow = totalIncome - totalExpense;

  const totalLaba = transactions
    .filter((t) => t.transactionType === "OUT")
    .reduce((sum, tx) => {
      const txProfit = tx.items.reduce((itemSum, item) => {
        // Menggunakan capitalPrice (snapshot). 
        // Jika 0 (karena ini transaksi lama sebelum fitur ini dibuat), 
        // fallback ke harga beli produk yang sekarang (item.product?.buyPrice)
        const cost = item.capitalPrice || item.product?.buyPrice || 0;
        return itemSum + (item.subtotal - (cost * item.quantity));
      }, 0);
      return sum + txProfit;
    }, 0);

  const periods: { label: string; value: Period }[] = [
    { label: "Semua", value: "all" },
    { label: "Hari Ini", value: "today" },
    { label: "1 Minggu", value: "week" },
    { label: "1 Bulan", value: "month" },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold text-zinc-900">Laporan Kas</h1>
        <p className="text-sm text-zinc-600">Rekap pemasukan & pengeluaran</p>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {periods.map((p) => (
          <button
            key={p.value}
            onClick={() => setPeriod(p.value)}
            className={`shrink-0 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              period === p.value ? "bg-blue-600 text-white" : "bg-zinc-100 text-zinc-600 active:bg-zinc-200"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="flex gap-3">
        <div className="flex-1 p-3 rounded-xl bg-emerald-50 border border-emerald-200">
          <p className="text-xs text-emerald-600 mb-1">Total Pemasukan</p>
          <p className="text-base font-bold text-emerald-800 tabular-nums">{formatCurrency(totalIncome)}</p>
        </div>
        <div className="flex-1 p-3 rounded-xl bg-rose-50 border border-rose-200">
          <p className="text-xs text-rose-600 mb-1">Total Pengeluaran</p>
          <p className="text-base font-bold text-rose-800 tabular-nums">{formatCurrency(totalExpense)}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 rounded-xl bg-white border border-zinc-200">
          <p className="text-xs text-zinc-500 mb-1">Net Cash Flow (In - Out)</p>
          <p className={`text-base font-bold tabular-nums ${netCashFlow >= 0 ? "text-blue-600" : "text-rose-600"}`}>
            {formatCurrency(netCashFlow)}
          </p>
        </div>
        <div className="p-3 rounded-xl bg-white border border-zinc-200">
          <p className="text-xs text-zinc-500 mb-1">Laba Bersih (Penjualan)</p>
          <p className={`text-base font-bold tabular-nums ${totalLaba >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
            {formatCurrency(totalLaba)}
          </p>
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-zinc-700 mb-2">Daftar Transaksi</h2>
        <div className="space-y-2">
          {transactions.map((tx) => (
            <div key={tx.id} className="p-3 rounded-xl bg-white border border-zinc-100">
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center ${
                  tx.transactionType === "OUT" ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"
                }`}>
                  {tx.transactionType === "OUT" ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownLeft className="h-3.5 w-3.5" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-zinc-800">
                    {tx.transactionType === "OUT" ? "Penjualan" : "Pembelian"}
                  </p>
                  <p className="text-xs text-zinc-500 flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {formatDate(tx.createdAt)}
                  </p>
                </div>
                <span className={`text-sm font-semibold tabular-nums ${
                  tx.transactionType === "OUT" ? "text-emerald-600" : "text-rose-600"
                }`}>
                  {tx.transactionType === "OUT" ? "+" : "-"}{formatCurrency(tx.totalAmount)}
                </span>
              </div>
              <div className="ml-9 space-y-0.5">
                {tx.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-xs text-zinc-500">
                    <span>{item.productName} x{item.quantity}</span>
                    <span>{formatCurrency(item.subtotal)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {transactions.length === 0 && (
          <p className="text-center text-sm text-zinc-500 py-8">Belum ada transaksi</p>
        )}
      </div>
    </div>
  );
}
