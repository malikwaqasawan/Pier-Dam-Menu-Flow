"use client";

import Image from "next/image";
import type { MenuItemDto } from "@/types/dto";
import { formatMoneyOrFallback } from "@/lib/formatting/currency";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface ItemDetailSheetProps {
  item: MenuItemDto | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ItemDetailSheet({
  item,
  open,
  onOpenChange,
}: ItemDetailSheetProps) {
  if (!item) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{item.name}</SheetTitle>
          <SheetDescription className="sr-only">
            Item details for {item.name}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-4 space-y-4">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-muted">
            {item.imageUrl ? (
              <Image
                src={item.imageUrl}
                alt={item.name}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, 400px"
                unoptimized
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No image
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xl font-semibold">
              {formatMoneyOrFallback(item.displayPrice)}
            </p>
            {!item.isOrderable && (
              <Badge variant="secondary">Not available now</Badge>
            )}
          </div>

          {!item.isOrderable && item.scheduleLabel && (
            <p className="text-sm text-muted-foreground">
              Available {item.scheduleLabel}
            </p>
          )}

          {item.description ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {item.description}
            </p>
          ) : (
            <p className="text-sm italic text-muted-foreground">
              No description provided.
            </p>
          )}

          {item.variations.length > 1 && (
            <div>
              <h3 className="mb-2 text-sm font-medium">Variations</h3>
              <ul className="space-y-1 text-sm text-muted-foreground">
                {item.variations.map((v) => (
                  <li key={v.id} className="flex justify-between gap-2">
                    <span>{v.name}</span>
                    <span>{formatMoneyOrFallback(v.price)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
