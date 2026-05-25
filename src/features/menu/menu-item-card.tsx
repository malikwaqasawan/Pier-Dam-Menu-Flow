"use client";

import Image from "next/image";
import type { MenuItemDto } from "@/types/dto";
import { formatMoneyOrFallback } from "@/lib/formatting/currency";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface MenuItemCardProps {
  item: MenuItemDto;
  onSelect: (item: MenuItemDto) => void;
}

export function MenuItemCard({ item, onSelect }: MenuItemCardProps) {
  const disabled = !item.isOrderable;

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className={cn(
        "group flex h-full w-full min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        disabled && "opacity-80",
      )}
      aria-label={`View details for ${item.name}`}
    >
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-muted">
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt=""
            fill
            className={cn(
              "object-cover transition-transform duration-200 group-hover:scale-[1.02]",
              disabled && "grayscale-[25%]",
            )}
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 320px"
            unoptimized
          />
        ) : (
          <div className="flex h-full min-h-[120px] items-center justify-center text-xs font-medium text-muted-foreground">
            No photo
          </div>
        )}
        {disabled && (
          <Badge
            variant="secondary"
            className="absolute left-2.5 top-2.5 border-0 bg-background/90 text-[10px] font-semibold shadow-sm backdrop-blur-sm"
          >
            Unavailable
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-foreground">
          {item.name}
        </h3>
        {item.description && (
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {item.description}
          </p>
        )}
        <div className="mt-auto space-y-1 pt-2">
          <p className="text-base font-semibold tabular-nums tracking-tight text-foreground">
            {formatMoneyOrFallback(item.displayPrice)}
          </p>
          {disabled && item.scheduleLabel && (
            <p className="text-[11px] leading-tight text-muted-foreground">
              {item.scheduleLabel}
            </p>
          )}
        </div>
      </div>
    </button>
  );
}
