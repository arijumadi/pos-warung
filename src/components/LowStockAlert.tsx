"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";

interface LowStockAlertProps {
  products: { length: number };
}

export default function LowStockAlert({ products }: LowStockAlertProps) {
  if (products.length === 0) return null;

  return (
    <Link
      href="/produk"
      className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 active:bg-amber-100 transition-colors"
    >
      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
        <AlertTriangle className="h-5 w-5 text-amber-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-amber-800">
          Perhatian!
        </p>
        <p className="text-xs text-amber-600">
          {products.length} barang hampir habis — ketuk untuk lihat
        </p>
      </div>
      <span className="text-amber-400 text-lg">›</span>
    </Link>
  );
}
