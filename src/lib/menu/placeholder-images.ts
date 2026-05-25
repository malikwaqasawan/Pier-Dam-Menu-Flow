/** Fallback when Square catalog items have no image_ids yet */
const PLACEHOLDER_BY_NAME: Record<string, string> = {
  "Oatmeal Bowl": "https://picsum.photos/seed/perdiem-oatmeal/600/450",
  "Scrambled Eggs": "https://picsum.photos/seed/perdiem-eggs/600/450",
  "Classic Burger": "https://picsum.photos/seed/perdiem-burger/600/450",
  "Garden Salad": "https://picsum.photos/seed/perdiem-salad/600/450",
  "House Coffee": "https://picsum.photos/seed/perdiem-coffee/600/450",
  "Iced Tea": "https://picsum.photos/seed/perdiem-tea/600/450",
  "Downtown Special": "https://picsum.photos/seed/perdiem-downtown/600/450",
  "Default Location Exclusive": "https://picsum.photos/seed/perdiem-exclusive/600/450",
};

export function getPlaceholderImageUrl(itemName: string): string | null {
  return PLACEHOLDER_BY_NAME[itemName] ?? null;
}
