# Nevada Theatre website

A plain static site: HTML pages + one events file. No WordPress, no database, no plugins.

| Page | What it shows |
|---|---|
| index.html | Home: hero, upcoming events, Onyx Downtown, NT Live, news, newsletter |
| events.html | Every upcoming performance in date order, filterable by series |
| calendar.html | Month calendar with posters. Click a day to open its shows; also a list view, search, and links to a month such as calendar.html#2027-02 |
| event.html?id=… | One show with all its performance dates and ticket link |
| gallery.html, contact.html | Gallery, contact, rentals, donate |

## Adding events
Everything event-related lives in `data/events.json`. A multi-day run is **one** entry with several `performances`:

```json
{
  "id": "short-unique-slug-2027",
  "title": "Show title",
  "presenter": "Who's putting it on",
  "series": "nevada-theatre",            // or onyx-downtown, nt-live
  "categories": ["Music"],
  "runLabel": "January 8 – 17, 2027",    // optional; auto-built if blank
  "image": "images/poster.jpg",
  "summary": "One line for cards",
  "description": ["Paragraph 1", "Paragraph 2"],
  "tickets": "https://…",
  "price": "$25 / $20 members",
  "performers": ["Jane Doe", "The Example Band (group)"],   // optional, for Google; "(group)" marks a band or company
  "organizer": { "name": "", "phone": "", "email": "", "website": "", "logo": "" },   // copy from data/organizers.json
  "performances": [
    { "date": "2027-01-08", "time": "19:30", "end": "21:30" },   // end is optional; only when the theatre or presenter states it
    { "date": "2027-01-10", "time": "14:00", "note": "Matinee" }
  ]
}
```
Past performances fade out automatically; nothing needs deleting. Run `python3 tools/check_events.py` before publishing.

### Venue (always the Nevada Theatre unless told otherwise)
Events have **no venue field**. Every event is at the default venue in `data/venue.json` (Nevada Theatre, 401 Broad Street, Nevada City, CA 95959), and that is what the site, the admin page and the Google event details all show. Only a show that really is somewhere else gets its own entry: `"venue": { "name": "", "street": "", "city": "", "region": "CA", "postalCode": "" }`.

### Organizers
`data/organizers.json` is the saved list of presenters (name, phone, email, website, logo, and the usual "presents" line), brought over from the old WordPress site. When adding an event, copy the matching organizer's details into the event's `organizer`. The admin page does this from a dropdown, and adds anyone new to the list.

## Email → event workflow
1. When an event email arrives from the theatre, put the Gmail label **NT Events** on it (or a Gmail filter does it automatically).
2. Claude (on a daily schedule, or when asked) reads labeled emails, pulls out title, presenter, every date/time, tickets, price and description, adds them to `data/events.json`, runs the checker and publishes.
   - Poster: every event needs one. Download the image attached to the email (or, failing that, the main image inside the email body), shrink it to at most 1600 px on the long side, save it as a JPG in `assets/uploads/` and put that path in `image`. Never link to a picture on another website. If the email has no usable image, add the event anyway with `image` left empty (the site then shows `assets/event-fallback.svg`) and say so clearly in the summary so a poster can be added on the admin page.
   - Venue: leave it out, so the event is at the Nevada Theatre. Add a `venue` only if the email clearly names a different place.
   - Organizer: match the presenter in the email to `data/organizers.json` by name (ignore case, "presents", "Productions" and similar) and copy that entry into `organizer`. If nobody matches, add a new entry to the list with whatever contact details the email gives, and mention it in the summary.
3. Claude then moves the email to **NT Events/Added** and posts a summary of what it added, flagging anything unclear (e.g. a missing time).

## Images
- **Event posters** live in `assets/uploads/` (the admin page shrinks and saves them there; email imports do the same). An event without one shows `assets/event-fallback.svg`, the admin list tags it "No poster", and `tools/check_events.py` prints a note.
- **Small copies are automatic.** On every publish, `tools/build.py` makes WebP copies (160 to 1800 px wide) of every picture in `assets/uploads/`, `assets/ig/` and `assets/wp/`, however it arrived, and each screen downloads only the size it needs. The originals stay as they are and are the fallback. Nothing to do by hand. In `assets/site.js`, draw pictures with `picSet`, `fill` or `cover` rather than a bare `src` or a CSS background, so they get the small copies.
- **Pictures still on the old WordPress site** (header logo, home page photos, gallery, organizer logos, older posters): before WordPress is switched off, run Actions → **Copy images from WordPress** once. It downloads each one into `assets/wp/`, rewrites the addresses in the pages and data files, and republishes. It lists anything it could not copy and can be run again. `python3 tools/import_wp_images.py --dry-run` shows the list.

