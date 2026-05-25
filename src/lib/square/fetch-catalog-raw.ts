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

const MAX_PAGES = 20;

export interface RawCatalogBundle {
  objects: CatalogObject[];
  relatedObjects: CatalogObject[];
}

export async function fetchRawCatalog(): Promise<RawCatalogBundle> {
  const client = getSquareClient();
  const objects: CatalogObject[] = [];
  const relatedObjects: CatalogObject[] = [];
  let cursor: string | undefined;

  for (let page = 0; page < MAX_PAGES; page++) {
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

    if (!response.cursor) break;
    cursor = response.cursor;
  }

  return { objects, relatedObjects };
}
