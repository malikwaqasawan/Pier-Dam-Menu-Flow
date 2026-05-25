"use client";

import { useQuery } from "@tanstack/react-query";
import { MapPin, RefreshCw } from "lucide-react";
import { fetchLocations } from "@/lib/api/client";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { SectionLabel } from "@/components/ui/section-label";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface LocationSwitcherProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
  hydrated: boolean;
}

const selectClassName =
  "h-11 w-full appearance-none rounded-lg border border-border bg-card px-3 pr-9 text-sm text-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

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
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-11 w-full rounded-lg" />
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
      <SectionLabel className="flex items-center gap-1.5">
        <MapPin className="size-3.5 text-brand" aria-hidden />
        Location
      </SectionLabel>
      <div className="relative">
        <select
          id="location-select"
          value={selectedId ?? ""}
          onChange={(e) => onSelect(e.target.value)}
          className={selectClassName}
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
    </div>
  );
}
