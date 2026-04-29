"use client";

import { cn } from "@/lib/utils";
import { Delete } from "lucide-react";

interface NumpadProps {
  value: string;
  onChange: (value: string) => void;
}

const keys = [
  "1", "2", "3",
  "4", "5", "6",
  "7", "8", "9",
  "000", "0", "backspace",
];

export default function Numpad({ value, onChange }: NumpadProps) {
  function handleKey(key: string) {
    if (key === "backspace") {
      onChange(value.slice(0, -1));
    } else {
      const newVal = value + key;
      if (newVal.length <= 10 && parseInt(newVal) <= 9999999999) {
        onChange(newVal);
      }
    }
  }

  return (
    <div className="grid grid-cols-3 gap-2 touch-manipulation select-none">
      {keys.map((key) => (
        <button
          key={key}
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            handleKey(key);
          }}
          className={cn(
            "h-14 text-lg font-semibold rounded-xl transition-colors active:scale-95 touch-manipulation",
            key === "backspace"
              ? "bg-zinc-100 text-zinc-500 hover:bg-zinc-200 flex items-center justify-center"
              : "bg-white border border-zinc-200 text-zinc-800 hover:bg-zinc-50"
          )}
        >
          {key === "backspace" ? <Delete className="h-5 w-5" /> : key}
        </button>
      ))}
    </div>
  );
}
