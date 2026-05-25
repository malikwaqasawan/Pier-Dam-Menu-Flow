export interface LocationPresenceFields {
  presentAtAllLocations?: boolean | null;
  presentAtLocationIds?: string[] | null;
  absentAtLocationIds?: string[] | null;
  /** Snake_case aliases for tests and raw API payloads */
  present_at_all_locations?: boolean | null;
  present_at_location_ids?: string[] | null;
  absent_at_location_ids?: string[] | null;
}

/**
 * Square defaults presentAtAllLocations to true when omitted.
 * See CatalogObject in Square API reference.
 */
export function isPresentAtLocation(
  obj: LocationPresenceFields,
  locationId: string,
): boolean {
  const atAll =
    obj.presentAtAllLocations ??
    obj.present_at_all_locations ??
    true;

  const absent =
    obj.absentAtLocationIds ?? obj.absent_at_location_ids;
  const present =
    obj.presentAtLocationIds ?? obj.present_at_location_ids;

  if (atAll) {
    return !(absent?.includes(locationId) ?? false);
  }

  return present?.includes(locationId) ?? false;
}
