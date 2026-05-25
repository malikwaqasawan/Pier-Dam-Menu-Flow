import "server-only";
import type { LocationDto } from "@/types/dto";
import { getSquareClient } from "@/lib/square/client";

function formatAddress(
  address:
    | {
        address_line_1?: string | null;
        locality?: string | null;
        administrative_district_level_1?: string | null;
      }
    | null
    | undefined,
): string | null {
  if (!address) return null;
  const parts = [
    address.address_line_1,
    address.locality,
    address.administrative_district_level_1,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : null;
}

export async function fetchLocations(): Promise<LocationDto[]> {
  const response = await getSquareClient().locations.list();
  const locations = response.locations ?? [];

  return locations
    .filter((loc) => loc.status === "ACTIVE" && loc.id && loc.name)
    .map((loc) => ({
      id: loc.id!,
      name: loc.name!,
      timezone: loc.timezone ?? "UTC",
      addressLine: formatAddress(loc.address),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
