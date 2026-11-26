# 01 — Create a listing

## Goal
A visitor can publish a room, flat, or shared-room listing with photos and a map position.

## User Flow
1. Open `/listings/new`.
2. Fill in title, description, listing type, location, monthly price, latitude/longitude, and image URLs.
3. Submit the form. The app inserts a `listings` row using the current demo user as `user_id`.
4. Redirect to `/listings/[id]` and show a success toast.

## Database tables and columns
Reference: `@supabase/schema.sql`

### `listings`
- `id`, `created_at`
- `user_id` — references `users.id`; use `getCurrentUser()`.
- `title`, `description`
- `listing_type` — `room | flat | shared_room`
- `location`
- `price_npr` — must be greater than `0`
- `latitude`, `longitude` — optional map position
- `image_urls` — text array; store Supabase Storage public URLs or external URLs
- `is_booked` — defaults to `false`

### `users`
- `id`, `name`, `email`, `phone`, `photo_url`, `role` — read the current demo user.

## Rules
- No schema changes.
- No auth. Use `getCurrentUser()` from `src/lib/current-user.ts`.
- If `getCurrentUser()` returns `null`, show “No demo user found, seed the users table.”
- Role-based listing-type restrictions from the PRD are out of scope until auth exists.
