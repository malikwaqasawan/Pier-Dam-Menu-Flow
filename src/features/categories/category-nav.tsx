"use client";

import type { CategoryDto } from "@/types/dto";
import { cn } from "@/lib/utils";

interface CategoryNavProps {
  categories: CategoryDto[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export function CategoryNav({
  categories,
  selectedId,
  onSelect,
}: CategoryNavProps) {
  const pills = [{ id: null, name: "All" }, ...categories];

  return (
    <nav aria-label="Menu categories" className="space-y-2">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Categories
      </p>
      <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
        {pills.map((cat) => {
          const active = selectedId === cat.id;
          const unavailable = cat.id !== null && !cat.isAvailableNow;
          return (
            <button
              key={cat.id ?? "all"}
              type="button"
              onClick={() => onSelect(cat.id)}
              aria-current={active ? "true" : undefined}
              className={cn(
                "rounded-full px-3 py-1.5 text-left text-sm transition-colors lg:w-full lg:rounded-lg lg:px-3 lg:py-2",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted/60 text-foreground hover:bg-muted",
                unavailable && !active && "opacity-60",
              )}
            >
              <span className="font-medium">{cat.name}</span>
              {unavailable && cat.scheduleLabel && (
                <span className="mt-0.5 block text-[10px] leading-tight opacity-80">
                  {cat.scheduleLabel}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
