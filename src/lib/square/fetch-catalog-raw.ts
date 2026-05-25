import "server-only";
import type { CatalogObject } from "square";
import { getSquareClient } from "@/lib/square/client";

const OBJECT_TYPES = [
  "CATEGORY",
  "ITEM",
  "ITEM_VARIATION",
  "IMAGE",
  "AVAILABILITY_PERIOD",
] as const;

export interface RawCatalogBundle {
  objects: CatalogObject[];
  relatedObjects: CatalogObject[];
}

export async function fetchRawCatalog(): Promise<RawCatalogBundle> {
  const client = getSquareClient();
  const objects: CatalogObject[] = [];
  const relatedObjects: CatalogObject[] = [];
  let cursor: string | undefined;

  do {
    const response = await client.catalog.search({
      objectTypes: [...OBJECT_TYPES],
      includeRelatedObjects: true,
      limit: 100,
      cursor,
    });

    if (response.objects) {
      objects.push(...response.objects);
    }
    if (response.relatedObjects) {
      relatedObjects.push(...response.relatedObjects);
    }

    cursor = response.cursor ?? undefined;
  } while (cursor);

  return { objects, relatedObjects };
}
