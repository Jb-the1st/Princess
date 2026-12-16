# Afterlight

A personal collection of short videos and photographs, made as a little book whose pages you turn. Media stays in Google Drive. No backend, no database.

**The idea:** a little book made with love. It opens from a rose cloth cover with a cream title plate, past heart-print endpapers, onto cream paper pages with four prints taped down on each. Pages turn like real paper: they curl from the corner and fall over the spine. On a computer it lies open showing two pages; on a phone it shows one page at a time. Tapping any print sends up a little burst of hearts and lifts it off the page, large, into the middle of the screen, where videos play at a proper size. Closing the book at the back cover sends up a shower of hearts.

---

## Run it

```bash
npm install
npm run dev        # http://localhost:5173 — draft notes are visible here
npm run build      # production build in dist/ — draft notes are left out
```

Until you add your files, the site shows plain toned frames in the real shapes, so you can judge the layout first.

## Your media

`src/content/manifest.json` already lists all 54 files from the "For jb" Drive folder (50 videos, 4 photos), in the order of `links.txt`. You don't need to run anything to get them on the page.

- Every file must be shared as **Anyone with the link → Viewer**, or its still and player won't load for visitors.
- Shapes fix themselves. Each entry starts as 9:16 (vertical, like Snapchat). When a file's still loads, the site measures it, and if the real shape differs (a landscape clip, say), its frame changes to match, so nothing is cropped.
- One limit: the layout is planned from the listed shapes. To have a landscape clip shown full-width edge to edge, change its `"aspect"` to `"16:9"` in the manifest.

### Adding or removing files later

Edit `manifest.json` by hand: copy an entry, give it a new `id` (`v51`, `p05`), and paste the file's ID (the part after `/d/` in its share link) as `driveId`. Delete an entry to remove a file. Alternatively, either command below rewrites the list for you; entries you've edited keep their settings.

- `npm run sync -- --links links.txt`: reads Drive share links from `links.txt`. Add the word `photo` on a photo's line.
- `npm run sync`: reads the folder with the Drive API (needs `DRIVE_API_KEY` and `DRIVE_FOLDER_ID` in `.env.local`; see `.env.example`). The key is used only on your computer and never goes into the website.

Add `--shuffle` to either to mix the order. The mix is the same every time.

## The manifest: `src/content/manifest.json`

```json
{ "id": "v07", "type": "video", "driveId": "1AbC…", "aspect": "9:16" }
```

| field | required | what it does |
|---|---|---|
| `id` | yes | stable name (`v07`, `p02`), used to place notes |
| `type` | yes | `video` or `photo` |
| `driveId` | yes | the Drive file ID |
| `aspect` | yes | shape as width:height. Ignored while `aspect` is set in `site.config.js` (it's `9:16` for everything) |
| `aspectLocked` | no | `true` stops the sync script from overwriting `aspect` (phone videos sometimes report a rotated size) |
| `src` | no | a self-hosted `.mp4` URL; the viewer then plays the file itself (see below) |
| `poster` | no | still image URL for a self-hosted video |
| `alt` | no | description for screen readers; defaults to "Photograph, 3 of 54" |
| `hidden` | no | `true` keeps the file out of the site without deleting it |

The order of the list is the order in the book: pieces 1–4 on the first page, 5–8 on the next, and so on.

### Pages

The book is built in `src/lib/pages.js`:

front cover · endpaper · pages of 4 pieces, with note pages between them · (an extra endpaper if needed) · back cover

Every media page is a grid of four 9:16 spaces, in one of three arrangements that take turns, so neighbouring pages differ:

| layout | what it looks like |
|---|---|
| `four` | a tidy two-by-two |
| `four-b` | all four leaning in towards the middle of the page |
| `four-c` | a gentle zig-zag |

Every second or third page (media pages 2, 4, 7, 9, 12 and 14 here), one space holds a **little reminder** card instead of a print. The piece that would have been there moves on to the next page, so all of them are still in the book, in order. The cards rotate through three styles: rose paper, sky-blue lined paper in handwriting, and a cream card with a fine border.

A last page with fewer than four pieces gets an arrangement for that number. To change how many pieces go on a page, change `perPage` in `buildPages`.

## Turning pages

- **Phone:** swipe, or drag a page corner.
- **Computer:** the arrow keys, the mouse wheel or trackpad (one page per gesture), or drag a page corner.
- **Anywhere:** the ‹ › buttons at the bottom, next to the page counter.

## Notes: `src/content/notes.json`

```json
{ "id": "n1", "after": "v04", "tone": "light", "text": "…", "draft": false }
```

Each note gets a page of its own, right after the page holding the piece it follows.

- `after`: the item the note follows. Leave it out to put the note right after the endpaper.
- `tone`: `light` is a letter on lined paper with tape and a heart seal; `quiet` is a few handwritten lines in blue ink.
- A blank line in `text` (`\n\n`) starts a new paragraph.
- `draft: true` keeps a note out of the live site while you work on it (it still shows in `npm run dev`).

The book comes with five notes written in your voice: an opening letter, two handwritten asides, a letter in the middle, and a last letter before the back cover. Change any of them to make them yours.

## Reminder cards: `src/content/affirmations.json`

`label` is the handwritten line at the top of each card ("a little reminder"; set it to `""` to hide it). `cards` is the list of words, used in order and repeated if there are more card spaces than lines. To change how often cards appear, edit `nextCardPage` in `src/lib/pages.js`.

## Title, covers and shape: `src/site.config.js`

The title, the handwritten line on the cover, the cover subtitle, the back cover's "with love," and signature, and `aspect`: the one shape every piece is shown at (`9:16`, Snapchat's). Set `aspect` to `null` to use each file's own shape instead.

