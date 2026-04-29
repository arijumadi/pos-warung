import { cn } from "@/lib/utils";

interface SummaryCardProps {
  title: string;
  amount: number;
  variant: "income" | "expense";
}

export default function SummaryCard({ title, amount, variant }: SummaryCardProps) {
  return (
    <div
      className={cn(
        "flex-1 p-4 rounded-xl border",
        variant === "income"
          ? "bg-emerald-50 border-emerald-200"
          : "bg-rose-50 border-rose-200"
      )}
    >
      <p
        className={cn(
          "text-xs font-medium mb-1",
          variant === "income" ? "text-emerald-600" : "text-rose-600"
        )}
      >
        {title}
      </p>
      <p
        className={cn(
          "text-lg font-bold tabular-nums",
          variant === "income" ? "text-emerald-800" : "text-rose-800"
        )}
      >
        Rp {amount.toLocaleString("id-ID")}
      </p>
    </div>
  );
}
