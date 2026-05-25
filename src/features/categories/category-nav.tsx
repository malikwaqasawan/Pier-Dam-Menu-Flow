"use client";

import type { CategoryDto } from "@/types/dto";
import { SectionLabel } from "@/components/ui/section-label";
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
    <nav aria-label="Menu categories" className="space-y-3">
      <SectionLabel>Categories</SectionLabel>
      {/* Mobile: horizontal scroll; desktop: vertical stack */}
      <div
        className={cn(
          "flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] lg:flex-col lg:overflow-visible lg:pb-0",
          "[&::-webkit-scrollbar]:hidden",
        )}
      >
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
                "flex min-h-11 shrink-0 flex-col justify-center rounded-lg px-3.5 py-2 text-left text-sm transition-colors lg:min-h-0 lg:w-full lg:py-2.5",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-card text-foreground ring-1 ring-border hover:bg-muted/80",
                unavailable && !active && "opacity-70",
              )}
            >
              <span
                className="line-clamp-2 font-medium leading-snug"
                title={cat.name}
              >
                {cat.name}
              </span>
              {unavailable && cat.scheduleLabel && (
                <span
                  className={cn(
                    "mt-1 block text-[11px] leading-tight",
                    active ? "text-primary-foreground/80" : "text-muted-foreground",
                  )}
                >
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
