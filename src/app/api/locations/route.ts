import { NextResponse } from "next/server";
import { handleRouteError } from "@/lib/api/errors";
import { fetchLocations } from "@/lib/square/fetch-locations";

export async function GET() {
  try {
    const locations = await fetchLocations();
    return NextResponse.json({ locations });
  } catch (error) {
    return handleRouteError(error);
  }
}
