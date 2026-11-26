# 06 — Dashboard

## Goal
A single-user dashboard shows counts and lets the current demo user manage listings, flatmate profiles, and contact requests.

## User Flow
1. Open `/dashboard` and see counts of my listings, my flatmate profiles, pending requests, and accepted contacts.
2. My listings: view, edit, delete, and toggle `is_booked`.
3. My flatmate profiles: view, edit, and delete.
4. Requests received: accept or reject pending requests.
5. Requests sent: see status; show contact details only when accepted.

## Database tables and columns
Reference: `@supabase/schema.sql`

### `listings`
- `id`, `user_id`, `title`, `listing_type`, `location`, `price_npr`, `is_booked`, `created_at`

### `flatmate_requirements`
- `id`, `user_id`, `title`, `location`, `budget_npr`, `created_at`

### `contact_requests`
- `id`, `requester_id`, `owner_id`, `target_type`, `target_id`, `message`, `status`, `created_at`

### `users`
- `id`, `name`, `phone`, `email`, `role` — current user and contact details.

## Rules
- No schema changes.
- “My” means rows where `user_id = current demo user id`.
- Use `getCurrentUser()`; if it returns `null`, show “No demo user found, seed the users table.”
- Show contact details only when `canViewContactDetails()` returns `true`.
- The dev-only user switcher stores the selected user ID in localStorage so you can swap between owner and seeker.
