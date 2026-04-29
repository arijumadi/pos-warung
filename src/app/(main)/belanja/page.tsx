"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api-client";
import type { Product } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";
import { Search, Plus, Minus, Trash2, Save } from "lucide-react";

interface BelanjaItem {
  productId: string;
  productName: string;
  buyPrice: number;
  quantity: number;
}

export default function BelanjaPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<BelanjaItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [qty, setQty] = useState(1);
  const [price, setPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      const data = await api.products.list();
      setProducts(data);
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode && p.barcode.includes(search))
  );

  const total = items.reduce((sum, item) => sum + item.buyPrice * item.quantity, 0);

  function handleSelectProduct() {
    if (!selectedProductId || !price || qty <= 0) return;
    const product = products.find((p) => p.id === selectedProductId);
    if (!product) return;

    const existing = items.find((i) => i.productId === product.id);
    if (existing) {
      setItems((prev) =>
        prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + qty, buyPrice: parseInt(price) } : i
        )
      );
    } else {
      setItems((prev) => [...prev, { productId: product.id, productName: product.name, buyPrice: parseInt(price), quantity: qty }]);
    }

    setSelectedProductId("");
    setQty(1);
    setPrice("");
    setSearch("");
  }

  async function handleSave() {
    if (items.length === 0) return;
    setSubmitting(true);
    try {
      await api.transactions.create({
        transactionType: "IN",
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          pricePerUnit: item.buyPrice,
        })),
      });
      setItems([]);
      fetchProducts(); // refresh stock
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal menyimpan");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-bold text-zinc-900">Catat Pembelian</h1>
        <p className="text-sm text-zinc-600">Input barang masuk dari agen/grosir</p>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Cari barang..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {search && (
        <div className="grid grid-cols-2 gap-2 max-h-40 overflow-auto">
          {filteredProducts.map((p) => (
            <button
              key={p.id}
              onClick={() => { setSelectedProductId(p.id); setPrice(p.buyPrice.toString()); setSearch(""); }}
              className="text-left p-2 rounded-lg border border-zinc-200 bg-white active:bg-blue-50 active:border-blue-400 text-sm"
            >
              <span className="mr-2">{p.image}</span>
              {p.name}
            </button>
          ))}
        </div>
      )}

      {selectedProductId && (
        <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
          <p className="text-sm font-medium text-zinc-800">
            {products.find((p) => p.id === selectedProductId)?.image}{" "}
            {products.find((p) => p.id === selectedProductId)?.name}
          </p>

          <div className="flex gap-3">
            <div className="flex-1">
              <label className="text-xs text-zinc-500 mb-1 block">Jumlah (Qty)</label>
              <div className="flex items-center gap-2">
                <button onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 active:bg-zinc-200">
                  <Minus className="h-3 w-3" />
                </button>
                <span className="w-8 text-center font-semibold text-sm tabular-nums">{qty}</span>
                <button onClick={() => setQty(qty + 1)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 active:bg-zinc-200">
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>
            <div className="flex-1">
              <label className="text-xs text-zinc-500 mb-1 block">Harga Beli /pcs</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-end">
              <button onClick={handleSelectProduct}
                disabled={!price || parseInt(price) <= 0}
                className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg active:bg-blue-700 disabled:opacity-40">
                Tambah
              </button>
            </div>
          </div>
        </div>
      )}

      {items.length > 0 && (
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          <div className="p-3 border-b border-zinc-100">
            <p className="text-sm font-semibold text-zinc-700">Daftar Belanja ({items.length} item)</p>
          </div>
          <ul className="divide-y divide-zinc-100 max-h-52 overflow-auto">
            {items.map((item, idx) => (
              <li key={item.productId} className="flex items-center gap-3 p-3">
                <span className="text-xs font-medium text-zinc-500 w-5">{idx + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-zinc-800 truncate">{item.productName}</p>
                  <p className="text-xs text-zinc-500">
                    {formatCurrency(item.buyPrice)} x {item.quantity} = {formatCurrency(item.buyPrice * item.quantity)}
                  </p>
                </div>
                <button
                  onClick={() => setItems((prev) => prev.filter((i) => i.productId !== item.productId))}
                  className="text-red-400 active:text-red-600 p-1">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
          <div className="p-3 border-t border-zinc-200 flex items-center justify-between">
            <div>
              <p className="text-xs text-zinc-500">Total Pengeluaran</p>
              <p className="text-lg font-bold text-rose-600 tabular-nums">{formatCurrency(total)}</p>
            </div>
            <button
              onClick={handleSave}
              disabled={submitting}
              className="flex items-center gap-1.5 px-5 py-2.5 bg-rose-600 text-white text-sm font-semibold rounded-xl active:bg-rose-700 disabled:opacity-40">
              <Save className="h-4 w-4" />
              {submitting ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </div>
      )}

      {items.length === 0 && !selectedProductId && (
        <div className="text-center py-12">
          <p className="text-4xl mb-2">📦</p>
          <p className="text-sm text-zinc-500">Cari dan pilih barang untuk dicatat sebagai pembelian</p>
        </div>
      )}
    </div>
  );
}
