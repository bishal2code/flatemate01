# 05 — Contact requests

## Goal
A user can request contact, the poster accepts or rejects, and phone/email are revealed only after acceptance.

## User Flow
1. On a listing or flatmate detail page, the current demo user clicks “Send contact request” and optionally adds a message.
2. The app checks `canSendContactRequest()`:
   - no self-requests;
   - owners cannot send requests;
   - no existing pending request for the same user and target.
3. Insert a `contact_requests` row with `status = 'pending'`, `requester_id` = current demo user, and `owner_id` = the target owner.
4. The poster sees the request in the dashboard and accepts or rejects it.
5. If accepted, both sides can see phone/email. If rejected, the requester sees “Rejected” and no contact details.

## Database tables and columns
Reference: `@supabase/schema.sql`

### `contact_requests`
- `id`, `created_at`
- `requester_id` — references `users.id`
- `owner_id` — references `users.id`
- `target_type` — `listing | flatmate`
- `target_id` — `listings.id` or `flatmate_requirements.id`; polymorphic, no foreign key
- `message`
- `status` — `pending | accepted | rejected`

### `users`
- `id`, `name`, `phone`, `email`, `role` — contact details and sender/owner information.

### `listings` / `flatmate_requirements`
- `id`, `user_id`, `title` — resolve the target and its owner.

## Rules
- No schema changes.
- Enforce in app code; there is no RLS or auth.
- Use the pure helpers in `src/lib/request-rules.ts`:
  - `canSendContactRequest()`
  - `canViewContactDetails()`
  - `canRespondToRequest()`
- There is no DB unique constraint for one pending request, so check before inserting.
- Only the owner can accept/reject, and only while `status = 'pending'`.
