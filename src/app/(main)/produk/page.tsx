"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api-client";
import type { Product } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";
import { Search, Plus, Pencil, Trash2, X, Save, AlertTriangle } from "lucide-react";

export default function ProdukPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState<"all" | "low" | "out">("all");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    barcode: "",
    buyPrice: "",
    sellPrice: "",
    currentStock: "",
    minStockAlert: "",
    image: "📦",
  });

  const emojiPool = ["📦", "🍜", "🍲", "💧", "🍵", "☕", "🚬", "🍚", "🫗", "🍬", "🥚", "🏃", "🧃", "🍞", "🧀", "🍪", "🧴", "🧼", "🥫", "🧊", "🍎", "🍌", "🥦", "🧅", "🥩"];

  const fetchProducts = useCallback(async () => {
    try {
      const data = await api.products.list();
      setProducts(data);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filtered = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode && p.barcode.includes(search));

    if (stockFilter === "out") return matchSearch && p.currentStock <= 0;
    if (stockFilter === "low") return matchSearch && p.currentStock > 0 && p.currentStock <= p.minStockAlert;
    return matchSearch;
  });

  const outOfStockCount = products.filter((p) => p.currentStock <= 0).length;
  const lowStockCount = products.filter((p) => p.currentStock > 0 && p.currentStock <= p.minStockAlert).length;

  function resetForm() {
    setForm({ name: "", barcode: "", buyPrice: "", sellPrice: "", currentStock: "", minStockAlert: "", image: "📦" });
    setEditId(null);
    setShowForm(false);
  }

  function handleEdit(product: Product) {
    setForm({
      name: product.name,
      barcode: product.barcode || "",
      buyPrice: product.buyPrice.toString(),
      sellPrice: product.sellPrice.toString(),
      currentStock: product.currentStock.toString(),
      minStockAlert: product.minStockAlert.toString(),
      image: product.image || "📦",
    });
    setEditId(product.id);
    setShowForm(true);
  }

  async function handleSave() {
    if (!form.name || !form.buyPrice || !form.sellPrice) return;

    const data = {
      name: form.name,
      barcode: form.barcode || undefined,
      buyPrice: parseInt(form.buyPrice),
      sellPrice: parseInt(form.sellPrice),
      currentStock: parseInt(form.currentStock || "0"),
      minStockAlert: parseInt(form.minStockAlert || "5"),
      image: form.image,
    };

    try {
      if (editId) {
        await api.products.update(editId, data);
      } else {
        await api.products.create(data);
      }
      await fetchProducts();
      resetForm();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Gagal menyimpan");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus produk ini?")) return;
    try {
      await api.products.delete(id);
      await fetchProducts();
    } catch {
      alert("Gagal menghapus");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-sm text-zinc-500">Memuat produk...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-zinc-900">Produk</h1>
          <p className="text-sm text-zinc-600">
            {stockFilter === "all" 
              ? `${products.length} barang` 
              : `${filtered.length} dari ${products.length} barang`}
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="flex items-center gap-1 px-3 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl active:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Tambah
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
        <input
          type="text"
          placeholder="Cari produk..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex gap-1.5">
        {[
          { label: "Semua", value: "all" as const, count: products.length },
          { label: "Stok Menipis", value: "low" as const, count: lowStockCount },
          { label: "Habis", value: "out" as const, count: outOfStockCount },
        ].map((f) => (
          <button
            key={f.value}
            onClick={() => setStockFilter(f.value)}
            className={`shrink-0 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              stockFilter === f.value
                ? f.value === "out"
                  ? "bg-red-600 text-white"
                  : f.value === "low"
                  ? "bg-amber-500 text-white"
                  : "bg-blue-600 text-white"
                : "bg-zinc-100 text-zinc-600 active:bg-zinc-200"
            }`}
          >
            {f.value === "out" && <AlertTriangle className="h-3 w-3 inline mr-1" />}
            {f.label}
            <span className="ml-1 opacity-75">({f.count})</span>
          </button>
        ))}
      </div>

      {showForm && (
        <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-800">
              {editId ? "Edit Produk" : "Tambah Produk Baru"}
            </h3>
            <button onClick={resetForm} className="text-zinc-400">
              <X className="h-4 w-4" />
            </button>
          </div>

          <input
            type="text"
            placeholder="Nama Barang *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            placeholder="Barcode (opsional)"
            value={form.barcode}
            onChange={(e) => setForm({ ...form, barcode: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Harga Modal *</label>
              <input
                type="number"
                placeholder="0"
                value={form.buyPrice}
                onChange={(e) => setForm({ ...form, buyPrice: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Harga Jual *</label>
              <input
                type="number"
                placeholder="0"
                value={form.sellPrice}
                onChange={(e) => setForm({ ...form, sellPrice: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Stok Awal</label>
              <input
                type="number"
                placeholder="0"
                value={form.currentStock}
                onChange={(e) => setForm({ ...form, currentStock: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Batas Min. Stok</label>
              <input
                type="number"
                placeholder="5"
                value={form.minStockAlert}
                onChange={(e) => setForm({ ...form, minStockAlert: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-zinc-500 mb-2 block">Pilih Ikon / Gambar</label>
            <div className="flex flex-wrap gap-2">
              {emojiPool.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setForm({ ...form, image: emoji })}
                  className={`w-10 h-10 text-xl flex items-center justify-center rounded-xl border ${
                    form.image === emoji 
                      ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500 ring-opacity-50" 
                      : "border-zinc-200 bg-white"
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={!form.name || !form.buyPrice || !form.sellPrice}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl active:bg-blue-700 disabled:opacity-40"
          >
            <Save className="h-4 w-4" />
            {editId ? "Simpan Perubahan" : "Simpan Produk"}
          </button>
        </div>
      )}

      <div className="space-y-2">
        {filtered.map((product) => {
          const lowStock = product.currentStock <= product.minStockAlert;
          const outOfStock = product.currentStock <= 0;

          return (
            <div
              key={product.id}
              className="flex items-center gap-3 p-3 rounded-xl bg-white border border-zinc-100"
            >
              <span className="text-2xl">{product.image}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-zinc-800 truncate">{product.name}</p>
                <p className="text-xs text-zinc-500">
                  Beli: {formatCurrency(product.buyPrice)} · Jual: {formatCurrency(product.sellPrice)}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className={`text-xs font-medium ${
                      outOfStock ? "text-red-500" : lowStock ? "text-amber-500" : "text-zinc-500"
                    }`}
                  >
                    Stok: {product.currentStock}
                  </span>
                  {product.currentStock <= product.minStockAlert && (
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      outOfStock ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600"
                    }`}>
                      {outOfStock ? "Habis" : "Menipis"}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => handleEdit(product)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 active:bg-blue-50 active:text-blue-600">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => handleDelete(product.id)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-zinc-100 text-zinc-500 active:bg-red-50 active:text-red-600">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && !loading && (
        <p className="text-center text-sm text-zinc-500 py-8">
          {stockFilter === "out" ? "Tidak ada produk yang habis" : stockFilter === "low" ? "Tidak ada produk dengan stok menipis" : "Tidak ada produk"}
        </p>
      )}
    </div>
  );
}
