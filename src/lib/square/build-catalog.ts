import "server-only";
import type { CatalogObject } from "square";
import { isPresentAtLocation } from "@/lib/availability/location";
import type {
  CatalogResponseDto,
  CategoryDto,
  MenuItemDto,
  VariationDto,
} from "@/types/dto";
import { fetchRawCatalog } from "@/lib/square/fetch-catalog-raw";
import {
  buildAvailabilityPeriodMap,
  buildImageUrlMap,
  evaluateCategorySchedule,
  getCategoryIds,
  getDisplayPriceFromVariations,
  getItemDescription,
  resolveCategoryPeriods,
} from "@/lib/square/normalize";
import { isWithinSchedule } from "@/lib/availability/schedule";
import { getPlaceholderImageUrl } from "@/lib/menu/placeholder-images";

function buildVariationMap(
  objects: CatalogObject[],
): Map<string, CatalogObject.ItemVariation> {
  const map = new Map<string, CatalogObject.ItemVariation>();
  for (const obj of objects) {
    if (obj.type === "ITEM_VARIATION" && obj.id) {
      map.set(obj.id, obj);
    }
  }
  return map;
}

function toVariationDto(
  variation: CatalogObject.ItemVariation,
  locationId: string,
  itemPresence: LocationPresenceFields,
): VariationDto | null {
  if (variation.isDeleted || !variation.id) return null;

  const atLocation =
    isPresentAtLocation(variation, locationId) ||
    isPresentAtLocation(itemPresence, locationId);

  if (!atLocation) return null;

  const data = variation.itemVariationData;
  const priceMoney = data?.priceMoney;
  const price =
    priceMoney?.amount !== undefined && priceMoney.currency
      ? { amount: Number(priceMoney.amount), currency: priceMoney.currency }
      : null;

  return {
    id: variation.id,
    name: data?.name ?? "Default",
    price,
  };
}

type LocationPresenceFields = import("@/lib/availability/location").LocationPresenceFields;

export async function buildCatalogForLocation(
  locationId: string,
  timezone: string,
): Promise<CatalogResponseDto> {
  const { objects, relatedObjects } = await fetchRawCatalog();
  const imageMap = buildImageUrlMap(objects, relatedObjects);
  const periodMap = buildAvailabilityPeriodMap(objects, relatedObjects);
  const variationMap = buildVariationMap(objects);

  const categorySchedule = new Map<
    string,
    { isAvailableNow: boolean; scheduleLabel: string | null }
  >();

  const categories: CategoryDto[] = [];
  for (const obj of objects) {
    if (obj.type !== "CATEGORY" || obj.isDeleted || !obj.id) continue;
    const data = obj.categoryData;
    if (!data?.name) continue;

    const schedule = evaluateCategorySchedule(
      data.availabilityPeriodIds,
      periodMap,
      timezone,
    );
    categorySchedule.set(obj.id, schedule);

    categories.push({
      id: obj.id,
      name: data.name,
      isAvailableNow: schedule.isAvailableNow,
      scheduleLabel: schedule.scheduleLabel,
    });
  }

  categories.sort((a, b) => a.name.localeCompare(b.name));

  const items: MenuItemDto[] = [];

  for (const obj of objects) {
    if (obj.type !== "ITEM" || obj.isDeleted || !obj.id) continue;
    if (!isPresentAtLocation(obj, locationId)) continue;

    const data = obj.itemData;
    if (!data?.name) continue;

    const itemPresence: LocationPresenceFields = {
      presentAtAllLocations: obj.presentAtAllLocations,
      presentAtLocationIds: obj.presentAtLocationIds,
      absentAtLocationIds: obj.absentAtLocationIds,
    };

    const categoryIds = getCategoryIds(obj);
    const variations: VariationDto[] = [];

    const embeddedIds = (data.variations ?? [])
      .map((v) => v.id)
      .filter((id): id is string => Boolean(id));

    const idsToResolve =
      embeddedIds.length > 0
        ? embeddedIds
        : [...variationMap.values()]
            .filter((v) => v.itemVariationData?.itemId === obj.id)
            .map((v) => v.id!)
            .filter(Boolean);

    const embeddedById = new Map<string, CatalogObject.ItemVariation>();
    for (const v of data.variations ?? []) {
      if (v.type === "ITEM_VARIATION" && v.id) {
        embeddedById.set(v.id, v);
      }
    }

    for (const vid of idsToResolve) {
      const variation = variationMap.get(vid) ?? embeddedById.get(vid);
      if (!variation) continue;
      const dto = toVariationDto(variation, locationId, itemPresence);
      if (dto) variations.push(dto);
    }

    if (variations.length === 0) continue;

    const primaryCategoryId = categoryIds[0];
    const categoryScheduleInfo = primaryCategoryId
      ? categorySchedule.get(primaryCategoryId)
      : undefined;

    const categoryObj = primaryCategoryId
      ? objects.find(
          (o): o is CatalogObject.Category =>
            o.type === "CATEGORY" && o.id === primaryCategoryId,
        )
      : undefined;

    const periods = categoryObj
      ? resolveCategoryPeriods(
          categoryObj.categoryData?.availabilityPeriodIds,
          periodMap,
        )
      : [];

    const isAvailableNow =
      categoryScheduleInfo?.isAvailableNow ??
      isWithinSchedule(periods, timezone);

    const scheduleLabel = categoryScheduleInfo?.scheduleLabel ?? null;

    const imageId = data.imageIds?.[0];
    const squareImageUrl = imageId ? (imageMap.get(imageId) ?? null) : null;
    const imageUrl =
      squareImageUrl ?? getPlaceholderImageUrl(data.name) ?? null;

    items.push({
      id: obj.id,
      name: data.name,
      description: getItemDescription(obj),
      imageUrl,
      categoryIds,
      variations,
      displayPrice: getDisplayPriceFromVariations(variations),
      isAvailableNow,
      scheduleLabel,
      isOrderable: isAvailableNow,
    });
  }

  items.sort((a, b) => a.name.localeCompare(b.name));

  const visibleCategories = categories.filter((c) =>
    items.some((i) => i.categoryIds.includes(c.id)),
  );

  return {
    categories: visibleCategories.length > 0 ? visibleCategories : categories,
    items,
    locationTimezone: timezone,
  };
}
