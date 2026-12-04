# Kelex Transport Ltd website

The Kelex Transport website: a public homepage plus a staff admin area for
editing its wording, boxes, photos and colours. Built with Next.js and
Supabase (database and login).

## Run it on your computer

1. Install Node.js 20 or newer.
2. Open a terminal in this folder and run:

   ```
   npm install
   npm run dev
   ```

3. Open http://localhost:3000.

The `.env.local` file in this folder holds the keys for the Kelex Supabase
project, so the site shows the live content straight away. Keep that file
private. It is excluded from git by `.gitignore`.

## The admin area

Open `/admin` (or click "Admin" at the bottom of the homepage) and sign in.

- Username: `admin`
- Password: `1234`

**This login is temporary.** Change it before the site goes live (see
"Before going live" below).

| Page | What it changes |
| --- | --- |
| Homepage sections | The wording of each section, the route stops, the contact buttons, which sections show, and their order |
| Why choose us | The coloured boxes. Add, edit, reorder or remove them |
| Photos | The homepage gallery. Upload any photo (iPhone photos too; large ones are shrunk automatically). Drag photos by their number to arrange them, then press "Done, save this order". Removed photos are deleted for good after 5 days, or straight away with "Delete for good" |
| Appearance | The colour scheme: four presets, or any two colours of your own |

Adding or removing a box, photo, button or section never breaks the layout:
each one is a tile in a fixed grid, so the rest simply close up or wrap.

Fixed parts of the page (changed in the code, not in admin): the photo
behind the slideshow, the three small slideshow cards, the office details
and maps, the advertisement box and the footer.

## Putting it online (Vercel)

1. Put this folder in a GitHub repository (the `.env.local` file is not
   uploaded, which is correct).
2. In Vercel, choose "Add New Project" and import that repository.
3. Add these two Environment Variables, with the same values as in
   `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Click Deploy. No other settings need changing.

## Keeping the database awake

The free Supabase plan pauses a project after about a week with too little
activity. While paused, the admin login fails and the site cannot load its
live content. To prevent this for free, Vercel runs a small job once a day
(set in `vercel.json`) that calls `/api/keep-alive`, which makes one tiny
read from the database. You can open `/api/keep-alive` in a browser at any
time: `"ok": true` means the database is awake.

If it ever pauses anyway: sign in at supabase.com, open the project and
click **Resume project**.

## Before going live

- **Change the admin password.** In the Supabase dashboard go to
  Authentication, Users, pick the admin user and set a strong password.
  Then delete the `admin` shortcut (`TEMP_USERNAMES`) in
  `lib/actions/auth.ts` and sign in with the email address instead.
- Check the phone numbers, addresses and the advertisement wording once more.

## Where things are

- `app/` pages: the homepage, `/login` and `/admin`.
- `components/sections.tsx` the homepage sections.
- `public/gallery/` the 28 photos carried over from the old site.
- `supabase/schema.sql` the full database setup, only needed to recreate
  the database from scratch in a new Supabase project.
