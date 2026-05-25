"use client";

import Image from "next/image";
import type { MenuItemDto } from "@/types/dto";
import { formatMoneyOrFallback } from "@/lib/formatting/currency";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-md">
        {item ? (
          <>
            <SheetHeader className="border-b border-border px-5 py-4 pr-14">
              <SheetTitle className="font-heading text-xl leading-tight">
                {item.name}
              </SheetTitle>
              <SheetDescription className="sr-only">
                Item details for {item.name}
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-5 px-5 py-5">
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
                  <div className="flex h-full min-h-[200px] items-center justify-center text-sm text-muted-foreground">
                    No image
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <p className="text-2xl font-semibold tabular-nums tracking-tight">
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

              <Separator />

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
                  <h3 className="mb-3 text-sm font-semibold text-foreground">
                    Variations
                  </h3>
                  <ul className="divide-y divide-border rounded-lg border border-border">
                    {item.variations.map((v) => (
                      <li
                        key={v.id}
                        className="flex items-center justify-between gap-4 px-3 py-2.5 text-sm"
                      >
                        <span className="text-foreground">{v.name}</span>
                        <span className="shrink-0 font-medium tabular-nums text-foreground">
                          {formatMoneyOrFallback(v.price)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
