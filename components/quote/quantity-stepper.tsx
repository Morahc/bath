"use client";

import { Minus, Plus, Trash2 } from "lucide-react";

import { cn } from "@/lib/utils";

type Props = {
  value: number;
  onChange: (value: number) => void;
  label: string;
  // Smaller on phones, full size from sm up. Used on product cards.
  compact?: boolean;
  className?: string;
};

const MAX = 999;

export default function QuantityStepper({ value, onChange, label, compact, className }: Props) {
  const control = cn(
    "grid place-items-center size-9 rounded-full text-verde transition-colors hover:bg-verde/8 outline-none focus-visible:ring-2 focus-visible:ring-brass",
    compact && "size-7 sm:size-9",
  );
  const icon = compact ? "size-3 sm:size-3.5" : "size-3.5";

  return (
    <div
      className={cn(
        "inline-flex items-center h-10 rounded-full border border-verde/25 bg-white px-0.5",
        compact && "h-8 sm:h-10",
        className,
      )}
    >
      <button
        type="button"
        className={control}
        onClick={() => onChange(value - 1)}
        aria-label={value === 1 ? `Remove ${label} from quote list` : `Decrease quantity of ${label}`}
      >
        {value === 1 ? <Trash2 className={icon} /> : <Minus className={icon} />}
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX}
        value={value}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => {
          const next = parseInt(e.target.value, 10);
          if (!Number.isNaN(next)) onChange(Math.min(Math.max(next, 1), MAX));
        }}
        aria-label={`Quantity of ${label}`}
        className={cn(
          "w-9 bg-transparent text-center text-sm font-medium tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
          compact && "w-7 text-xs sm:w-9 sm:text-sm",
        )}
      />
      <button
        type="button"
        className={control}
        onClick={() => onChange(Math.min(value + 1, MAX))}
        aria-label={`Increase quantity of ${label}`}
      >
        <Plus className={icon} />
      </button>
    </div>
  );
}
