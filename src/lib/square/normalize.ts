import type { CatalogObject } from "square";
import type { MoneyDto } from "@/types/dto";
import {
  buildScheduleLabel,
  isWithinSchedule,
  type AvailabilityPeriodInput,
} from "@/lib/availability/schedule";

export interface AvailabilityPeriodMap {
  [periodId: string]: AvailabilityPeriodInput;
}

export function buildImageUrlMap(
  relatedObjects: CatalogObject[],
): Map<string, string> {
  const map = new Map<string, string>();
  for (const obj of relatedObjects) {
    if (obj.type === "IMAGE" && obj.id && obj.imageData?.url) {
      map.set(obj.id, obj.imageData.url);
    }
  }
  return map;
}

export function buildAvailabilityPeriodMap(
  objects: CatalogObject[],
  relatedObjects: CatalogObject[],
): AvailabilityPeriodMap {
  const map: AvailabilityPeriodMap = {};
  const all = [...objects, ...relatedObjects];

  for (const obj of all) {
    if (obj.type !== "AVAILABILITY_PERIOD" || !obj.id) continue;
    const data = obj.availabilityPeriodData;
    if (!data?.dayOfWeek || !data.startLocalTime || !data.endLocalTime) continue;
    map[obj.id] = {
      dayOfWeek: data.dayOfWeek,
      startLocalTime: data.startLocalTime,
      endLocalTime: data.endLocalTime,
    };
  }

  return map;
}

export function resolveCategoryPeriods(
  availabilityPeriodIds: string[] | null | undefined,
  periodMap: AvailabilityPeriodMap,
): AvailabilityPeriodInput[] {
  if (!availabilityPeriodIds?.length) return [];
  return availabilityPeriodIds
    .map((id) => periodMap[id])
    .filter((p): p is AvailabilityPeriodInput => p !== undefined);
}

function toMoney(
  amount: bigint | number | null | undefined,
  currency: string | null | undefined,
): MoneyDto | null {
  if (amount === undefined || amount === null || !currency) return null;
  return { amount: Number(amount), currency };
}

export function stripHtml(html: string | null | undefined): string | null {
  if (!html) return null;
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim() || null;
}

export function getItemDescription(item: CatalogObject.Item): string | null {
  const data = item.itemData;
  if (!data) return null;
  if (data.descriptionPlaintext) return data.descriptionPlaintext;
  return stripHtml(data.descriptionHtml ?? data.description);
}

export function getCategoryIds(item: CatalogObject.Item): string[] {
  const data = item.itemData;
  if (!data) return [];
  if (data.categories?.length) {
    return data.categories
      .map((c) => c.id)
      .filter((id): id is string => Boolean(id));
  }
  if (data.categoryId) return [data.categoryId];
  return [];
}

export function getDisplayPriceFromVariations(
  variations: { price: MoneyDto | null }[],
): MoneyDto | null {
  const prices = variations
    .map((v) => v.price)
    .filter((p): p is MoneyDto => p !== null);
  if (prices.length === 0) return null;
  return prices.reduce((min, p) => (p.amount < min.amount ? p : min));
}

export function evaluateCategorySchedule(
  availabilityPeriodIds: string[] | null | undefined,
  periodMap: AvailabilityPeriodMap,
  timezone: string,
): { isAvailableNow: boolean; scheduleLabel: string | null } {
  const periods = resolveCategoryPeriods(availabilityPeriodIds, periodMap);
  const isAvailableNow = isWithinSchedule(periods, timezone);
  const scheduleLabel = buildScheduleLabel(periods);
  return { isAvailableNow, scheduleLabel };
}
