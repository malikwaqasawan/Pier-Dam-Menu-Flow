"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchLocations } from "@/lib/api/client";
import { LocationSwitcher } from "@/features/locations/location-switcher";
import { MenuBrowser } from "@/features/menu/menu-browser";
import { useSelectedLocation } from "@/hooks/use-selected-location";

export function MenuPage() {
  const { locationId, setLocationId, hydrated } = useSelectedLocation();
  const { data: locations } = useQuery({
    queryKey: ["locations"],
    queryFn: fetchLocations,
    staleTime: 30 * 60_000,
  });

  useEffect(() => {
    if (!hydrated || locationId || !locations?.length) return;
    setLocationId(locations[0].id);
  }, [hydrated, locationId, locations, setLocationId]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
      <header className="mb-8 border-b border-border pb-6">
        <p className="text-xs font-medium uppercase tracking-widest text-[#8b5a3c]">
          Per Diem
        </p>
        <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          Menu
        </h1>
        <p className="mt-2 max-w-lg text-sm text-muted-foreground">
          Browse items available at each location, with schedule-aware availability.
        </p>
        <div className="mt-6 max-w-md">
          <LocationSwitcher
            selectedId={locationId}
            onSelect={setLocationId}
            hydrated={hydrated}
          />
        </div>
      </header>

      <main>
        {!locationId ? (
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
