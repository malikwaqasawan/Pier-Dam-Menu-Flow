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
      disabled={false}
      className={cn(
        "group flex w-full flex-col overflow-hidden rounded-xl border border-border bg-card text-left shadow-sm transition-all hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        disabled && "opacity-70",
      )}
      aria-label={`View details for ${item.name}`}
    >
      <div className="relative aspect-[4/3] w-full bg-muted">
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt=""
            fill
            className={cn(
              "object-cover transition-transform group-hover:scale-[1.02]",
              disabled && "grayscale-[30%]",
            )}
            sizes="(max-width: 640px) 50vw, 240px"
            unoptimized
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
            No photo
          </div>
        )}
        {disabled && (
          <Badge
            variant="secondary"
            className="absolute left-2 top-2 text-[10px]"
          >
            Unavailable
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-1 font-medium leading-snug">{item.name}</h3>
        {item.description && (
          <p className="line-clamp-2 text-xs text-muted-foreground">
            {item.description}
          </p>
        )}
        <p className="mt-auto text-sm font-semibold">
          {formatMoneyOrFallback(item.displayPrice)}
        </p>
        {disabled && item.scheduleLabel && (
          <p className="text-[10px] text-muted-foreground">{item.scheduleLabel}</p>
        )}
      </div>
    </button>
  );
}
