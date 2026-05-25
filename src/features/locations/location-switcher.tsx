"use client";

import { useQuery } from "@tanstack/react-query";
import { MapPin, RefreshCw } from "lucide-react";
import { fetchLocations } from "@/lib/api/client";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface LocationSwitcherProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
  hydrated: boolean;
}

export function LocationSwitcher({
  selectedId,
  onSelect,
  hydrated,
}: LocationSwitcherProps) {
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["locations"],
    queryFn: fetchLocations,
    staleTime: 30 * 60_000,
  });

  if (!hydrated || isLoading) {
    return (
      <div className="space-y-2" aria-busy="true" aria-label="Loading locations">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load locations</AlertTitle>
        <AlertDescription>
          {error instanceof Error ? error.message : "Unknown error"}
        </AlertDescription>
        <Button
          variant="outline"
          size="sm"
          className="mt-2"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          <RefreshCw className={cn("mr-2 size-4", isFetching && "animate-spin")} />
          Retry
        </Button>
      </Alert>
    );
  }

  if (!data?.length) {
    return (
      <Alert>
        <AlertTitle>No locations</AlertTitle>
        <AlertDescription>
          Add active locations in your Square sandbox dashboard.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-2">
      <label
        htmlFor="location-select"
        className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground"
      >
        <MapPin className="size-3.5" aria-hidden />
        Location
      </label>
      <select
        id="location-select"
        value={selectedId ?? ""}
        onChange={(e) => onSelect(e.target.value)}
        className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Select location"
      >
        <option value="" disabled>
          Choose a location
        </option>
        {data.map((loc) => (
          <option key={loc.id} value={loc.id}>
            {loc.name}
          </option>
        ))}
      </select>
    </div>
  );
}
