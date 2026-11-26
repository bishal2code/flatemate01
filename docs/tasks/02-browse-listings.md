# 02 — Browse listings, detail, and map

## Goal
A visitor can browse and filter listings, open a detail page, and view listings on a Leaflet map.

## User Flow
1. Open `/listings` and see cards with the first image, title, price, location, and type.
2. Filter by location, price range, and listing type; sort by newest or price.
3. Toggle map view. Pins use `latitude`/`longitude` and show a preview card on hover/tap.
4. Open `/listings/[id]` for the photo gallery, full description, owner name, and contact action.
5. Listings with `is_booked = true` show a “Booked” badge.

## Database tables and columns
Reference: `@supabase/schema.sql`

### `listings`
- `id`, `created_at`, `user_id`
- `title`, `description`, `listing_type`, `location`, `price_npr`
- `latitude`, `longitude`
- `image_urls`
- `is_booked`

### `users`
- `id`, `name`, `phone`, `email`, `photo_url` — joined on `listings.user_id`.

## Rules
- No schema changes.
- Do not render phone or email unless the viewer owns the post or `canViewContactDetails()` returns `true` (see task 05).
- Handle loading, empty (with reset filters), and error states.
- Map and list share the same location, price, and type filters.
