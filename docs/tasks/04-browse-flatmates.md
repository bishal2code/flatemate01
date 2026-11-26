# 04 — Browse flatmates

## Goal
A visitor can browse flatmate profile cards, filter them, and open a full profile.

## User Flow
1. Open `/flatmates` and see a responsive grid of profile cards.
2. Filter by area, budget range, occupation type, smoking, drinking, and tags.
3. Open `/flatmates/[id]` for the full profile and a “Send contact request” action.

## Database tables and columns
Reference: `@supabase/schema.sql`

### `flatmate_requirements`
- `id`, `created_at`, `user_id`, `title`, `bio`, `age`
- `occupation_type`, `location`, `budget_npr`
- `flat_ownership`, `available_from`, `max_occupants`
- `smoking_allowed`, `drinking_allowed`, `late_night`
- `language`, `food_habits`
- `gender`, `preferred_flatmate_gender`, `religion`
- `tags`

### `users`
- `id`, `name`, `photo_url`, `role` — joined on `flatmate_requirements.user_id`.

## Rules
- No schema changes.
- Show optional fields only when present.
- Hide phone and email until an accepted contact request; use `canViewContactDetails()` from task 05.
- Handle loading, empty (with reset filters), and error states.
