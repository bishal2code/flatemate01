RoomFinder – Find Rooms & Flatmates: Product Requirements Document
RoomFinder – Find Rooms & Flatmates: 
Product Requirements Document
Status: Draft v0.2 (replaces v0.1) | Domain: PropTech (rental housing and shared
accommodation) | Location: Pokhara, Nepal | Team: 4 people | Build time: 4 days
1. Overview
RoomFinder is a mobile-first web platform where people in Pokhara find rooms, flats, and
compatible flatmates in one place. House owners list rooms and flats on a map. People
looking for a flatmate create a personal profile card that shows what kind of person they
are (habits, interests, language, food habits). Phone numbers and emails stay hidden until
the poster accepts a contact request.
This version changes v0.1 in five ways: Google login is added (v0.1 had no login), there are
two user roles, flatmate finding is the most important feature and uses profile cards, a
Leaflet map is added, and every user has a dashboard. The stack is now Next.js +
Supabase with no separate backend.
2. Problem Statement
People looking for rooms, flats, or compatible flatmates in Pokhara struggle to find
suitable and reliable accommodation because rental information is scattered across
Facebook groups, brokers, and word of mouth. This wastes time and makes comparison
hard. Finding a flatmate is the hardest part: a Facebook post says little about the person,
so people risk sharing a home with someone whose habits do not fit theirs.
3. Target Users and Roles
There are two roles. Roles are assigned automatically by registration order, which is
enough for testing and the demo.
Role
How assigned
Can do
House
owner
The first account to register
Post rooms and flats; edit, delete, and
mark own posts as booked; accept or
reject contact requests; use the
dashboard
Page 1 of 10
Owners only accept or reject requests; they never send them. The person who made a
post is the one who accepts or rejects requests on it.
4. Pain Points
Rental information is scattered and hard to compare.
Wasted time contacting owners and visiting unsuitable places.
No way to know what a potential flatmate is like before contacting them.
Contact details posted openly in groups attract spam.
5. Goals and Success Metrics
Role How assigned Can do
Normal
user
The second account, and any
account after it
Create a flatmate profile (own or rented
flat); post a room only if an existing
tenant sharing it; browse everything;
send contact requests; use the
dashboard
Goal Metric (demo target)
Bring rental information into one
place
At least 15 seeded rooms/flats and 10 flatmate
profiles at demo
Make finding a flatmate easier A user can create a flatmate profile in under 3
minutes; a seeker can open a profile and send a
request in under 1 minute
Reduce wasted time A seeker can filter listings by location, price, and
type in 3 taps or fewer
Protect contact details 0 phone numbers or emails visible before a request
is accepted
RoomFinder – Find Rooms & Flatmates: Product Requirements Document
Page 2 of 10
6. Scope
6.1 Must features
6.2 Future phases (not in this version)
1. Verified owners and listings, and reporting fake or suspicious posts.
2. In-app chat and notifications.
3. Reviews and ratings.
4. Flatmate matching or compatibility scores (rule-based or AI).
5. Flatmate profiles on the map.
6. Save favourite listings.
7. Online booking and payment.
# Feature Summary
M1 Google login and roles Sign in with Google only. Login is required for
everything. Role set automatically by registration
order. Logout.
M2 Room and flat posts Owners (and tenants sharing a room) create posts
with photos, price, location, description, and a map
position. Edit, delete, mark as booked.
M3 Browse, search, filter List view with filters for location, price, and type;
detail page with photos. Booked posts are clearly
marked.
M4 Leaflet map search Map with pins for rooms and flats. Hovering a pin
shows a preview card (photo, price, location, type).
M5 Flatmate profiles Most important feature. A profile card for someone
who wants a flatmate for their own or rented flat.
Browse as a grid; tap a card to open the full profile.
M6 Contact requests A seeker sends a request; the poster accepts or
rejects; contact details show to both only after
acceptance.
M7 Dashboard Every user has one: overview, my profile, my posts,
requests received, requests sent.
RoomFinder – Find Rooms & Flatmates: Product Requirements Document
Page 3 of 10
RoomFinder – Find Rooms & Flatmates: Product Requirements Document
8. Admin panel for assigning roles.
7. Feature Details
7.1 Authentication and roles (M1)
Supabase Auth with the Google provider only.
On first login a 
profiles row is created automatically with name and photo from
Google. A database trigger sets 
role = 'user' .
role = 'owner' if it is the first profile, otherwise
Every page except the login page requires a session. Logged-out visitors are
redirected to login.
7.2 Room and flat posts (M2)
Fields: title, description, type (room, flat, shared room), location (area name), price
per month in NPR, photos (up to 5), latitude and longitude, contact details (stored
privately, see 7.6), 
is_booked .
Latitude and longitude are set by dropping a pin on a Leaflet map in the post form,
with the Pokhara area as the default view.
Owners can post type room or flat. Normal users can only post type shared room (an
existing tenant sharing their rented room); the post form states this.
A post can be edited, deleted, or toggled booked only by its author.
7.3 Browse, search, and filter (M3)
Filters: location (text or area), price range, type. Sort by newest or price.
Cards show the first photo, title, price, location, and a Booked badge where relevant.
Empty states: a clear message and a reset-filters button when nothing matches.
Detail page: photo gallery, full description, mini map, poster name, and a Send contact
request button (normal users only).
7.3.1 Leaflet map search (M4)
Leaflet with OpenStreetMap tiles, centred on Pokhara.
One pin for each room, flat, and shared room that is not deleted. Booked posts use a
different pin colour.
Page 4 of 10
RoomFinder – Find Rooms & Flatmates: Product Requirements Document
Hovering a pin (tap on mobile) shows a preview card with photo, price, location, and
type; clicking the card opens the detail page.
The same price and type filters apply to the map.
Flatmate profiles do not appear on the map.
7.4 Flatmate profiles (M5)
This is the core feature. A flatmate post is a personal profile card, like a dating-style
profile, so anyone can see what type of person they are.
Profile card (shown in the grid):
Google photo, name, age, occupation, short bio.
Interest and habit tags.
Budget and area.
Full profile (opened by tapping a card) adds:
Flat details: owns the flat or rents it, rent share, location, maximum occupants, and
available from date.
Language, food habits, and optional fields: gender, preferred flatmate gender, religion.
Lifestyle preferences: smoking allowed, drinking allowed, late-night habits.
Interests and habits are entered as preset chips plus custom tags the user types. Preset
chips include: smoker, non-smoker, drinks, night owl, early riser, vegetarian, pets OK,
quiet, social, works from home, student, working professional. Custom tags are free text,
capped at 20 characters and 8 tags.
Browsing:
A grid of profile cards, three or four across on laptop and one or two across on mobile.
Filters: area, budget range, occupation type, smoking, drinking, and tags.
The author can edit or delete their own profile from the dashboard.
Privacy: gender, preferred flatmate gender, and religion are optional and only shown if the
user fills them in.
7.5 Contact requests (M6)
1. A normal user opens a post or flatmate profile and presses Send contact request, with
an optional short message.
2. A 
contact_requests row is created with status 
pending .
Page 5 of 10
RoomFinder – Find Rooms & Flatmates: Product Requirements Document
3. The poster sees it under Requests received in the dashboard and accepts or rejects it.
4. On acceptance, both people can see each other's phone and email on the dashboard
(and on the post, for the requester).
5. On rejection, the requester sees the status Rejected and no contact details.
Rules: a user cannot request their own post, owners cannot send requests, and only one
open request is allowed per user per post. There is no chat and no real-time notification; a
badge on the dashboard shows pending requests.
7.6 Contact detail privacy
Because every logged-in user can read posts, phone and email must not sit in the readable
post rows. Store them on the 
profiles table and expose them only through a database
function or view that returns them when an accepted request exists between the two
users.
7.7 Dashboard (M7)
Every user has a dashboard with tabs:
Overview: counts of my posts, pending requests, and accepted contacts. Owners
also see available vs booked.
My profile: edit name, photo, phone, email, bio, age, occupation, language, food habits,
tags, and optional fields; log out.
My posts: view, edit, delete, and see the status of each post. Owners get a Mark as
booked toggle.
Requests received: accept or reject, with status history.
Requests sent: track status; accepted requests show the other person's contact
details.
8. User Flows
1. Sign in: open the app, press Continue with Google, land on the dashboard (first user
becomes owner, others become normal users).
2. Owner posts a place: dashboard, New post, fill the form, drop a map pin, upload
photos, publish.
3. Seeker finds a place: browse list or map, filter, hover a pin, open the detail page, send
a contact request.
Page 6 of 10
RoomFinder – Find Rooms & Flatmates: Product Requirements Document
4. Create a flatmate profile: dashboard, New flatmate profile, fill details, pick chips and
custom tags, publish.
5. Seeker finds a flatmate: open the flatmates grid, filter, open a profile card, send a
contact request.
6. Poster handles a request: dashboard, Requests received, accept or reject.
7. Seeker sees contact: dashboard, Requests sent, open the accepted request to see
the phone and email.
8. Owner marks booked: My posts, toggle Booked; the pin and card update.
9. Pages
1. Login
2. Dashboard (overview, profile, my posts, requests received, requests sent)
3. Browse listings (list and filters)
4. Map search
5. Listing detail
6. Create / edit listing
7. Flatmates grid
8. Flatmate full profile
9. Create / edit flatmate profile
Design requirements: responsive for mobile, tablet, and laptop; consistent design system;
strong spacing and typography; no generic template look.
10. Technical Approach
Layer
Choice
Frontend
Next.js + React, Tailwind CSS
Backend and database Supabase (Postgres, Auth, Row Level Security,
Storage); no Express server
Authentication
Map
Supabase Auth, Google provider only
Leaflet + OpenStreetMap tiles (react-leaflet)
Image storage
Supabase Storage (replaces Cloudinary from v0.1)
Page 7 of 10
10.1 Data model
Existing tables are extended, and two are new.
10.2 Row Level Security rules
All tables: only logged-in users can read posts.
Insert, update, and delete on posts: only the author (user_id = auth.uid()).
Listing inserts: owners may insert room or flat; normal users only shared room.
contact_requests: the requester can insert (only if role is user) and read their own;
the poster can read and update the status of requests addressed to them.
Phone and email: returned only through a function that checks for an accepted
request.
Layer Choice
Version control Git + GitHub
Deployment Vercel (frontend); Supabase hosted
Table Key fields
profiles (new) id (auth user id), role (owner or user), name,
photo_url, phone, email, age, occupation, bio,
language, food_habits, gender (optional),
preferred_flatmate_gender (optional), religion
(optional)
listings (extend) existing fields plus user_id, latitude, longitude,
is_booked; contact fields move to profiles
listing_photos listing_id, image_url, sort_order (unchanged)
flatmate_requirements (extend) existing fields plus user_id, tags (text array),
flat_ownership (own or rented), available_from,
late_night (boolean); contact fields move to
profiles
contact_requests (new) id, requester_id, owner_id, target_type (listing or
flatmate), target_id, message, status (pending,
accepted, rejected), created_at
RoomFinder – Find Rooms & Flatmates: Product Requirements Document
Page 8 of 10
RoomFinder – Find Rooms & Flatmates: Product Requirements Document
11. Non-Functional Requirements
Mobile-first, then tablet and laptop layouts.
Image uploads limited to 2 MB each and compressed in the browser.
Pages load within 3 seconds on a normal mobile connection; lists are paginated (12
items per page).
Input validation on all forms (required fields, price greater than 0, phone format).
Accessible: readable contrast, labelled form fields, keyboard-usable controls.
12. Timeline and Task Split (4 days, 4 people)
Day
Focus
1
2
3
4
Supabase schema and RLS, Google login, profiles
trigger and roles, design system and layout
Listing form with photos and map pin; browse and
filter; flatmate profile form
Leaflet map with hover cards; flatmate grid and full
profile; contact requests
Dashboard polish, seed data, bug fixing,
deployment, demo rehearsal
Member
Owns
A
B
C
D
Auth, roles, profiles trigger, RLS, contact privacy
function
Listings: post form, photo upload, browse, filters,
detail page
Flatmate profiles: form, chips and tags, grid, full
profile
Leaflet map, contact requests, dashboard tabs,
design system
Page 9 of 10
Everyone shares testing, seed data, and deployment on Day 4.
RoomFinder – Find Rooms & Flatmates: Product Requirements Document
13. Risks and Dependencies
With only two test users, the contact request flow must be demoed between the
owner and the normal user accounts.
Empty app problem: seed at least 15 posts and 10 flatmate profiles.
Row Level Security mistakes can leak contact details; test with both accounts.
Third-party dependencies: Supabase, Google OAuth setup, OpenStreetMap tiles,
Vercel.
Four days is tight; if time runs out, cut sort options and the dashboard overview first,
not the contact flow or flatmate profiles.
14. Assumptions and Open Points
ASSUMPTION: accounts after the second are normal users, and signups are not
blocked.
ASSUMPTION: normal users post shared rooms, which appear on the map with other
rooms and flats.
ASSUMPTION: owners pick the map position by dropping a pin in the form.
ASSUMPTION: contact details live on the profile (set once) rather than on each post.
ASSUMPTION: Supabase Storage replaces Cloudinary for photos.
OPEN: confirm with the instructor that Google login is acceptable, since v0.1 said no
authentication.
OPEN: final list of preset chips.
Page 10 of 10