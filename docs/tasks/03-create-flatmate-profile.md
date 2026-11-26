# 03 — Create a flatmate profile

## Goal
A visitor can publish a rich flatmate profile with lifestyle details and tags.

## User Flow
1. Open `/flatmates/new`.
2. Fill in title, bio, age, occupation type, location, budget, flat ownership, available-from date, max occupants, smoking/drinking/late-night preferences, language, food habits, optional gender/preferred gender/religion, and tags.
3. Submit the form. The app inserts a `flatmate_requirements` row using the current demo user as `user_id`.
4. Redirect to `/flatmates/[id]`.

## Database tables and columns
Reference: `@supabase/schema.sql`

### `flatmate_requirements`
- `id`, `created_at`, `user_id`
- `title`, `bio`, `age`, `occupation_type`, `location`, `budget_npr`
- `flat_ownership`, `available_from`, `max_occupants`
- `smoking_allowed`, `drinking_allowed`, `late_night`
- `language`, `food_habits`
- `gender`, `preferred_flatmate_gender`, `religion`
- `tags` — text array; cap at 8 tags and 20 characters per tag in the form

### `users`
- `id`, `name`, `photo_url` — display the profile owner.

## Rules
- No schema changes.
- Validate `age >= 16`, `budget_npr > 0`, and `max_occupants > 0`.
- `occupation_type` is `student | working_professional | other`.
- `flat_ownership` is `own | rented`.
- Optional fields are only shown when filled.
- No auth. Use `getCurrentUser()`; if it returns `null`, show “No demo user found, seed the users table.”
