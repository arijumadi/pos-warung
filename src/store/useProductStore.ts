import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product, Transaction } from "@/lib/mock-data";
import { products as initialProducts, transactions as initialTransactions } from "@/lib/mock-data";

interface ProductStore {
  products: Product[];
  transactions: Transaction[];
  setProducts: (products: Product[]) => void;
  addProduct: (product: Product) => void;
  updateProduct: (id: string, data: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addTransaction: (tx: Transaction) => void;
  loadInitialData: () => void;
}

export const useProductStore = create<ProductStore>()(
  persist(
    (set, get) => ({
      products: initialProducts,
      transactions: initialTransactions,
      setProducts: (products) => set({ products }),
      addProduct: (product) => {
        set((s) => ({ products: [...s.products, product] }));
      },
      updateProduct: (id, data) => {
        set((s) => ({
          products: s.products.map((p) => (p.id === id ? { ...p, ...data } : p)),
        }));
      },
      deleteProduct: (id) => {
        set((s) => ({ products: s.products.filter((p) => p.id !== id) }));
      },
      addTransaction: (tx) => {
        set((s) => ({ transactions: [tx, ...s.transactions] }));
        if (tx.transactionType === "OUT") {
          set((s) => ({
            products: s.products.map((p) => {
              const item = tx.items.find((i) => i.productId === p.id);
              return item
                ? { ...p, currentStock: p.currentStock - item.quantity }
                : p;
            }),
          }));
        } else if (tx.transactionType === "IN") {
          set((s) => ({
            products: s.products.map((p) => {
              const item = tx.items.find((i) => i.productId === p.id);
              return item
                ? { ...p, currentStock: p.currentStock + item.quantity }
                : p;
            }),
          }));
        }
      },
      loadInitialData: () => {
        set({ products: initialProducts, transactions: initialTransactions });
      },
    }),
    { name: "pos-product-store" }
  )
);
