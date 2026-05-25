"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw, Search } from "lucide-react";
import { fetchCatalog } from "@/lib/api/client";
import type { MenuItemDto } from "@/types/dto";
import { CategoryNav } from "@/features/categories/category-nav";
import { ItemDetailSheet } from "@/features/menu/item-detail-sheet";
import { MenuItemCard } from "@/features/menu/menu-item-card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface MenuBrowserProps {
  locationId: string;
}

function ItemCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-2.5 p-4">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-5 w-1/3" />
      </div>
    </div>
  );
}

export function MenuBrowserSkeleton() {
  return (
    <div
      className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-10"
      aria-busy="true"
      aria-label="Loading menu"
    >
      <aside className="w-full shrink-0 lg:w-56 xl:w-60">
        <div className="hidden space-y-3 lg:block">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      </aside>
      <div className="min-w-0 flex-1 space-y-5">
        <Skeleton className="h-11 w-full max-w-sm rounded-lg" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <ItemCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

function MenuToolbar({
  search,
  onSearchChange,
  hideUnavailable,
  onHideUnavailableChange,
  itemCount,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  hideUnavailable: boolean;
  onHideUnavailableChange: (value: boolean) => void;
  itemCount: number;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center lg:grid-cols-[minmax(0,280px)_auto_auto]">
      <div className="relative min-w-0 sm:col-span-1">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <input
          type="search"
          placeholder="Search menu..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="h-11 w-full rounded-lg border border-border bg-card py-0 pl-10 pr-3 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          aria-label="Search menu items"
        />
      </div>
      <label className="flex h-11 cursor-pointer items-center gap-2.5 text-sm text-muted-foreground">
        <input
          type="checkbox"
          checked={hideUnavailable}
          onChange={(e) => onHideUnavailableChange(e.target.checked)}
          className="size-4 shrink-0 rounded border-border text-primary focus-visible:ring-2 focus-visible:ring-ring"
        />
        <span className="whitespace-nowrap">Hide unavailable</span>
      </label>
      <p className="text-right text-xs tabular-nums text-muted-foreground sm:text-left">
        {itemCount} {itemCount === 1 ? "item" : "items"}
      </p>
    </div>
  );
}

export function MenuBrowser({ locationId }: MenuBrowserProps) {
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<MenuItemDto | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [hideUnavailable, setHideUnavailable] = useState(false);

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["catalog", locationId],
    queryFn: () => fetchCatalog(locationId),
    enabled: Boolean(locationId),
    staleTime: 5 * 60_000,
  });

  const filteredItems = useMemo(() => {
    if (!data?.items) return [];
    let items = data.items;

    if (categoryId) {
      items = items.filter((i) => i.categoryIds.includes(categoryId));
    }

    if (hideUnavailable) {
      items = items.filter((i) => i.isOrderable);
    }

    const q = search.trim().toLowerCase();
    if (q) {
      items = items.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          (i.description?.toLowerCase().includes(q) ?? false),
      );
    }

    return items;
  }, [data?.items, categoryId, hideUnavailable, search]);

  const handleSelectItem = (item: MenuItemDto) => {
    setSelectedItem(item);
    setSheetOpen(true);
  };

  if (isLoading) {
    return <MenuBrowserSkeleton />;
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load menu</AlertTitle>
        <AlertDescription>
          {error instanceof Error ? error.message : "Unknown error"}
        </AlertDescription>
        <Button
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          <RefreshCw
            className={cn("mr-2 size-4", isFetching && "animate-spin")}
          />
          Retry
        </Button>
      </Alert>
    );
  }

  if (!data) return null;

  return (
    <>
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-10">
        <aside className="w-full shrink-0 lg:sticky lg:top-8 lg:w-56 xl:w-60">
          <CategoryNav
            categories={data.categories}
            selectedId={categoryId}
            onSelect={setCategoryId}
          />
        </aside>

        <div className="min-w-0 flex-1 space-y-5">
          <MenuToolbar
            search={search}
            onSearchChange={setSearch}
            hideUnavailable={hideUnavailable}
            onHideUnavailableChange={setHideUnavailable}
            itemCount={filteredItems.length}
          />

          {filteredItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
              <p className="font-medium text-foreground">No items to show</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {search
                  ? "Try a different search term."
                  : "This category has no items at this location."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredItems.map((item) => (
                <MenuItemCard
                  key={item.id}
                  item={item}
                  onSelect={handleSelectItem}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <ItemDetailSheet
        item={selectedItem}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </>
  );
}