---

## Video playback and Google Drive

Google Drive videos play inside Google's own player, embedded in an iframe from another site. The browser does not let this page control what happens inside that frame. That rules out:

- starting a Drive video automatically when it appears,
- pausing it from the page,
- muting or unmuting it from the page,
- styling or applying effects to the video itself.

So in the book it works like this:

1. On the page, every video is a still frame (Drive's thumbnail) with a **play** label.
2. Tapping it lifts it into the viewer, large in the middle of the screen, and loads its Drive player there. The visitor taps Drive's own play button to start it. Drive's controls handle sound and full screen.
3. Closing the viewer (the **close** button, Escape, or a tap outside the print) removes the player and stops the video. Only one can be open, so only one video ever plays.

**Untested here:** whether Drive's player starts by itself after loading varies by browser and isn't documented. Test on your own phones before launch.

### Playing your own files

For a video to start straight away when it opens, with sharper quality, it needs to be a plain file the page can control. Add `src` to any video:

```json
{ "id": "v07", "type": "video", "driveId": "1AbC…", "aspect": "9:16", "src": "https://…/v07.mp4" }
```

That video then plays in the viewer as soon as it opens, with ordinary video controls and no Drive player. This works per video, so you can move a few favourites first. Any static file host works, such as Cloudflare R2 or Vercel Blob. Export at 720p, H.264, around 2–4 Mbps.

Linking straight to Drive's download URL is not a good substitute. Larger files hit a virus-scan page, and Drive limits heavy traffic.

---

## Design decisions

- **Palette:** cream `#fcf5ec` and paper `#fffaf2`, rose cloth `#e7a3b4`, rosy pink `#f2a7bb` / `#e0738f`, soft blue `#a8c8ea` / `#5f8fc9`, a touch of peach, and warm plum-brown ink `#3a2630` for text.
- **Type:** Newsreader italic for titles, notes and the signature; Caveat, a handwriting face, for everything written in the margins (numbers, labels, the counter, quiet notes). Both are bundled with the site, so there are no calls to Google Fonts.
- **Covers:** rose cloth with a fine woven texture, a double cream rule, and a cream title plate with a hand-drawn heart and an engraved flourish that draw themselves in.
- **Endpapers:** pink and blue hearts, with an oval bookplate: "this little book is *For you*".
- **Pages:** cream paper with a fine grain and the shade of the fold along the spine, a handwritten page number at the foot.
- **Prints:** cream mats, a slight tilt, washi tape, handwritten numbers, the odd twinkling sparkle. They settle onto each page as it turns in and "develop" from a warm wash.
- **Viewer:** a tapped print lifts off the page with a spring into the middle of the screen over a soft veil, taped and numbered, while its spot on the page glows pink.
- **Page turns:** [StPageFlip](https://github.com/Nodlik/StPageFlip) (MIT, about 44 KB) does the paper curl, the shadows and corner dragging. Covers turn as hard boards; inside pages bend like paper. React fills each page through a portal, so the library can move the pages freely without fighting React.
- **Around the book:** hand-drawn doodles on the desk, in `src/components/Doodles.jsx`: a swaying tulip, a daisy whose petals slowly turn, a little rose, a leafy sprig, stars, a squiggle, a dotted swirl, hearts and an "xo", with small hearts floating up the sides. They draw themselves in when the page opens. They sit behind the book and ignore taps and clicks. On phones only a few small ones peek out from the corners.
- **Interface:** a pink-to-blue thread along the top showing how far through you are, the title in a pill inside the book, and page controls with a counter whose heart beats on every turn.
- **Reduced motion:** with "reduce motion" turned on, nothing drifts, draws or settles, and pages turn quickly.
- **Performance:** only the open pages (and the one turning) are displayed; the rest are hidden, and their stills load lazily, so they aren't fetched until their page is shown. At most one video player exists at a time. Every print reserves its exact shape, so nothing shifts while loading.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel: **Add New → Project**, import the repository. It detects Vite: build `npm run build`, output `dist`.
3. Deploy. No environment variables are needed, because the Drive key is used only by the sync script on your computer.

After that, `npm run sync`, commit and push, and Vercel redeploys.

`index.html` contains `<meta name="robots" content="noindex">` so search engines skip the site. Remove it if you want the site found.

## Before launch, check

- [ ] iPhone Safari and Android Chrome: swipe through the whole book; play a Drive video, turn the page, and check it stops.
- [ ] Desktop Chrome, Safari and Firefox: arrow keys, mouse wheel and trackpad turn one page per gesture; dragging a corner works; Tab reaches every play button.
- [ ] Reduced motion on (iOS: Settings → Accessibility → Motion): everything is visible and pages turn quickly.
- [ ] A slow connection (Chrome DevTools → Network → Slow 4G): stills arrive in order and nothing jumps.
- [ ] Every Drive file is shared as "Anyone with the link".
