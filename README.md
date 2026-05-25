# Per Diem Multi-Location Menu Browser

A small multi-location menu browser built on Square’s **Catalog** and **Locations** APIs. It answers Per Diem’s three product questions: what the brand sells, where it can be sold, and whether a guest can order it right now (by location and schedule).

## Tech stack

- **Next.js 16** (App Router) + TypeScript
- **Tailwind CSS** + **shadcn/ui**
- **TanStack Query** for client data fetching
- **Square Node SDK** behind Route Handlers (secrets never reach the browser)
- **Vitest** for pure availability/schedule/currency tests

## Run locally

```bash
npm install
cp .env.example .env.local
# Add your Square sandbox access token to .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm test        # unit tests
npm run build   # production build
```

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `SQUARE_ACCESS_TOKEN` | Yes | Sandbox access token from [Square Developer Dashboard](https://developer.squareup.com/apps) |
| `SQUARE_ENVIRONMENT` | No | Must be `sandbox` (enforced in code) |

## Square sandbox setup

1. Create a free account at [developer.squareup.com](https://developer.squareup.com/apps).
2. Create a **sandbox application** and copy the **Sandbox access token**.
3. Paste it into `.env.local` as `SQUARE_ACCESS_TOKEN`.
4. Use the sandbox seller dashboard to manage catalog and locations.

### Recommended seed data

So reviewers can exercise every feature:

| Target | Count / rule |
|--------|----------------|
| Locations | **2** active locations (ideally different timezones) |
| Categories | **3–4** |
| Items | **6–10** |
| Location-only item | At least **1 item** with `present_at_all_locations: false` and only one location in `present_at_location_ids` |
| Time-based category | At least **1 category** with “Only during certain days and times” (breakfast / lunch / etc.) |

**Location-only item:** In Square Dashboard → Items → open an item → Locations → limit to a single location.

**Time-based category:** Dashboard → Items → Categories → edit category → Availability → “Only during certain days and times”.

**Quick seed (recommended):** If your sandbox catalog is empty (or you see duplicates), run:

```bash
npm run seed
```

This **clears the catalog first**, then creates a second location, 4 categories, 8+ items, one location-exclusive item, a weekday breakfast schedule, and **uploads a photo per item** to Square (via the Catalog Images API). Safe to re-run — it will not duplicate items.

To only clear catalog without re-seeding: `npm run seed:reset`

Useful docs:

- [Catalog API](https://developer.squareup.com/reference/square/catalog-api)
- [Locations API](https://developer.squareup.com/reference/square/locations-api)
- [Square Node SDK](https://www.npmjs.com/package/square)

## Architecture

```
Browser → TanStack Query → /api/locations | /api/catalog?locationId=
                              ↓
                         Square SDK (server-only)
                              ↓
                         Square Sandbox APIs
```

- **Server:** Fetches and paginates `SearchCatalogObjects`, normalizes to DTOs, applies **location** and **schedule** filters before responding.
- **Client:** Location switcher (persisted in `localStorage`), category filter, menu grid, item detail sheet, search, optional “hide unavailable”.

### Folder structure

```
src/
  app/api/          # Route handlers
  features/         # locations, menu, categories UI
  lib/
    availability/   # Pure filter functions (tested)
    square/         # SDK client, fetch, normalize, build-catalog
    formatting/     # Currency helpers
  types/dto.ts      # API contracts
tests/              # Vitest
```

## Trade-offs

| Decision | Why |
|----------|-----|
| Server-side catalog aggregation | Hides Square pagination and keeps the client thin; one round-trip per location change. |
| `SearchCatalogObjects` vs `SearchCatalogItems` | Need categories, images, and `AVAILABILITY_PERIOD` in one flow. |
| Disable (not hide) unavailable items by default | Guests see the menu exists but understand why they can’t order; toggle to hide. |
| Variation map + embedded IDs | Square may return variations nested on items or as top-level objects; we resolve both. |
| Variation inherits item location if variation has no override | Avoids dropping items when sandbox omits variation-level presence fields. |
| No database | In-memory + TanStack cache is enough for this scope (per FAQ). |

## Bonus: time-of-day & day-of-week availability

**API choice:** `CatalogCategory.availability_period_ids` → `AVAILABILITY_PERIOD` catalog objects (`day_of_week`, `start_local_time`, `end_local_time`).

**“Now”** is computed in the **selected location’s IANA timezone** (`Location.timezone`) via `date-fns-tz`.

**Rules:**

- Category with no periods → always available.
- Item uses its **primary category** schedule.
- Overnight windows supported (`end` before `start` = spans midnight).

**UX:** Out-of-window items show an “Unavailable” badge and schedule hint; checkbox hides them.

**Limitations:** Square’s schedule model is category-centric (not per-item in this implementation). `CatalogAvailabilityPeriod` is marked beta in Square’s reference. If sandbox has no periods, schedule filtering is a no-op and README seed steps apply.

## What I’d build next (another week)

- **Inventory API** for true out-of-stock state
- **Modifiers** on the detail sheet
- **Cart** with subtotal (no payment)
- Server-side search via `SearchCatalogItems` `text_filter`
- Playwright e2e against sandbox
- Edge caching / ISR for catalog per location

## Known limitations

- Requires valid sandbox token; misconfiguration returns a generic 500.
- Image URLs depend on Square CDN patterns (`next.config` remote patterns).
- Variable-priced variations show “Price varies”.
- HTML descriptions are stripped to plain text for display.

## Submission

- Public GitHub repo
- 60–90s Loom: approach, trade-offs, one improvement with more time
- Email repo link + Loom to Per Diem
