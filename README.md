# Tanya & Shubham — Wedding Invitation

A responsive Next.js wedding invitation inspired by the original navy-and-gold
design. It includes the wedding story and ceremonies, an India-time countdown,
venue directions, the supplied wedding schedule PDF, Supabase-backed blessings,
a private photo and video gallery, and a protected content-management dashboard.

## Requirements

- Node.js 20.19 or newer (Node.js 22 LTS recommended for Vercel)
- A Supabase project

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and set
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to your
   Supabase project URL and publishable/anon key.
3. Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL
   Editor. It creates the tables, indexes, RLS policies and private storage
   buckets used by the app.
4. Create an administrator as described below.
5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000).

The app does not require or use a service-role key. Never expose a Supabase
service-role key in the browser or commit one to the project.

## Supabase setup and administrator access

The schema creates:

- `public.wishes`: guest blessings, initially `pending`.
- `public.admin_users`: authenticated administrator allowlist.
- `public.gallery_photos` and `public.gallery_videos`: media metadata,
  publication state, and display order.
- Private `wedding-photos` and `wedding-videos` Storage buckets.

Public visitors can submit wishes and read only approved wishes. Only
authenticated administrators can review all wish statuses, approve/reject or
delete wishes, and manage gallery content. Public gallery queries expose only
published media; storage policies independently restrict object access.

To create the first administrator:

1. Disable public sign-ups in **Supabase → Authentication → Settings**.
2. Create an administrator user in **Supabase → Authentication → Users**.
3. Copy the user's UUID and add it in the SQL Editor:

   ```sql
   insert into public.admin_users (user_id)
   values ('AUTH_USER_UUID');
   ```

4. Sign in at `/admin/login`.

The dashboard route and every privileged database/storage operation are
protected by server-side authentication checks and row-level security. The
dashboard supports wish moderation, photo uploads/captions/publication/order,
and video uploads/titles/descriptions/publication/order.

## Blessings & Wishes

The guestbook validates names, relations and message lengths on the server and
uses a honeypot plus minimum completion time for basic spam protection. New
wishes are saved with `pending` status and do not appear publicly until an
administrator approves them. Approved messages are fetched newest first.

## Photo gallery and wedding videos

Upload and manage media from `/admin` after signing in:

- Photos: JPEG, PNG, WebP or AVIF, up to 10 MB per image; multiple files can be
  selected, with an optional shared caption. Supported browsers optimize them
  to WebP (maximum 2,400 pixels on the longest edge) before storage.
- Videos: MP4, WebM or MOV, up to 250 MB per file; uploads use resumable TUS
  chunks. A title and optional description apply to the selected files.
- New uploads are published by default. Administrators can unpublish them,
  change their display order, update photo captions or video details, and
  permanently delete the database row and stored object.

Media is stored in private Supabase Storage buckets. The public page fetches
published metadata and time-limited signed URLs; the gallery has a responsive
grid and keyboard-accessible lightbox. Videos load only when selected and use
native play/pause controls without autoplay. No placeholder photographs or
videos are substituted when the gallery is empty.

The browser retains only temporary TUS upload-resume metadata. Uploaded media
and gallery records are stored in Supabase, not browser storage.

## Wedding schedule PDF

The supplied schedule is served from
`public/Shaadi and all events Schedule.pdf`. Guests can open it in the browser
or download it from the hero section and event schedule.

## Deployment

Deploy to Vercel by importing the project and configuring the two Supabase
environment variables in the project settings. Apply `supabase/schema.sql` to
the production Supabase project and create the administrator allowlist entry
before enabling the public guestbook.

Useful checks:

```bash
npm run typecheck
npm run lint
npm run build
```
