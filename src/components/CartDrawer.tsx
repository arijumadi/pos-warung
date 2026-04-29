import { formatCurrency } from "@/lib/utils";
import type { CartItem } from "@/store/useCartStore";
import { Minus, Plus, Trash2 } from "lucide-react";

interface CartDrawerProps {
  items: CartItem[];
  total: number;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
  onCheckout: () => void;
}

export default function CartDrawer({
  items,
  total,
  onUpdateQuantity,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  if (items.length === 0) {
    return (
      <div className="p-4 text-center text-zinc-500 text-sm">
        Keranjang kosong — ketuk produk untuk menambah
      </div>
    );
  }

  return (
    <div className="flex flex-col max-h-64">
      <ul className="flex-1 overflow-auto divide-y divide-zinc-100">
        {items.map((item) => (
          <li
            key={item.productId}
            className="flex items-center gap-2 py-2 px-1"
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-zinc-800 truncate">
                {item.productName}
              </p>
              <p className="text-xs text-zinc-600">
                {formatCurrency(item.sellPrice)}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() =>
                  onUpdateQuantity(item.productId, item.quantity - 1)
                }
                className="w-7 h-7 flex items-center justify-center rounded-md bg-zinc-100 text-zinc-600 active:bg-zinc-200"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="w-7 text-center text-sm font-semibold tabular-nums">
                {item.quantity}
              </span>
              <button
                onClick={() =>
                  onUpdateQuantity(item.productId, item.quantity + 1)
                }
                className="w-7 h-7 flex items-center justify-center rounded-md bg-zinc-100 text-zinc-600 active:bg-zinc-200"
              >
                <Plus className="h-3 w-3" />
              </button>
              <button
                onClick={() => onRemove(item.productId)}
                className="w-7 h-7 flex items-center justify-center rounded-md text-red-400 active:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between pt-3 mt-1 border-t border-zinc-200">
        <span className="text-sm font-medium text-zinc-600">Total</span>
        <span className="text-lg font-bold text-zinc-900 tabular-nums">
          {formatCurrency(total)}
        </span>
      </div>
    </div>
  );
}
