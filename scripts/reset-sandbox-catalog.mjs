/**
 * Removes all catalog objects from Square sandbox (items, categories, variations, etc.).
 * Run before seeding to avoid duplicates from re-running npm run seed.
 */
import { SquareClient, SquareEnvironment } from "square";

const token = process.env.SQUARE_ACCESS_TOKEN;
if (!token) {
  console.error("Missing SQUARE_ACCESS_TOKEN in environment (.env.local)");
  process.exit(1);
}

const client = new SquareClient({
  token,
  environment: SquareEnvironment.Sandbox,
});

const OBJECT_TYPES = [
  "ITEM",
  "ITEM_VARIATION",
  "CATEGORY",
  "AVAILABILITY_PERIOD",
  "IMAGE",
  "MODIFIER",
  "MODIFIER_LIST",
  "TAX",
  "DISCOUNT",
];

const CHUNK_SIZE = 200;

async function fetchAllObjectIds() {
  const ids = [];
  let cursor;

  for (let page = 0; page < 50; page++) {
    const response = await client.catalog.search({
      objectTypes: OBJECT_TYPES,
      limit: 100,
      cursor,
    });

    for (const obj of response.objects ?? []) {
      if (obj.id) ids.push(obj.id);
    }

    if (!response.cursor) break;
    cursor = response.cursor;
  }

  return ids;
}

async function main() {
  const ids = await fetchAllObjectIds();

  if (ids.length === 0) {
    console.log("Catalog already empty — nothing to delete.");
    return;
  }

  console.log(`Deleting ${ids.length} catalog objects…`);

  for (let i = 0; i < ids.length; i += CHUNK_SIZE) {
    const chunk = ids.slice(i, i + CHUNK_SIZE);
    const result = await client.catalog.batchDelete({ objectIds: chunk });
    const deleted = result.deletedObjectIds?.length ?? chunk.length;
    console.log(`  Deleted batch ${Math.floor(i / CHUNK_SIZE) + 1}: ${deleted} objects`);
    if (result.errors?.length) {
      console.warn("  Some errors:", result.errors);
    }
  }

  console.log("Catalog reset complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
