import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { apiError, handleRouteError } from "@/lib/api/errors";
import { buildCatalogForLocation } from "@/lib/square/build-catalog";
import { fetchLocations } from "@/lib/square/fetch-locations";

const querySchema = z.object({
  locationId: z.string().min(1).max(128),
});

export async function GET(request: NextRequest) {
  try {
    const parsed = querySchema.safeParse({
      locationId: request.nextUrl.searchParams.get("locationId"),
    });

    if (!parsed.success) {
      return apiError(
        "INVALID_REQUEST",
        "A valid locationId query parameter is required.",
        400,
      );
    }

    const { locationId } = parsed.data;
    const locations = await fetchLocations();
    const location = locations.find((l) => l.id === locationId);

    if (!location) {
      return apiError("NOT_FOUND", "Location not found.", 404);
    }

    const catalog = await buildCatalogForLocation(
      locationId,
      location.timezone,
    );

    return NextResponse.json(catalog);
  } catch (error) {
    return handleRouteError(error);
  }
}
