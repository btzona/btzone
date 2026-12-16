# BT's Extreme Metal Release Report

A public, week-over-week archive of Bryan Timmins's extreme metal release digests: black metal, death metal, grind, crust, sludge, and doom. Each week is a static page. Album titles link out when that week's note had a link.

**Public site:** https://extrememetalreport.com/

`www.extrememetalreport.com` redirects to that apex. A root [`CNAME`](CNAME) file contains `extrememetalreport.com` and nothing else. GitHub Pages reads it from the deployed site and serves the apex. The www hostname is not a second file: once its DNS record points at GitHub Pages, Pages redirects it to the apex. Page and asset links are relative, so the same files also open under `https://btzona.github.io/btzone/` while DNS is switching over.

The index lists weeks newest first. Under the title, genre labels filter the page (Black, Death, Grind · Crust, Sludge · Doom, Experimental). On a week page it shows that style and scrolls to the first matching `>> GENRE <<` section. On the index it keeps the weeks that include the genre and lists those releases across weeks. A week page groups releases under `>> GENRE <<` headings. Each line reads:

`Band - Album - MM/DD - genre - Country`

The album name is plain text. When a Spotify album page, a Bandcamp album page, or a YouTube video is known, a small gold label sits at the end of the line, in that order. A release can show any combination of those labels. Other links are left off.

Each row is one week, Friday through Friday, with no gap between them:

- Week of Sep 12–18, 2026
- Week of Sep 19–25, 2026 (includes the Sep 24 mid-week note and the Sep 26 catch-up)
- Week of Sep 26–Oct 2, 2026 (includes the Oct 3 catch-up)
- Week of Oct 3–9, 2026 (includes the Oct 10 catch-up)
- Week of Oct 10–16, 2026 (includes the Oct 17 catch-up)
- Week of Oct 18–23, 2026 (includes the Oct 24 catch-up)

A Saturday catch-up is not its own card or page. A band and album already on that week is kept once. Older catch-up addresses redirect to the week page. The last field is the band's country. Where that could not be verified, the line says Unknown. Spotify, Bandcamp, and YouTube labels are separate from that field.

## Pages

The site is plain HTML, CSS, and one small script. GitHub Pages does not need a build. `index.html` is at the repository root, with week pages in `weeks/`. `.nojekyll` is committed so Pages serves the files as they are. `CNAME` is committed beside them so the custom domain is part of the published root.

Publish from the `main` branch, folder `/` (root):

**Settings → Pages → Build and deployment → Source → Deploy from a branch → `main` → `/ (root)` → Save.**

The same files can be published by GitHub Actions. [`.github/workflows/pages.yml`](.github/workflows/pages.yml) copies the committed HTML, `.nojekyll`, and `CNAME` into the Pages artifact and calls `configure-pages` with `enablement: true`. The workflow checks that the artifact's `CNAME` is exactly `extrememetalreport.com`. A deploy that omitted that file would drop the custom domain on the next publish. Creating the Pages site the first time needs a token with `pages: write` and `administration: write`. The default `GITHUB_TOKEN` can deploy after the site exists; it cannot create it. If the workflow fails on that permission, use the branch setting above once, or set the source to GitHub Actions and re-run the workflow.

## Add a week

Put a digest at `digests/YYYY-MM-DD.txt`, then run:

```bash
node scripts/add-week.mjs digests/2026-10-23.txt \
  --slug 2026-10-23 \
  --title "Week of Oct 18–23, 2026" \
  --kind friday
```

A Saturday digest uses the same slug as the week it extends. It does not create a sibling page. `--retire` removes an older slug left over from when catch-ups were separate:

```bash
node scripts/add-week.mjs digests/2026-10-10.txt \
  --slug 2026-10-09 \
  --title "Week of Oct 3–9, 2026" \
  --kind saturday \
  --retire 2026-10-10
```

`--kind` is `friday`, `saturday`, or `midweek`. `saturday` merges into `--slug` and drops a release that is already on that week (same band and album). If that slug does not exist yet, the command creates it as the week page. Optional `--blurb` and `--sort` (defaults to the slug, which is how the index orders weeks, newest first). Run the Friday digest first, then the Saturday fold-in.

`scripts/seed.sh` rebuilds the six weeks already in the repo from `scripts/build-weeks.mjs`. That script folds each catch-up into its Friday week, drops a repeated band and album, and reads countries from `data/countries.json`. A null entry there is rendered as Unknown.

Digest format:

```text
>> BLACK METAL <<
Abaser - Esclaves de l'hiver de la tristesse (EP) - 10/20 - atmospheric black metal - Unknown | bandcamp: https://artist.bandcamp.com/album/name | spotify: https://open.spotify.com/album/id

>> SLUDGE / DOOM <<
Boss Keloid - Float & Aperture <https://artist.bandcamp.com/album/name> - 10/23 - progressive sludge metal - UK

Sources: where the week's note came from.
```

