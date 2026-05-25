import type { ApiErrorBody, CatalogResponseDto, LocationDto } from "@/types/dto";

async function parseJson<T>(response: Response): Promise<T> {
  const data = (await response.json()) as T | ApiErrorBody;
  if (!response.ok) {
    const err = data as ApiErrorBody;
    throw new Error(err.error?.message ?? "Request failed");
  }
  return data as T;
}

export async function fetchLocations(): Promise<LocationDto[]> {
  const res = await fetch("/api/locations");
  const data = await parseJson<{ locations: LocationDto[] }>(res);
  return data.locations;
}

export async function fetchCatalog(
  locationId: string,
): Promise<CatalogResponseDto> {
  const res = await fetch(
    `/api/catalog?locationId=${encodeURIComponent(locationId)}`,
  );
  return parseJson<CatalogResponseDto>(res);
}
