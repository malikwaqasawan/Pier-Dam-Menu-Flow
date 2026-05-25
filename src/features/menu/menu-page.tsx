"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchLocations } from "@/lib/api/client";
import { LocationSwitcher } from "@/features/locations/location-switcher";
import {
  MenuBrowser,
  MenuBrowserSkeleton,
} from "@/features/menu/menu-browser";
import { useSelectedLocation } from "@/hooks/use-selected-location";

export function MenuPage() {
  const { locationId, setLocationId, hydrated } = useSelectedLocation();
  const { data: locations, isLoading: locationsLoading } = useQuery({
    queryKey: ["locations"],
    queryFn: fetchLocations,
    staleTime: 30 * 60_000,
  });

  const awaitingLocation =
    !hydrated ||
    (!locationId &&
      (locationsLoading || Boolean(locations?.length)));

  useEffect(() => {
    if (!hydrated || locationId || !locations?.length) return;
    setLocationId(locations[0].id);
  }, [hydrated, locationId, locations, setLocationId]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-6 sm:px-6 lg:pt-10">
      <header className="border-b border-border pb-6 sm:pb-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
              Per Diem
            </p>
            <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Menu
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Browse items available at each location, with schedule-aware
              availability.
            </p>
          </div>
          <div className="w-full shrink-0 md:w-72">
            <LocationSwitcher
              selectedId={locationId}
              onSelect={setLocationId}
              hydrated={hydrated}
            />
          </div>
        </div>
      </header>

      <main className="mt-8">
        {awaitingLocation ? (
          <MenuBrowserSkeleton />
        ) : !locationId ? (
          <p className="text-sm text-muted-foreground">
            Select a location to view the menu.
          </p>
        ) : (
          <MenuBrowser locationId={locationId} />
        )}
      </main>
    </div>
  );
}