`spotify` has to be an `https://open.spotify.com/album/...` URL. `bandcamp` has to be an `https://....bandcamp.com/album/...` URL. `youtube` is optional: an `https://www.youtube.com/watch?v=...` or `https://youtu.be/...` URL is shown as a gold YouTube label when the line has one. A bare `<https://...>` or trailing `| https://...` is kept only when the host matches one of those. Artist pages, Apple Music, and label stores are not shown. Two different URLs for the same service on one line are dropped. Leave a label off when the page is not verified. `scripts/build-weeks.mjs` also fills gaps from `data/links.json`, which stores the same fields keyed by band and album. A null there means no verified page.

The command rewrites `data/catalog.json`, `index.html`, and `weeks/*.html`. Commit those files. To regenerate without parsing again:

```bash
node scripts/add-week.mjs --rebuild
```

`scripts/seed.sh` reloads every digest already in the repo.

## Side lists

J-Rod Core, Lenny's Stoner Corner, Deutschrap, Mzansi Drill & Trap, Jamaica Top 40, Baroque AF, and Buddy Rich are separate pages, not part of the weekly counts or the genre filters. The first four live in `data/special-jrod.json`, `data/special-lenny.json`, `data/special-deutschrap.json`, and `data/special-sa-hiphop.json`, one object per week slug. The week heading is the same label the archive already uses for that slug.

Rebuild the pages from those files:

```bash
node scripts/build-special.mjs
```

Add a week of rows. The JSON file has `jrod`, `lenny`, `deutschrap`, and `sahiphop` arrays. Each row is `band` (or `artist`), `album` (or `title`), `date` (`MM/DD`), `genre`, `country`, `spotify` (an album or track URL or null), `youtube` (a video URL or null), and `bandcamp` (an album URL or null). A repeated band and album stays one row. A link that was null is filled when the new row has one. Rows are not copied into `data/catalog.json`. Omit an array to leave that list unchanged for the week.

```bash
node scripts/add-special.mjs 2026-10-23 digests/special-2026-10-23.json
```

Jamaica Top 40 is the current chart, ranked `#1` through `#40`, not a week-grouped list. `data/special-jamaica-top40.json` is one snapshot: `as_of`, `updated_label`, `source`, and `tracks`. Each track is `rank`, `artist`, `title`, `subgenre`, `spotify` (a track or album URL or null), and `youtube` (a video URL or null). The page shows the chart date, the track count, and each row's rank, artist, title, and subgenre, with a gold Spotify or YouTube label when that URL is set. Replace the snapshot and rebuild the page with:

```bash
node scripts/update-jamaica-top40.mjs path/to/jamaica-top40.json
```

### Baroque AF

Baroque AF is new Baroque recordings, filed by composer, plus the odd stuff. It is a rolling window, not a week page, and it has no week slugs. The data file is `data/special-baroque-af.json`. The page keeps the last six months through `as_of`. A release dated on that cutoff day stays. Anything older drops off.

His favorites are pinned and stay on the page even when the window is empty: Biber, Locatelli, Geminiani, Veracini, Walther. Telemann follows, then Handel. Related obscure composers come next, A–Z, and only while they have a release in the window. Collections, for mixed programs, is last. Bach and Vivaldi are not on this page. The page is two sections: The Composers, then Curiosities. A composer heading links to that person's English Wikipedia article when the card has a `wiki` URL. Collections is not linked. A merge keeps a `wiki` value already in the file, and a new card can include one.

A gold violin pill labeled Baroque AF sits in the header on every page.

### Buddy Rich

Buddy Rich is a site page for the drummer and big-band leader, not a week list. The data file is `data/special-buddy-rich.json`: photographs, two short paragraphs, a Wikipedia link, and albums. Each album line is the title, the year, and a gold Spotify label when that album URL is set. The page is not merged by `scripts/add-special.mjs` and it is not part of the weekly digest.

A gold drum pill labeled Buddy Rich sits in the header on every page, with the other side-list pills.

`node scripts/build-special.mjs` rewrites this page with the other side lists.

```bash
node scripts/update-baroque.mjs path/to/baroque.json
```

`node scripts/build-special.mjs` rewrites that chart page with the other side lists. `node scripts/add-week.mjs --rebuild` and `node scripts/build-weeks.mjs` rewrite the side-list pages too, including Jamaica Top 40, Baroque AF, and Buddy Rich, and they keep those tags in the header of every page.

## Picture

The index photograph is Schammasch at Eindhoven Metal Meeting, 2016, by Grywnn, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Schammasch_@_Eindhoven_Metal_Meeting_2016_054.jpg). The page shows a short “Photo: Schammasch @ EMM 2016” caption. The full credit appears once, in the footer under Attributions. The site code is MIT. The photograph remains CC BY-SA 4.0.

## License

Site code is [MIT](LICENSE). Release titles and notes stay with the digests they came from.
