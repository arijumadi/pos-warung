"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api-client";
import { useCartStore } from "@/store/useCartStore";
import type { Product } from "@/lib/mock-data";
import ProductCard from "@/components/ProductCard";
import Numpad from "@/components/Numpad";
import { formatCurrency } from "@/lib/utils";
import { Search, X, ShoppingCart, Wallet, CheckCircle, Trash2, Plus, Minus } from "lucide-react";

export default function KasirPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [showCartDetail, setShowCartDetail] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [change, setChange] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);

  const cart = useCartStore();

  const fetchProducts = useCallback(async () => {
    try {
      const data = await api.products.list();
      setProducts(data);
    } catch (e) {
      console.error("Gagal memuat produk:", e);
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

  const cartTotal = cart.items.reduce(
    (sum, item) => sum + item.sellPrice * item.quantity,
    0
  );

  useEffect(() => {
    if (paymentAmount) {
      setChange(Math.max(0, parseInt(paymentAmount || "0") - cartTotal));
    } else {
      setChange(0);
    }
  }, [paymentAmount, cartTotal]);

  function openCheckout() {
    if (cart.items.length === 0) return;
    setLastError(null);
    setShowCartDetail(false);
    setShowCheckout(true);
    setPaymentAmount("");
    setChange(0);
  }

  function closeCheckout() {
    setShowCheckout(false);
    setPaymentAmount("");
    setLastError(null);
  }

  async function handleComplete() {
    const payment = parseInt(paymentAmount || "0");
    if (payment < cartTotal) return;

    setSubmitting(true);
    setLastError(null);
    try {
      await api.transactions.create({
        transactionType: "OUT",
        items: cart.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          pricePerUnit: item.sellPrice,
        })),
      });

      cart.clearCart();
      setShowCheckout(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2500);
      fetchProducts();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Gagal menyimpan transaksi";
      console.error("Transaksi gagal:", msg);
      setLastError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-zinc-900">Kasir</h1>
          <p className="text-sm text-zinc-600">Catat penjualan</p>
        </div>
        <button
          onClick={openCheckout}
          disabled={cart.items.length === 0}
          className="relative flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl active:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ShoppingCart className="h-4 w-4" />
          Bayar
          {cart.items.length > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
              {cart.items.reduce((s, i) => s + i.quantity, 0)}
            </span>
          )}
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
        <input
          type="text"
          placeholder="Cari barang atau scan barcode..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {search && (
          <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-3 gap-2">
        {filteredProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            selected={cart.items.some((i) => i.productId === product.id)}
            onClick={() => cart.addItem(product.id, product.name, product.sellPrice)}
          />
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <p className="text-center text-sm text-zinc-500 py-8">Barang tidak ditemukan</p>
      )}

      {/* Cart & Pay Button */}
      {cart.items.length > 0 && (
        <div className="fixed bottom-16 left-0 right-0 z-40 bg-white border-t border-zinc-200 px-4 py-3 safe-area-bottom">
          <div className="mx-auto max-w-lg flex items-center gap-3">
            <div 
              className="flex-1 min-w-0 cursor-pointer p-1 active:bg-zinc-50 rounded-lg"
              onClick={() => setShowCartDetail(true)}
            >
              <p className="text-sm font-semibold text-zinc-900 truncate">
                {cart.items.length} item — {formatCurrency(cartTotal)}
              </p>
              <p className="text-xs text-blue-600 font-medium">
                Lihat & Edit Pesanan
              </p>
            </div>
            <button
              onClick={openCheckout}
              className="shrink-0 px-6 py-3 bg-blue-600 text-white text-sm font-semibold rounded-xl active:bg-blue-700"
            >
              Bayar
            </button>
          </div>
        </div>
      )}

      {/* Cart Detail Modal */}
      {showCartDetail && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex flex-col justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCartDetail(false);
          }}
        >
          <div
            className="bg-white w-full rounded-t-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom"
            style={{ maxHeight: '80dvh' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 pb-3 shrink-0 flex items-center justify-between border-b border-zinc-100 bg-white">
              <div>
                <h2 className="text-lg font-bold text-zinc-900">Pesanan Saat Ini</h2>
                <p className="text-sm text-zinc-500">{cart.items.length} item dipilih</p>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => cart.clearCart()}
                  className="px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 rounded-lg active:bg-red-100"
                >
                  Kosongkan
                </button>
                <button onClick={() => setShowCartDetail(false)} className="p-1.5 text-zinc-400 active:text-zinc-600 rounded-full active:bg-zinc-100">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="p-5 overflow-y-auto flex-1 min-h-0 bg-white">
              <div className="space-y-4">
                {cart.items.length === 0 ? (
                  <p className="text-center text-sm text-zinc-500 py-8">Keranjang kosong</p>
                ) : (
                  cart.items.map((item) => (
                    <div key={item.productId} className="flex items-center justify-between gap-3 p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-zinc-900 truncate">{item.productName}</p>
                        <p className="text-xs text-zinc-500">{formatCurrency(item.sellPrice)} / item</p>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <div className="flex items-center bg-white border border-zinc-200 rounded-lg overflow-hidden">
                          <button
                            onClick={() => cart.updateQuantity(item.productId, item.quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center text-zinc-600 active:bg-zinc-100"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center text-sm font-semibold text-zinc-900">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => cart.updateQuantity(item.productId, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center text-zinc-600 active:bg-zinc-100"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <button
                          onClick={() => cart.removeItem(item.productId)}
                          className="p-2 text-red-500 bg-red-50 rounded-lg active:bg-red-100"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {cart.items.length > 0 && (
              <div className="p-5 bg-white border-t border-zinc-100 shrink-0 pb-[80px]">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-medium text-zinc-600">Total Belanja</span>
                  <span className="font-bold text-xl text-zinc-900">{formatCurrency(cartTotal)}</span>
                </div>
                <button
                  onClick={openCheckout}
                  className="w-full py-4 bg-blue-600 text-white text-sm font-bold rounded-xl active:bg-blue-700 flex items-center justify-center gap-2 shadow-md"
                >
                  <ShoppingCart className="h-5 w-5" />
                  Lanjut Pembayaran
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {showCheckout && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex flex-col justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeCheckout();
          }}
        >
          <div
            className="bg-white w-full rounded-t-2xl flex flex-col animate-in slide-in-from-bottom"
            style={{ maxHeight: '90dvh' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-5 pb-3 shrink-0 flex items-center justify-between border-b border-zinc-100">
              <h2 className="text-lg font-bold text-zinc-900">Pembayaran</h2>
              <button onClick={closeCheckout} className="text-zinc-400 active:text-zinc-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-5 overflow-y-auto">
              {/* Cart Items Summary */}
              <div className="mb-4 space-y-1 bg-zinc-50 rounded-xl p-3">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-600">Total Belanja</span>
                  <span className="font-bold text-zinc-900 tabular-nums">
                    {formatCurrency(cartTotal)}
                  </span>
                </div>
                <div className="text-xs text-zinc-500 mt-1">
                  {cart.items.map((item) => (
                    <span key={item.productId} className="mr-2">
                      {item.productName} x{item.quantity}
                    </span>
                  ))}
                </div>
              </div>

              {/* Payment Amount Input */}
              <div className="mb-4">
                <label className="text-xs text-zinc-500 mb-1 block">Uang Diterima</label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={paymentAmount}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/\D/g, "").slice(0, 10);
                    setPaymentAmount(cleaned);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (parseInt(paymentAmount || "0") >= cartTotal) {
                        handleComplete();
                      }
                    }
                  }}
                  placeholder="0"
                  className="w-full px-4 py-3 text-xl font-bold text-center text-blue-600 rounded-xl border-2 border-zinc-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 tabular-nums"
                  autoFocus
                />
              </div>

              {change > 0 && parseInt(paymentAmount || "0") >= cartTotal && (
                <div className="flex justify-between text-sm p-2 bg-emerald-50 rounded-lg mb-4">
                  <span className="text-emerald-700 font-medium">Kembalian</span>
                  <span className="font-bold text-emerald-700 tabular-nums">
                    {formatCurrency(change)}
                  </span>
                </div>
              )}

              {/* Action Buttons MOVED HERE - Always directly below the input so they scroll with it */}
              <div className="flex gap-2 mb-6">
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    setPaymentAmount(cartTotal.toString());
                  }}
                  className="flex-1 py-3.5 bg-zinc-100 text-zinc-700 text-sm font-semibold rounded-xl active:bg-zinc-200 flex items-center justify-center gap-1.5 touch-manipulation"
                >
                  <Wallet className="h-4 w-4" />
                  Pas {formatCurrency(cartTotal)}
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    handleComplete();
                  }}
                  disabled={
                    parseInt(paymentAmount || "0") < cartTotal ||
                    cartTotal === 0 ||
                    submitting
                  }
                  className="flex-1 py-3.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl active:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 touch-manipulation"
                >
                  {submitting ? (
                    "Menyimpan..."
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      Selesai
                    </>
                  )}
                </button>
              </div>

              {/* Error */}
              {lastError && (
                <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-xl">
                  <p className="text-xs font-medium text-red-600">{lastError}</p>
                </div>
              )}

              {/* Numpad at the very bottom */}
              <div className="mb-8 pb-10">
                <Numpad value={paymentAmount} onChange={setPaymentAmount} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Toast */}
      {showSuccess && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] bg-emerald-600 text-white px-6 py-3 rounded-xl shadow-lg text-sm font-semibold animate-in slide-in-from-top">
          Transaksi berhasil!
        </div>
      )}
    </div>
  );
}
