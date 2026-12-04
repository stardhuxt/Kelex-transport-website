# Kelex Transport Ltd website

The Kelex Transport Ltd website: a public homepage, plus an admin area where
the owner edits the wording, the "Why choose us" boxes, the photo gallery and
the colours. Built with Next.js, hosted on Vercel, with Supabase for the
database, the admin login and photo storage.

- Live site: https://www.kelextransport.com (domain bought on Namecheap, renews December 2027, auto-renew off)
- Backup address: https://kelex-transport-website.vercel.app
- Code: the `stardhuxt/Kelex-transport-website` repository on GitHub.
  Every change pushed to its `main` branch is published by Vercel
  automatically within a minute or two.

## The admin area

Open `/admin`, or click **Admin** at the very bottom of the homepage, and
sign in.

- Username: `admin`
- Password: kept by the owner. It is not written down anywhere in this code.

| Page | What it changes |
| --- | --- |
| Homepage sections | The wording of each section, the route stops, the contact buttons, which sections show, and their order |
| Why choose us | The coloured boxes. Add, edit, reorder or remove them |
| Photos | The homepage gallery. Upload any photo, including iPhone photos; large photos are made smaller automatically. Each photo shows its number in the gallery: drag it by its **Drag** handle (or use its arrows) and press **Done, save this order**. Removed photos are deleted for good 5 days later, or straight away with **Delete for good** |
| Appearance | The colour scheme: four presets, or any two colours of your own. Text always stays readable |

Adding or removing a box, photo, button or section never breaks the layout:
each one is a tile in a grid, so the rest close up or wrap.

Parts that are set in the code rather than in the admin: the photo behind
the slideshow, the three small slideshow cards, the office addresses and
maps, the advertisement box and the footer.

### Changing the admin password

1. Sign in at https://supabase.com/dashboard and open the
   **kelex-transport** project.
2. Open the **SQL Editor** and run this, with the new password between the
   quotes:

   ```sql
   update auth.users
   set encrypted_password = extensions.crypt('NEW-PASSWORD-HERE', extensions.gen_salt('bf')),
       updated_at = now()
   where email = 'admin@kelex.local';
   ```

3. Sign in to the website with `admin` and the new password.

## Keeping the database awake

Supabase's free plan pauses a project after about a week with too little
activity. While it is paused, the admin login fails and the site can't load
its live content. To stop that, Vercel runs a small job every day at 9:00
UTC (set in `vercel.json`) that opens `/api/keep-alive`. That makes one tiny
read from the database, which counts as activity. The same daily job also
deletes, for good, any photo that has been in "Removed" for more than 5 days.

To check it at any time, open `/api/keep-alive` on the live site:
`"ok": true` means the database is awake.

If the database is ever paused anyway, the login page says the admin system
can't be reached. Sign in at supabase.com, open **kelex-transport** and click
**Resume project**. Nothing is lost while it is paused.

## Running it on a computer

1. Install Node.js 20 or newer.
2. In a terminal in this folder, run `npm install`, then `npm run dev`.
3. Open http://localhost:3000.

This needs a `.env.local` file with the two Supabase settings shown in
`.env.example`. Keep that file private; it is never uploaded to GitHub.

## Setting it up on Vercel from scratch

1. In Vercel, choose **Add New Project** and import the GitHub repository.
2. Add two Environment Variables with the values from `.env.local`:
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Click **Deploy**. The daily keep-alive job is picked up from `vercel.json`.

## Where things are

- `app/`: the homepage, `/login`, `/admin` and the keep-alive job (`app/api/keep-alive`).
- `components/sections.tsx`: the homepage sections.
- `public/gallery/`: the photos carried over from the old site.
- `supabase/schema.sql`: the full database setup, only needed to rebuild the
  database in a new Supabase project.
