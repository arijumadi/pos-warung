import type { Product } from "@/lib/mock-data";
import { cn, formatCurrency } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  selected?: boolean;
  onClick: () => void;
}

export default function ProductCard({ product, selected, onClick }: ProductCardProps) {
  const lowStock = product.currentStock <= product.minStockAlert;
  const outOfStock = product.currentStock <= 0;

  return (
    <button
      onClick={onClick}
      disabled={outOfStock}
      className={cn(
        "relative flex flex-col items-center gap-1 p-3 rounded-xl border transition-all active:scale-95",
        selected
          ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500"
          : "border-zinc-200 bg-white hover:border-zinc-300",
        outOfStock && "opacity-40 border-zinc-100"
      )}
    >
      <span className="text-3xl">{product.image}</span>
      <span className="text-xs font-medium text-zinc-800 text-center leading-tight line-clamp-2">
        {product.name}
      </span>
      <span className="text-xs font-semibold text-blue-600">
        {formatCurrency(product.sellPrice)}
      </span>
      {lowStock && !outOfStock && (
        <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
          {product.currentStock}
        </span>
      )}
      {outOfStock && (
        <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
          Habis
        </span>
      )}
    </button>
  );
}