## Look and motion
The layout and movement follow the original WordPress site: white header over the home photo, dropdown menus, the event slider (moves every 6 seconds; pauses under the mouse), hill-shaped section edges, logos that fade in, gallery tiles that swing up, and the slide-in phone menu. It is all in `assets/site.js` and `assets/style.css`, with no libraries. Visitors whose device asks for reduced motion see none of it. The film's YouTube id and the PayPal account are at the top of `assets/site.js`.

The events lists show 10 at a time and the Onyx Downtown and National Theatre Live posters 6 at a time, with a **Load More** button. Change the numbers at `LIST_STEP` and `POSTER_STEP` in `assets/site.js`.

The footer on every page is a drawing of the theatre at night (`facade()` and `tonight()` in `assets/site.js`). It fills itself in from `data/events.json`: the next show, its poster in the case by the door, and the two shows after it. The upstairs windows light up on a day with a show, and the moon is drawn at its real phase. Hidden and off-site shows are left out. Nothing needs updating by hand. The office hours are written in the footer, in `contact.html` and in `PAGES.contact`.

The typefaces (Oswald and Arvo) are served from `assets/fonts/`, so pages don't wait on Google Fonts.

## Instagram feed
The home page grid reads `data/instagram.json`. A GitHub Action (`.github/workflows/instagram.yml`) refreshes it every night and saves the images into `assets/ig/`, so nothing loads from Instagram itself.

One-time setup (about 15 minutes):
1. Make sure @nevadatheatre is a **Professional** account (Business or Creator) in the Instagram app: Settings → Account type and tools.
2. At developers.facebook.com, create an app, choose **Business** as the type, and add the **Instagram** product.
3. Under Instagram → *API setup with Instagram business login*, add @nevadatheatre as a tester if asked, click **Generate token**, log in to Instagram and copy the token.
4. In this repo: Settings → Secrets and variables → Actions → **New repository secret**: name `IG_TOKEN`, paste the token.
5. So the token can renew itself: create a fine-grained GitHub token (github.com/settings/personal-access-tokens) limited to this repo with **Secrets: read and write**, and save it as a second secret named `SECRETS_PAT`.
6. Actions tab → *Update Instagram feed* → **Run workflow** to fill the feed right away.

If the token ever lapses, the workflow opens an issue in this repo; repeat steps 3–4.

## Admin page (no code needed)
`admin/` is a point-and-click page for adding, editing and deleting events (including multi-day runs and posters) and managing the Gallery photos. It saves straight to this repository through GitHub, so there is no server or extra service.

- Open `https://<site address>/admin/`.
- Sign in once per computer with a GitHub fine-grained token limited to this repo with **Contents: Read and write**.
- Set the repo name in `admin/config.js` so people don't have to type it.
- Uploaded pictures are resized in the browser and saved to `assets/uploads/`.
- `admin/?demo` is a practice mode that saves nothing.

### Hiding a show
**Hide** next to an event on the admin page takes it off the website without deleting it; **Show** puts it back. It sets `"hidden": true` on the event in `data/events.json`. The build then leaves it out everywhere: listings, its own page, the sitemap, the Google event details and the published data file. The repository itself is public, so a hidden show is off the website but not secret.

## Visitor stats
Page views are counted by [GoatCounter](https://www.goatcounter.com), which is free for a site this size and uses no cookies. The account belongs to the theatre. To switch it on, put the account name in `stats` at the top of `assets/site.js` (`nevadatheatre` for `nevadatheatre.goatcounter.com`); empty means off. The numbers are at `https://<account name>.goatcounter.com`. The admin page is not counted.

## Publishing and search engines (automatic)
`.github/workflows/deploy.yml` runs `tools/build.py` on every change and publishes the result to GitHub Pages (repo Settings → Pages → Source: **GitHub Actions**). The build adds, from `data/events.json` alone:

- a finished page per show at `events/<id>/`, readable without JavaScript
- schema.org Event data (one entry per performance, with the ticket link) so Google can list the shows
- title, description, canonical link, icon and share image on every page
- a wide share image per show, with the whole poster on it, for Facebook, texts and other link previews
- plain links to every upcoming show on the home, events and calendar pages, so search engines find shows that sit behind a button
- `sitemap.xml`, `robots.txt` and a 404 page
- redirects from old addresses, listed in `data/redirects.json` (add a line there if a page ever moves)

Every page is marked `noindex` unless the site is built for exactly `https://nevadatheatre.com`, so test copies can't compete with the live site in Google.

`.github/workflows/hostrocket.yml` also copies the site to the theatre's web host, HostRocket. Setup, launch and how to go back: [hosting/LAUNCH.md](hosting/LAUNCH.md).

The site's address is picked up from the Pages settings, so nothing changes in the code when the domain is switched. To try a build locally: `python3 tools/build.py --out _site --url http://localhost:8000` then `python3 -m http.server -d _site`.
