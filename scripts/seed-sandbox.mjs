/**
 * Seeds Square sandbox with demo menu data for the Per Diem take-home.
 * Always clears existing catalog first so re-runs do not duplicate items.
 * Run: npm run seed (requires .env.local with SQUARE_ACCESS_TOKEN)
 */
import { randomUUID } from "crypto";
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { SquareClient, SquareEnvironment } from "square";

const __dirname = dirname(fileURLToPath(import.meta.url));

function resetCatalogFirst() {
  console.log("Clearing existing sandbox catalog…");
  const result = spawnSync(
    "node",
    ["--env-file=.env.local", join(__dirname, "reset-sandbox-catalog.mjs")],
    { stdio: "inherit", cwd: join(__dirname, "..") },
  );
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

const token = process.env.SQUARE_ACCESS_TOKEN;
if (!token) {
  console.error("Missing SQUARE_ACCESS_TOKEN in environment (.env.local)");
  process.exit(1);
}

const client = new SquareClient({
  token,
  environment: SquareEnvironment.Sandbox,
});

async function ensureSecondLocation(existingId) {
  const list = await client.locations.list();
  const locations = list.locations ?? [];
  if (locations.length >= 2) {
    console.log("Locations:", locations.map((l) => l.name).join(", "));
    return locations;
  }

  console.log("Creating second sandbox location…");
  const created = await client.locations.create({
    location: {
      name: "Downtown Test Kitchen",
      description: "Second location for multi-location demo",
      timezone: "America/New_York",
      address: {
        addressLine1: "123 Main St",
        locality: "New York",
        administrativeDistrictLevel1: "NY",
        postalCode: "10001",
        country: "US",
      },
    },
  });

  const updated = await client.locations.list();
  console.log(
    "Locations:",
    (updated.locations ?? []).map((l) => `${l.name} (${l.id})`).join(", "),
  );
  return updated.locations ?? [];
}

function item(
  id,
  name,
  categoryId,
  priceCents,
  { description, presentAtAllLocations, presentAtLocationIds, absentAtLocationIds } = {},
) {
  return {
    type: "ITEM",
    id,
    presentAtAllLocations: presentAtAllLocations ?? true,
    ...(presentAtLocationIds ? { presentAtLocationIds } : {}),
    ...(absentAtLocationIds ? { absentAtLocationIds } : {}),
    itemData: {
      name,
      description: description ?? `${name} — sandbox demo item`,
      categories: [{ id: categoryId }],
      variations: [
        {
          type: "ITEM_VARIATION",
          id: `${id}_var`,
          presentAtAllLocations: presentAtAllLocations ?? true,
          ...(presentAtLocationIds ? { presentAtLocationIds } : {}),
          ...(absentAtLocationIds ? { absentAtLocationIds } : {}),
          itemVariationData: {
            itemId: id,
            name: "Regular",
            pricingType: "FIXED_PRICING",
            priceMoney: { amount: BigInt(priceCents), currency: "USD" },
          },
        },
      ],
    },
  };
}

async function seedCatalog(locationIds) {
  const [primaryLocation, secondLocation] = locationIds;
  const primaryId = primaryLocation?.id;
  const secondId = secondLocation?.id ?? primaryId;

  const batch = {
    idempotencyKey: randomUUID(),
    batches: [
      {
        objects: [
          // Categories
          {
            type: "CATEGORY",
            id: "#cat_breakfast",
            presentAtAllLocations: true,
            categoryData: { name: "Breakfast" },
          },
          {
            type: "CATEGORY",
            id: "#cat_lunch",
            presentAtAllLocations: true,
            categoryData: { name: "Lunch" },
          },
          {
            type: "CATEGORY",
            id: "#cat_drinks",
            presentAtAllLocations: true,
            categoryData: { name: "Drinks" },
          },
          // Availability: Mon–Fri 8am–11am (linked to breakfast below)
          {
            type: "AVAILABILITY_PERIOD",
            id: "#period_breakfast",
            presentAtAllLocations: true,
            availabilityPeriodData: {
              dayOfWeek: "MON",
              startLocalTime: "08:00:00",
              endLocalTime: "11:00:00",
            },
          },
          {
            type: "CATEGORY",
            id: "#cat_breakfast_scheduled",
            presentAtAllLocations: true,
            categoryData: {
              name: "Breakfast (weekday mornings)",
              availabilityPeriodIds: ["#period_breakfast"],
            },
          },
          // Items
          item("#item_oatmeal", "Oatmeal Bowl", "#cat_breakfast", 650, {
            description: "Steel-cut oats with brown sugar",
          }),
          item("#item_eggs", "Scrambled Eggs", "#cat_breakfast_scheduled", 899, {
            description: "Only on weekday mornings per category schedule",
          }),
          item("#item_burger", "Classic Burger", "#cat_lunch", 1299, {
            description: "Angus beef, lettuce, tomato",
          }),
          item("#item_salad", "Garden Salad", "#cat_lunch", 999),
          item("#item_coffee", "House Coffee", "#cat_drinks", 350),
          item("#item_tea", "Iced Tea", "#cat_drinks", 400),
          // Location-exclusive: only at second location when it exists
          item("#item_downtown", "Downtown Special", "#cat_lunch", 1499, {
            description: "Only sold at Downtown Test Kitchen",
            presentAtAllLocations: false,
            presentAtLocationIds: secondId ? [secondId] : primaryId ? [primaryId] : [],
          }),
          // If only one location, exclusive item targets primary instead
          ...(primaryId && secondId && primaryId !== secondId
            ? [
                item("#item_default_only", "Default Location Exclusive", "#cat_drinks", 500, {
                  description: "Only at Default Test Account",
                  presentAtAllLocations: false,
                  presentAtLocationIds: [primaryId],
                }),
              ]
            : []),
        ],
      },
    ],
  };

  console.log("Upserting catalog objects…");
  const result = await client.catalog.batchUpsert(batch);
  const errors = result.errors ?? [];
  if (errors.length > 0) {
    console.error("Batch upsert errors:", JSON.stringify(errors, null, 2));
    process.exit(1);
  }
  const count = result.objects?.length ?? 0;
  console.log(`Seeded ${count} catalog objects.`);

  await attachItemImages(result.objects ?? []);
}

/** Stable photo URLs — downloaded and uploaded to Square as CatalogImage objects */
const ITEM_IMAGE_URLS = {
  "Oatmeal Bowl": "https://picsum.photos/seed/perdiem-oatmeal/800/600",
  "Scrambled Eggs": "https://picsum.photos/seed/perdiem-eggs/800/600",
  "Classic Burger": "https://picsum.photos/seed/perdiem-burger/800/600",
  "Garden Salad": "https://picsum.photos/seed/perdiem-salad/800/600",
  "House Coffee": "https://picsum.photos/seed/perdiem-coffee/800/600",
  "Iced Tea": "https://picsum.photos/seed/perdiem-tea/800/600",
  "Downtown Special": "https://picsum.photos/seed/perdiem-downtown/800/600",
  "Default Location Exclusive": "https://picsum.photos/seed/perdiem-exclusive/800/600",
};

async function attachItemImages(catalogObjects) {
  const items = catalogObjects.filter((o) => o.type === "ITEM" && o.id);
  if (items.length === 0) return;

  console.log(`Uploading images for ${items.length} items…`);

  for (const item of items) {
    const name = item.itemData?.name;
    const imageUrl = name ? ITEM_IMAGE_URLS[name] : undefined;
    if (!imageUrl) continue;

    try {
      const response = await fetch(imageUrl);
      if (!response.ok) {
        console.warn(`  Skip image for ${name}: download failed (${response.status})`);
        continue;
      }

      const buffer = Buffer.from(await response.arrayBuffer());
      const imageFile = new Blob([buffer], { type: "image/jpeg" });

      await client.catalog.images.create({
        request: {
          idempotencyKey: randomUUID(),
          objectId: item.id,
          isPrimary: true,
          image: {
            type: "IMAGE",
            id: `#img_${item.id}`,
            imageData: {
              name: `${name} photo`,
              caption: name,
            },
          },
        },
        imageFile,
      });

      console.log(`  ✓ ${name}`);
      await new Promise((r) => setTimeout(r, 300));
    } catch (err) {
      console.warn(`  Skip image for ${name}:`, err.message ?? err);
    }
  }
}

async function main() {
  resetCatalogFirst();
  const locations = await ensureSecondLocation();
  const active = (locations ?? []).filter((l) => l.status === "ACTIVE" && l.id);
  if (active.length === 0) {
    console.error("No active locations found.");
    process.exit(1);
  }
  await seedCatalog(active);
  console.log("\nDone. Restart npm run dev and refresh the app.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
