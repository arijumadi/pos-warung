"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  ShoppingCart,
  ArrowDownToLine,
  Package,
  ReceiptText,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Beranda", icon: LayoutDashboard },
  { href: "/kasir", label: "Kasir", icon: ShoppingCart },
  { href: "/belanja", label: "Pembelian", icon: ArrowDownToLine },
  { href: "/produk", label: "Produk", icon: Package },
  { href: "/laporan", label: "Laporan", icon: ReceiptText },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-zinc-200 safe-area-bottom">
      <div className="mx-auto max-w-lg flex items-center justify-around h-16">
        {navItems.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 w-full h-full text-xs font-medium transition-colors",
                active
                  ? "text-blue-600"
                  : "text-zinc-500 hover:text-zinc-600"
              )}
            >
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
