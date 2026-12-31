/**
 * Side lists for J-Rod Core, Lenny's Stoner Corner, Deutschrap, and Mzansi Drill & Trap,
 * plus the Jamaica Top 40 chart, the Baroque AF page, the Buddy Rich page,
 * and Sacred Extremity.
 * Stored apart from data/catalog.json.
 * The week lists are one object per week slug. The chart is one current snapshot.
 * Baroque AF is one rolling six-month file, not a week list.
 * Buddy Rich and Sacred Extremity are site pages. They are not week lists
 * and are not part of the weekly digest.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  attributions,
  escapeHtml,
  familiesFor,
  familiesIn,
  genreNav,
  navRow,
  pageShell,
  renderOutlinks,
  unique,
} from "./chrome.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const catalogPath = join(root, "data", "catalog.json");

export const LISTS = [
  {
    id: "jrod",
    key: "jrod",
    file: "special-jrod.json",
    page: "jrod-core.html",
    title: "J-Rod Core",
    tagline: "Deathcore picks for J-Rod.",
    description: "Deathcore for J-Rod: breakdowns, slams, and the heavy stuff.",
  },
  {
    id: "lenny",
    key: "lenny",
    file: "special-lenny.json",
    page: "lennys-stoner-corner.html",
    title: "Lenny's Stoner Corner",
    tagline: "Thick fuzz, slow riffs, and doom for Lenny.",
    description: "Stoner rock, stoner metal, and doom for Lenny.",
  },
  {
    id: "deutschrap",
    key: "deutschrap",
    file: "special-deutschrap.json",
    page: "deutschrap.html",
    title: "Deutschrap",
    tagline: "German rap and trap, hand-picked for J-Rod.",
    description: "German rap and trap, hand-picked for J-Rod.",
  },
  {
    id: "sahiphop",
    key: "sahiphop",
    file: "special-sa-hiphop.json",
    page: "sa-hiphop.html",
    title: "Mzansi Drill & Trap",
    tagline: "Hard South African trap, drill, and street rap.",
    description: "Hard South African trap, drill, and street rap.",
  },
];

export const CHARTS = [
  {
    id: "jamaica",
    file: "special-jamaica-top40.json",
    page: "jamaica-top40.html",
    title: "Jamaica Top 40",
    tagline: "Current Top 40 dancehall and reggae in Jamaica, updated weekly.",
    description: "Current Top 40 dancehall and reggae in Jamaica, updated weekly.",
  },
];

export const BAROQUE = {
  id: "baroque",
  file: "special-baroque-af.json",
  page: "baroque-af.html",
  title: "Baroque AF",
  tagline: "New Baroque recordings, filed by composer, plus the odd stuff.",
  description: "New Baroque recordings, filed by composer, plus the odd stuff.",
};

export const BUDDY_RICH = {
  id: "buddyrich",
  file: "special-buddy-rich.json",
  page: "buddy-rich.html",
  title: "Buddy Rich",
  tagline: "Drummer and big-band leader, 1917–1987.",
  description: "Buddy Rich, drummer and big-band leader.",
};

export const SACRED = {
  id: "sacred",
  file: "special-sacred-extremity.json",
  page: "sacred-extremity.html",
  title: "Sacred Extremity",
  tagline: "Extreme metal with faith at its core: unblack metal, Christian death metal, and the paths of India and Buddhism.",
  description: "Extreme metal with faith at its core: unblack metal, Christian death metal, and the paths of India and Buddhism.",
};

const BAROQUE_INTRO =
  "Baroque AF is named after BT's own playlist. The composers here are his favorites: Biber, Locatelli, Geminiani, Veracini and Walther, the fiery violin virtuosos of the Italian and Austro-German Baroque, plus Telemann and Handel. Around them we've added the lesser-known names, the teachers, students and rivals who left only a handful of works. Under Curiosities you'll find the unusual ones: odd instruments, unlikely ensembles and crossovers that put a strange spin on this music. Everything here came out in the last six months.";

export function listPath(list) {
  return join(root, "data", list.file);
}

export function entryKey(entry) {
  return `${entry.band} ${entry.album}`.toLowerCase().replace(/\s+/g, " ").trim();
}

function sortKey(value) {
  return String(value || "").replace(/^[^0-9A-Za-z\u0400-\u04FF]+/, "");
}

export function compareEntries(a, b) {
  const band = sortKey(a.band).localeCompare(sortKey(b.band), "en", { sensitivity: "base" });
  if (band) return band;
  return sortKey(a.album).localeCompare(sortKey(b.album), "en", { sensitivity: "base" });
}

function canonicalYoutube(value) {
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  if (host === "youtu.be") {
    const id = parsed.pathname.split("/").filter(Boolean)[0] || "";
    if (/^[\w-]{6,}$/.test(id)) return `https://www.youtube.com/watch?v=${id}`;
    return null;
  }
  if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
    const query = parsed.searchParams.get("v");
    if (query && /^[\w-]{6,}$/.test(query)) return `https://www.youtube.com/watch?v=${query}`;
    const shorts = parsed.pathname.match(/^\/(?:shorts|embed)\/([\w-]{6,})/);
    if (shorts) return `https://www.youtube.com/watch?v=${shorts[1]}`;
  }
  return null;
}

export function cleanUrl(url, kind) {
  if (url == null) return null;
  const value = String(url).trim();
  if (!value) return null;
  if (kind === "spotify" && /^https:\/\/open\.spotify\.com\/(?:album|track)\/[A-Za-z0-9]+\/?$/.test(value)) {
    return value.replace(/\/$/, "");
  }
  if (kind === "bandcamp" && /^https:\/\/[a-z0-9.-]+\.bandcamp\.com\/album\/[^?#\s]+$/i.test(value)) return value;
  if (kind === "youtube") return canonicalYoutube(value) || undefined;
  return undefined;
}

const sourceNote = /\s*\([^)]*(?:Bandcamp|Metal Injection|\bMA\b|Metal Archives|archive|artist tags|per MA)[^)]*\)/gi;

export function publicGenre(genre) {
  return String(genre || "")
    .replace(sourceNote, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([;/])/g, " $1")
    .replace(/\s{2,}/g, " ")
    .replace(/^[;/]\s*/, "")
    .replace(/\s*[;/]\s*$/, "")
    .trim();
}

export function normalizeEntry(raw) {
  const band = String(raw.band || raw.artist || "").trim();
  const album = String(raw.album || raw.title || "").trim();
  if (!band || !album) return null;
  const spotify = cleanUrl(raw.spotify, "spotify");
  const bandcamp = cleanUrl(raw.bandcamp, "bandcamp");
  const youtube = cleanUrl(raw.youtube, "youtube");
  return {
    band,
    album,
    date: String(raw.date || "").trim(),
    genre: publicGenre(raw.genre),
    country: String(raw.country || "").trim() || "Unknown",
    spotify: spotify || null,
    youtube: youtube || null,
    bandcamp: bandcamp || null,
    spotifyRejected: spotify === undefined,
    youtubeRejected: youtube === undefined,
    bandcampRejected: bandcamp === undefined,
  };
}

export function readList(list) {
  try {
    const data = JSON.parse(readFileSync(listPath(list), "utf8"));
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error(`${list.file} must be an object keyed by week slug`);
    }
    return data;
  } catch (err) {
    if (err.code === "ENOENT") return {};
    throw err;
  }
}

export function writeList(list, data) {
  const slugs = Object.keys(data).sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
  const ordered = {};
  for (const slug of slugs) {
    const week = data[slug] || {};
    const releases = [...(week.releases || [])].sort(compareEntries).map((release) => ({
      band: release.band,
      album: release.album,
      date: release.date,
      genre: publicGenre(release.genre),
      country: release.country,
      spotify: release.spotify || null,
      youtube: release.youtube || null,
      bandcamp: release.bandcamp || null,
    }));
    const stored = { releases };
    if (week.title) stored.title = week.title;
    ordered[slug] = stored;
  }
  writeFileSync(listPath(list), JSON.stringify(ordered, null, 2) + "\n");
}

function readCatalogWeeks() {
  try {
    const catalog = JSON.parse(readFileSync(catalogPath, "utf8"));
    return Array.isArray(catalog.weeks) ? catalog.weeks : [];
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

function weekTitle(slug, week, titles) {
  if (titles[slug]) return titles[slug];
  if (week && week.title) return String(week.title);
  throw new Error(
    `No week label for ${slug}. Add that week to the catalog, or set "title" on that week in the side-list file.`
  );
}

function renderEntry(release) {
  const album = `<span class="album">${escapeHtml(release.album)}</span>`;
  return `<li class="rel"><span class="band">${escapeHtml(release.band)}</span><span class="sep"> - </span>${album}<span class="sep"> - </span><span class="date">${escapeHtml(release.date)}</span><span class="sep"> - </span><span class="style">${escapeHtml(publicGenre(release.genre))}</span><span class="sep"> - </span><span class="place">${escapeHtml(release.country)}</span>${renderOutlinks(release)}</li>`;
}

function renderListPage(list, data, families) {
  const titles = Object.fromEntries(readCatalogWeeks().map((week) => [week.slug, week.title]));
  const slugs = Object.keys(data).sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
  const weeks = slugs
    .map((slug) => {
      const week = data[slug] || {};
      const releases = [...(week.releases || [])].sort(compareEntries);
      return { slug, title: weekTitle(slug, week, titles), releases };
    })
    .filter((week) => week.releases.length);
  const sections = weeks
    .map((week) => {
      const items = week.releases.map(renderEntry).join("\n");
      return `<section class="special-week" id="week-${escapeHtml(week.slug)}">
  <h2>${escapeHtml(week.title)}</h2>
  <p class="section-count">${week.releases.length} release${week.releases.length === 1 ? "" : "s"}</p>
  <ul class="releases">
${items}
  </ul>
</section>`;
    })
    .join("\n");
  const body = `<header class="mast">
  <p class="home-row">
    <a class="wordmark" href="index.html">Extreme Metal Release Report</a>
    <a class="back" href="index.html">← All weeks</a>
  </p>
  <h1 class="side-title">${escapeHtml(list.title)}</h1>
</header>
${navRow(genreNav("index.html", families), "", list.id)}
<p class="lede">${escapeHtml(list.tagline)}</p>
<main id="content">
  ${sections || `<p class="empty">No releases on this list yet.</p>`}
</main>
${attributions(`<a href="index.html">All weeks</a>`)}`;
  return pageShell({
    title: `${list.title} · BT's Extreme Metal Release Report`,
    description: list.description,
    depth: 0,
    path: list.page,
    body,
  });
}

export function catalogFamilies(weeks) {
  const annotated = weeks.map((week) => {
    const families = unique(
      (week.sections || []).flatMap((section) =>
        (section.releases || []).flatMap((release) => familiesFor(section.genre, release.genre))
      )
    );
    return { families };
  });
  return familiesIn(annotated);
}

export function readChart(chart) {
  try {
    const data = JSON.parse(readFileSync(listPath(chart), "utf8"));
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error(`${chart.file} must be an object`);
    }
    if (data.tracks != null && !Array.isArray(data.tracks)) {
      throw new Error(`${chart.file} tracks must be an array`);
    }
    return data;
  } catch (err) {
    if (err.code === "ENOENT") return { as_of: "", updated_label: "", tracks: [] };
    throw err;
  }
}

export function normalizeChart(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Chart JSON must be an object with as_of, updated_label, and tracks");
  }
  const asOf = String(raw.as_of || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(asOf)) {
    throw new Error(`as_of must look like 2026-11-26, got ${raw.as_of == null ? "" : raw.as_of}`);
  }
  const updatedLabel = String(raw.updated_label || "").trim();
  if (!updatedLabel) throw new Error("updated_label is required");
  if (!Array.isArray(raw.tracks) || !raw.tracks.length) {
    throw new Error("tracks must be a non-empty array");
  }
  const tracks = raw.tracks.map((row, index) => {
    if (!row || typeof row !== "object" || Array.isArray(row)) {
      throw new Error(`Track ${index + 1} must be an object`);
    }
    const rank = Number(row.rank);
    const artist = String(row.artist || row.band || "").trim();
    const title = String(row.title || row.album || "").trim();
    const subgenre = publicGenre(row.subgenre || row.genre || "");
    if (!Number.isInteger(rank) || rank < 1) {
      throw new Error(`Track ${index + 1} needs a rank of 1 or more`);
    }
    if (!artist || !title) {
      throw new Error(`Track #${rank} needs an artist and a title`);
    }
    const spotify = cleanUrl(row.spotify, "spotify");
    const youtube = cleanUrl(row.youtube, "youtube");
    const label = `#${rank} ${artist} - ${title}`;
    if (spotify === undefined) console.error(`Dropped a Spotify URL that is not a track or album page: ${label}`);
    if (youtube === undefined) console.error(`Dropped a YouTube URL that is not a video page: ${label}`);
    return {
      rank,
      artist,
      title,
      subgenre,
      spotify: spotify || null,
      youtube: youtube || null,
    };
  });
  tracks.sort((a, b) => a.rank - b.rank);
  const seen = new Set();
  for (const track of tracks) {
    if (seen.has(track.rank)) throw new Error(`Duplicate rank #${track.rank}`);
    seen.add(track.rank);
  }
  const source = String(raw.source || "").trim();
  return {
    as_of: asOf,
    updated_label: updatedLabel,
    ...(source ? { source } : {}),
    tracks,
  };
}

export function replaceChart(chart, payload) {
  const saved = normalizeChart(payload);
  writeFileSync(listPath(chart), JSON.stringify(saved, null, 2) + "\n");
  return saved;
}

function renderChartTrack(track) {
  const rank = Number(track.rank);
  const label = Number.isInteger(rank) && rank > 0 ? `#${rank}` : "#";
  return `<li class="rel chart-row"><span class="rank">${escapeHtml(label)}</span><span class="chart-line"><span class="band">${escapeHtml(track.artist || "")}</span><span class="sep"> - </span><span class="album">${escapeHtml(track.title || "")}</span><span class="sep"> - </span><span class="style">${escapeHtml(publicGenre(track.subgenre || ""))}</span>${renderOutlinks({ spotify: track.spotify, youtube: track.youtube })}</span></li>`;
}

function renderChartPage(chart, data, families) {
  const tracks = [...(Array.isArray(data.tracks) ? data.tracks : [])].sort(
    (a, b) => Number(a.rank) - Number(b.rank)
  );
  const count = tracks.length;
  const meta = data.updated_label
    ? `Updated ${data.updated_label} · ${count} track${count === 1 ? "" : "s"}`
    : `${count} track${count === 1 ? "" : "s"}`;
  const section = count
    ? `<p class="chart-meta">${escapeHtml(meta)}</p>
  <ol class="chart">
${tracks.map(renderChartTrack).join("\n")}
  </ol>`
    : `<p class="empty">No tracks on this chart yet.</p>`;
  const body = `<header class="mast">
  <p class="home-row">
    <a class="wordmark" href="index.html">Extreme Metal Release Report</a>
    <a class="back" href="index.html">← All weeks</a>
  </p>
  <h1 class="side-title">${escapeHtml(chart.title)}</h1>
</header>
${navRow(genreNav("index.html", families), "", chart.id)}
<p class="lede">${escapeHtml(chart.tagline)}</p>
<main id="content">
  ${section}
</main>
${attributions(`<a href="index.html">All weeks</a>`)}`;
  return pageShell({
    title: chart.title,
    description: chart.description,
    depth: 0,
    path: chart.page,
    body,
  });
}

const PINNED_NAMES = ["Biber", "Locatelli", "Geminiani", "Veracini", "Walther"];
const CANON_NAMES = {
  biber: "Biber",
  locatelli: "Locatelli",
  geminiani: "Geminiani",
  veracini: "Veracini",
  walther: "Walther",
  telemann: "Telemann",
  handel: "Handel",
  collections: "Collections",
};

function isRealDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function shiftMonths(iso, months) {
  const [year, month, day] = iso.split("-").map(Number);
  const anchor = new Date(Date.UTC(year, month - 1 + months, 1));
  const last = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() + 1, 0)).getUTCDate();
  const shifted = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth(), Math.min(day, last)));
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function canonName(name) {
  const trimmed = String(name || "").trim();
  return CANON_NAMES[trimmed.toLocaleLowerCase("en")] || trimmed;
}

function nameKey(name) {
  return canonName(name).toLocaleLowerCase("en");
}

function releaseKey(release) {
  return `${release.artist} ${release.album}`.toLowerCase().replace(/\s+/g, " ").trim();
}

function forcedPinned(name) {
  return PINNED_NAMES.includes(canonName(name));
}

function isProtectedComposer(card) {
  const name = canonName(card.name);
  if (PINNED_NAMES.includes(name)) return true;
  if (name === "Telemann" || name === "Handel" || name === "Collections") return true;
  return Boolean(card.pinned);
}

function composerGroup(card) {
  const name = canonName(card.name);
  const pin = PINNED_NAMES.indexOf(name);
  if (pin !== -1) return { group: 0, index: pin };
  if (name === "Telemann") return { group: 1, index: 0 };
  if (name === "Handel") return { group: 1, index: 1 };
  if (name === "Collections") return { group: 3, index: 0 };
  if (card.pinned) return { group: 0, index: PINNED_NAMES.length };
  return { group: 2, index: 0 };
}

function compareComposers(a, b) {
  const left = composerGroup(a);
  const right = composerGroup(b);
  if (left.group !== right.group) return left.group - right.group;
  if (left.index !== right.index) return left.index - right.index;
  return a.name.localeCompare(b.name, "en", { sensitivity: "base" });
}

function byNewest(a, b) {
  if (a.date === b.date) return 0;
  return a.date < b.date ? 1 : -1;
}

function copyRelease(release) {
  const row = {
    artist: release.artist,
    album: release.album,
    date: release.date,
    form: release.form || "",
    country: release.country || "",
    label: release.label || "",
    spotify: release.spotify || null,
    bandcamp: release.bandcamp || null,
    youtube: release.youtube || null,
  };
  if (Array.isArray(release.composers) && release.composers.length) row.composers = [...release.composers];
  return row;
}

function assignRelease(existing, incoming) {
  let changed = false;
  for (const key of ["date", "form", "country", "label"]) {
    if ((existing[key] || "") !== (incoming[key] || "")) {
      existing[key] = incoming[key] || "";
      changed = true;
    }
  }
  for (const key of ["spotify", "bandcamp", "youtube"]) {
    if (!existing[key] && incoming[key]) {
      existing[key] = incoming[key];
      changed = true;
    }
  }
  if (incoming.composers && incoming.composers.length) {
    const prev = existing.composers || [];
    if (prev.join("\n") !== incoming.composers.join("\n")) {
      existing.composers = [...incoming.composers];
      changed = true;
    }
  }
  return changed;
}

function cleanWiki(value, name) {
  if (canonName(name) === "Collections") return null;
  if (value == null) return null;
  const url = String(value).trim();
  if (!url) return null;
  if (/^https:\/\/en\.wikipedia\.org\/wiki\/[^#?\s]+$/.test(url)) return url;
  console.error(`Dropped a Wikipedia URL that is not an English article: ${canonName(name) || name}`);
  return null;
}

function normalizeWindow(window) {
  if (window == null) return null;
  if (typeof window !== "object" || Array.isArray(window)) {
    throw new Error("window must be an object with from and to");
  }
  const from = String(window.from || "").trim();
  const to = String(window.to || "").trim();
  if (!isRealDate(from) || !isRealDate(to)) {
    throw new Error("window.from and window.to must be real dates (YYYY-MM-DD)");
  }
  if (from > to) throw new Error("window.from must be on or before window.to");
  return { from, to };
}

function normalizeBaroqueRelease(raw, where) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error(`${where} must be an object`);
  }
  const artist = String(raw.artist || raw.band || "").trim();
  const album = String(raw.album || raw.title || "").trim();
  if (!artist || !album) throw new Error(`${where} needs an artist and an album`);
  const date = String(raw.date || "").trim();
  const who = `${artist} - ${album}`;
  if (!isRealDate(date)) {
    throw new Error(`${who} needs a real date (YYYY-MM-DD), got ${raw.date == null ? "" : raw.date}`);
  }
  const spotify = cleanUrl(raw.spotify, "spotify");
  const bandcamp = cleanUrl(raw.bandcamp, "bandcamp");
  const youtube = cleanUrl(raw.youtube, "youtube");
  if (spotify === undefined) console.error(`Dropped a Spotify URL that is not an album or track page: ${who}`);
  if (bandcamp === undefined) console.error(`Dropped a Bandcamp URL that is not an album page: ${who}`);
  if (youtube === undefined) console.error(`Dropped a YouTube URL that is not a video page: ${who}`);
  const release = {
    artist,
    album,
    date,
    form: String(raw.form || "").trim(),
    country: String(raw.country || "").trim(),
    label: String(raw.label == null ? "" : raw.label).trim(),
    spotify: spotify || null,
    bandcamp: bandcamp || null,
    youtube: youtube || null,
  };
  if (raw.composers != null) {
    if (!Array.isArray(raw.composers)) throw new Error(`${who} composers must be an array`);
    const names = raw.composers.map((name) => String(name || "").trim()).filter(Boolean);
    if (names.length) release.composers = names;
  }
  return release;
}

function normalizeComposerCard(raw, index) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error(`Composer ${index + 1} must be an object`);
  }
  const name = canonName(raw.name);
  if (!name) throw new Error(`Composer ${index + 1} needs a name`);
  if (!Array.isArray(raw.releases)) throw new Error(`${name} releases must be an array`);
  const dates = raw.dates == null || !String(raw.dates).trim() ? null : String(raw.dates).trim();
  return {
    name,
    dates,
    pinned: forcedPinned(name) || Boolean(raw.pinned),
    wiki: cleanWiki(raw.wiki, name),
    releases: raw.releases.map((row, rowIndex) => normalizeBaroqueRelease(row, `${name} release ${rowIndex + 1}`)),
  };
}

export function normalizeBaroque(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Baroque JSON must be an object with composers and curiosities");
  }
  if (!Array.isArray(raw.composers)) throw new Error("composers must be an array");
  if (!Array.isArray(raw.curiosities)) throw new Error("curiosities must be an array");
  const asOf = String(raw.as_of || "").trim();
  if (asOf && !isRealDate(asOf)) {
    throw new Error(`as_of must look like 2026-12-01, got ${raw.as_of}`);
  }
  const byName = new Map();
  raw.composers.map(normalizeComposerCard).forEach((card) => {
    const key = nameKey(card.name);
    const prior = byName.get(key);
    if (!prior) {
      byName.set(key, card);
      return;
    }
    if (card.dates) prior.dates = card.dates;
    prior.pinned = prior.pinned || card.pinned;
    if (card.wiki) prior.wiki = card.wiki;
    prior.releases.push(...card.releases);
  });
  return {
    title: String(raw.title || "").trim(),
    as_of: asOf,
    window: normalizeWindow(raw.window),
    composers: [...byName.values()],
    curiosities: raw.curiosities.map((row, index) => normalizeBaroqueRelease(row, `Curiosity ${index + 1}`)),
  };
}

export function readBaroque() {
  try {
    const data = JSON.parse(readFileSync(listPath(BAROQUE), "utf8"));
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error(`${BAROQUE.file} must be an object`);
    }
    if (data.composers != null && !Array.isArray(data.composers)) {
      throw new Error(`${BAROQUE.file} composers must be an array`);
    }
    if (data.curiosities != null && !Array.isArray(data.curiosities)) {
      throw new Error(`${BAROQUE.file} curiosities must be an array`);
    }
    return {
      title: String(data.title || BAROQUE.title),
      as_of: String(data.as_of || ""),
      window: data.window && typeof data.window === "object" ? data.window : null,
      composers: Array.isArray(data.composers) ? data.composers : [],
      curiosities: Array.isArray(data.curiosities) ? data.curiosities : [],
    };
  } catch (err) {
    if (err.code === "ENOENT") {
      return { title: BAROQUE.title, as_of: "", window: null, composers: [], curiosities: [] };
    }
    throw err;
  }
}

function usableWindow(window) {
  if (!window || typeof window !== "object" || Array.isArray(window)) return null;
  const from = String(window.from || "").trim();
  const to = String(window.to || "").trim();
  if (!isRealDate(from) || !isRealDate(to) || from > to) return null;
  return { from, to };
}

function mergeReleaseList(releases, incoming, asOf, cutoff, addedSet, updatedSet) {
  let pruned = 0;
  const seen = new Map(releases.map((release) => [releaseKey(release), release]));
  for (const release of incoming) {
    const key = releaseKey(release);
    const prior = seen.get(key);
    if (release.date > asOf) {
      console.error(
        `Skipped a release dated after ${asOf}: ${release.artist} - ${release.album} (${release.date})`
      );
      continue;
    }
    if (prior) {
      if (assignRelease(prior, release) && !addedSet.has(prior)) updatedSet.add(prior);
      continue;
    }
    if (release.date < cutoff) {
      pruned += 1;
      continue;
    }
    const row = copyRelease(release);
    seen.set(key, row);
    releases.push(row);
    addedSet.add(row);
  }
  return pruned;
}

function sweepOld(releases, cutoff) {
  const kept = [];
  let pruned = 0;
  for (const release of releases) {
    if (release.date < cutoff) {
      pruned += 1;
      continue;
    }
    kept.push(release);
  }
  kept.sort(byNewest);
  return { kept, pruned };
}

/**
 * Merge one Baroque AF payload into data/special-baroque-af.json.
 * as_of is the payload value when it is set, otherwise `today` (YYYY-MM-DD, UTC).
 * A repeated artist + album keeps its row. Null links are filled. A non-null
 * link is never replaced with null. Releases older than six calendar months
 * before as_of are dropped. Releases after as_of are skipped.
 */
export function mergeBaroque(payload, today) {
  const incoming = normalizeBaroque(payload);
  const asOf = incoming.as_of || String(today || "").trim();
  if (!isRealDate(asOf)) {
    throw new Error(`as_of must look like 2026-12-01${asOf ? `, got ${asOf}` : ""}`);
  }
  const cutoff = shiftMonths(asOf, -6);
  const existing = readBaroque();
  const composers = (existing.composers || []).map((card) => ({
    name: canonName(card.name),
    dates: card.dates == null || !String(card.dates).trim() ? null : String(card.dates).trim(),
    pinned: forcedPinned(card.name) || Boolean(card.pinned),
    wiki: cleanWiki(card.wiki, card.name),
    releases: (card.releases || []).map((release) => copyRelease(normalizeBaroqueRelease(release, card.name || "Release"))),
  }));
  const composerIndex = new Map(composers.map((card, index) => [nameKey(card.name), index]));
  const curiosities = (existing.curiosities || []).map((release) =>
    copyRelease(normalizeBaroqueRelease(release, "Curiosity"))
  );
  const addedSet = new Set();
  const updatedSet = new Set();
  let pruned = 0;

  for (const card of incoming.composers) {
    let slot = composerIndex.get(nameKey(card.name));
    if (slot == null) {
      composers.push({
        name: card.name,
        dates: card.dates,
        pinned: card.pinned,
        wiki: card.wiki,
        releases: [],
      });
      slot = composers.length - 1;
      composerIndex.set(nameKey(card.name), slot);
    } else {
      if (card.dates) composers[slot].dates = card.dates;
      else if (card.name === "Collections") composers[slot].dates = null;
      composers[slot].pinned = forcedPinned(composers[slot].name) || card.pinned;
      if (card.wiki) composers[slot].wiki = card.wiki;
    }
    pruned += mergeReleaseList(composers[slot].releases, card.releases, asOf, cutoff, addedSet, updatedSet);
  }
  pruned += mergeReleaseList(curiosities, incoming.curiosities, asOf, cutoff, addedSet, updatedSet);

  let added = 0;
  let updated = 0;
  const keptComposers = [];
  for (const card of composers) {
    const swept = sweepOld(card.releases, cutoff);
    pruned += swept.pruned;
    card.releases = swept.kept;
    if (!isProtectedComposer(card) && !card.releases.length) continue;
    keptComposers.push(card);
  }
  keptComposers.sort(compareComposers);
  const sweptOdd = sweepOld(curiosities, cutoff);
  pruned += sweptOdd.pruned;
  const keptOdd = sweptOdd.kept;
  for (const release of [...keptComposers.flatMap((card) => card.releases), ...keptOdd]) {
    if (addedSet.has(release)) added += 1;
    else if (updatedSet.has(release)) updated += 1;
  }

  const window = incoming.window || usableWindow(existing.window);
  const stored = {
    title: incoming.title || existing.title || BAROQUE.title,
    as_of: asOf,
  };
  if (window) stored.window = window;
  stored.composers = keptComposers.map((card) => {
    const storedCard = {
      name: card.name,
      dates: card.dates || null,
      pinned: Boolean(card.pinned),
    };
    if (card.wiki && card.name !== "Collections") storedCard.wiki = card.wiki;
    storedCard.releases = card.releases.map(copyRelease);
    return storedCard;
  });
  stored.curiosities = keptOdd.map(copyRelease);
  writeFileSync(listPath(BAROQUE), JSON.stringify(stored, null, 2) + "\n");
  const composerReleases = stored.composers.reduce((sum, card) => sum + card.releases.length, 0);
  return {
    added,
    updated,
    pruned,
    as_of: asOf,
    cutoff,
    composerCards: stored.composers.length,
    composerReleases,
    curiosities: stored.curiosities.length,
  };
}

function formatMd(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!match) return String(iso || "");
  return `${match[2]}/${match[3]}`;
}

function formatMdY(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!match) return String(iso || "");
  return `${match[2]}/${match[3]}/${match[1]}`;
}

function composerNote(names) {
  if (!Array.isArray(names) || !names.length) return "";
  const clean = names.map((name) => String(name || "").trim()).filter(Boolean);
  if (!clean.length) return "";
  const shown = clean.slice(0, 4);
  const text = clean.length > 4 ? `${shown.join(", ")}...` : shown.join(", ");
  return `<span class="style"> (${escapeHtml(text)})</span>`;
}

function renderBaroqueRelease(release, curiosity) {
  const pill = curiosity ? `<span class="curiosity">Curiosity</span>` : "";
  const album = `<span class="album">${escapeHtml(release.album || "")}</span>`;
  return `<li class="rel"><span class="band">${escapeHtml(release.artist || "")}</span><span class="sep"> - </span>${album}<span class="sep"> - </span><span class="date">${escapeHtml(formatMd(release.date))}</span><span class="sep"> - </span>${pill}<span class="style">${escapeHtml(release.form || "")}</span>${composerNote(release.composers)}<span class="sep"> - </span><span class="place">${escapeHtml(release.country || "")}</span>${renderOutlinks(release)}</li>`;
}

function renderComposerName(composer) {
  const name = escapeHtml(composer.name || "");
  const wiki = composer.name === "Collections" ? null : cleanWiki(composer.wiki, composer.name);
  if (!wiki) return `<span class="name">${name}</span>`;
  return `<a class="name wiki" href="${escapeHtml(wiki)}" target="_blank" rel="noopener noreferrer">${name}</a>`;
}

function renderComposerCard(composer) {
  const showDates = composer.name !== "Collections" && composer.dates;
  const dates = showDates ? ` <span class="dates">${escapeHtml(String(composer.dates))}</span>` : "";
  const releases = [...(composer.releases || [])].sort(byNewest);
  const body = releases.length
    ? `<ul class="releases">\n${releases.map((release) => renderBaroqueRelease(release, false)).join("\n")}\n  </ul>`
    : `<p class="composer-empty">Nothing new in the last six months.</p>`;
  return `<section class="composer-card">
  <h3>${renderComposerName(composer)}${dates}</h3>
  ${body}
</section>`;
}

export function renderBaroquePage(page, data, families) {
  const composers = Array.isArray(data.composers) ? data.composers : [];
  const curiosities = [...(Array.isArray(data.curiosities) ? data.curiosities : [])].sort(byNewest);
  const through = isRealDate(String(data.as_of || ""))
    ? `<p class="chart-meta">Last six months, through ${escapeHtml(formatMdY(data.as_of))}</p>`
    : "";
  const odd = curiosities.length
    ? `<ul class="releases">\n${curiosities.map((release) => renderBaroqueRelease(release, true)).join("\n")}\n  </ul>`
    : `<p class="composer-empty">Nothing new in the last six months.</p>`;
  const body = `<style>
.composer-card h3 a.wiki,
.composer-card h3 a.wiki:link,
.composer-card h3 a.wiki:visited,
.composer-card h3 a.wiki:active {
  color: #e6c15a;
  font-weight: inherit;
  text-decoration-line: underline;
  text-decoration-style: dotted;
  text-decoration-color: #a6843a;
  text-underline-offset: 0.16em;
}
.composer-card h3 a.wiki:hover,
.composer-card h3 a.wiki:focus {
  color: #ffe7a3;
  text-decoration-style: dotted;
  text-decoration-color: #ffe7a3;
}
</style>
<header class="mast">
  <p class="home-row">
    <a class="wordmark" href="index.html">Extreme Metal Release Report</a>
    <a class="back" href="index.html">← All weeks</a>
  </p>
  <h1 class="side-title">${escapeHtml(page.title)}</h1>
</header>
${navRow(genreNav("index.html", families), "", page.id)}
<p class="lede">${escapeHtml(BAROQUE_INTRO)}</p>
<main id="content">
  ${through}
  <p><a href="#composers">The Composers</a> | <a href="#curiosities">Curiosities</a></p>
  <section class="special-week" id="composers">
  <h2>The Composers</h2>
${composers.map(renderComposerCard).join("\n")}
</section>
  <section class="special-week" id="curiosities">
  <h2>Curiosities</h2>
  ${odd}
</section>
</main>
${attributions(`<a href="index.html">All weeks</a>`)}`;
  return pageShell({
    title: page.title,
    description: page.description,
    depth: 0,
    path: page.page,
    body,
  });
}

function readBuddyRich() {
  try {
    const data = JSON.parse(readFileSync(listPath(BUDDY_RICH), "utf8"));
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error(`${BUDDY_RICH.file} must be an object`);
    }
    return data;
  } catch (err) {
    if (err.code === "ENOENT") return { images: [], paragraphs: [], albums: [] };
    throw err;
  }
}

function buddyCaption(image) {
  const credit = escapeHtml(image.credit || "");
  const commons = String(image.commons || "").trim();
  const commonsLink = /^https:\/\/commons\.wikimedia\.org\/wiki\/File:[^#?\s]+$/.test(commons)
    ? `<a href="${escapeHtml(commons)}">Wikimedia Commons</a>`
    : "Wikimedia Commons";
  const licenseName = String(image.license || "").trim();
  const licenseUrl = String(image.license_url || "").trim();
  const license =
    licenseName && /^https:\/\/creativecommons\.org\//.test(licenseUrl)
      ? `<a href="${escapeHtml(licenseUrl)}">${escapeHtml(licenseName)}</a>`
      : escapeHtml(licenseName);
  const lead = escapeHtml(image.caption || "");
  return `${lead} Photo by ${credit}, ${license}, via ${commonsLink}.`;
}

function renderBuddyImage(image, hero) {
  const src = String(image.src || "").trim();
  if (!src || src.includes("..") || src.startsWith("/") || /^https?:/i.test(src)) return "";
  const width = Number(image.width) || "";
  const height = Number(image.height) || "";
  const size = width && height ? ` width="${width}" height="${height}"` : "";
  const frame = hero ? "buddy-frame hero" : "buddy-frame";
  return `<figure class="${frame}">
  <img src="${escapeHtml(src)}" alt="${escapeHtml(image.alt || "")}"${size}>
  <figcaption>${buddyCaption(image)}</figcaption>
</figure>`;
}

function buddyListenUrl(album) {
  const spotify = cleanUrl(album.spotify, "spotify");
  if (spotify) return { spotify };
  const video = cleanUrl(album.youtube, "youtube");
  if (video) return { youtube: video };
  const raw = String(album.youtube || "").trim();
  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    const list = parsed.searchParams.get("list") || "";
    if ((host === "youtube.com" || host === "music.youtube.com") && parsed.pathname === "/playlist" && /^[\w-]{6,}$/.test(list)) {
      return { youtube: `https://www.youtube.com/playlist?list=${list}` };
    }
  } catch {
    return {};
  }
  return {};
}

function renderBuddyAlbum(album) {
  const title = `<span class="album">${escapeHtml(album.title || "")}</span>`;
  const year = `<span class="date">${escapeHtml(String(album.year || ""))}</span>`;
  const link = renderOutlinks(buddyListenUrl(album));
  return `<li class="rel">${title}<span class="sep"> - </span>${year}${link}</li>`;
}

export function renderBuddyRichPage(page, data, families) {
  const images = (Array.isArray(data.images) ? data.images : []).filter((image) => image && image.src);
  const paragraphs = (Array.isArray(data.paragraphs) ? data.paragraphs : [])
    .map((text) => String(text || "").trim())
    .filter(Boolean);
  const albums = (Array.isArray(data.albums) ? data.albums : [])
    .map((album) => ({
      title: String((album && album.title) || "").trim(),
      year: Number(album && album.year),
      spotify: album && album.spotify,
      youtube: album && album.youtube,
    }))
    .filter((album) => album.title && Number.isInteger(album.year))
    .sort((a, b) => a.year - b.year || a.title.localeCompare(b.title, "en", { sensitivity: "base" }));
  const wiki = cleanWiki(data.wiki, page.title);
  const shots = images.map((image, index) => renderBuddyImage(image, index === 0)).filter(Boolean).join("\n");
  const copy = paragraphs.map((text) => `<p>${escapeHtml(text)}</p>`).join("\n  ");
  const wikiLine = wiki ? `<p class="buddy-wiki"><a href="${escapeHtml(wiki)}">Wikipedia</a></p>` : "";
  const list = albums.length
    ? `<ul class="releases">\n${albums.map(renderBuddyAlbum).join("\n")}\n  </ul>`
    : `<p class="empty">No albums on this page yet.</p>`;
  const body = `<style>
.buddy-frame { margin: 1.1rem 0 0; }
.buddy-frame img {
  display: block;
  width: 100%;
  height: 16rem;
  object-fit: cover;
  object-position: center 42%;
  border: 1px solid #3f3f42;
}
.buddy-frame.hero img { object-position: center 46%; }
.buddy-frame figcaption {
  color: #c9c3b6;
  font-size: 0.85rem;
  margin-top: 0.28rem;
}
.buddy-frame figcaption a,
.buddy-frame figcaption a:link,
.buddy-frame figcaption a:visited,
.buddy-frame figcaption a:active,
.buddy-wiki a,
.buddy-wiki a:link,
.buddy-wiki a:visited,
.buddy-wiki a:active {
  color: #c5c1b8;
  font-weight: 400;
  text-decoration-color: #8e8a84;
}
.buddy-wiki a,
.buddy-wiki a:link,
.buddy-wiki a:visited,
.buddy-wiki a:active {
  color: #e6c15a;
  text-decoration-line: underline;
  text-decoration-style: dotted;
  text-decoration-color: #a6843a;
  text-underline-offset: 0.16em;
}
.buddy-frame figcaption a:hover,
.buddy-frame figcaption a:focus {
  color: #e6e2da;
}
.buddy-wiki a:hover,
.buddy-wiki a:focus {
  color: #ffe7a3;
  text-decoration-style: dotted;
  text-decoration-color: #ffe7a3;
}
@media (max-width: 640px) {
  .buddy-frame img,
  .buddy-frame.hero img { height: 12rem; }
}
</style>
<header class="mast">
  <p class="home-row">
    <a class="wordmark" href="index.html">Extreme Metal Release Report</a>
    <a class="back" href="index.html">← All weeks</a>
  </p>
  <h1 class="side-title">${escapeHtml(page.title)}</h1>
</header>
${navRow(genreNav("index.html", families), "", page.id)}
<p class="lede">${escapeHtml(page.tagline)}</p>
${shots}
<main id="content">
  ${copy}
  ${wikiLine}
  <section class="special-week" id="albums">
  <h2>Albums</h2>
  ${list}
</section>
</main>
${attributions(`<a href="index.html">All weeks</a>`)}`;
  return pageShell({
    title: page.title,
    description: page.description,
    depth: 0,
    path: page.page,
    body,
  });
}

function readSacred() {
  try {
    const data = JSON.parse(readFileSync(listPath(SACRED), "utf8"));
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new Error(`${SACRED.file} must be an object`);
    }
    return data;
  } catch (err) {
    if (err.code === "ENOENT") return { title: SACRED.title, tagline: SACRED.tagline, sections: [], new_releases: [] };
    throw err;
  }
}

function sacredYoutube(value) {
  const video = cleanUrl(value, "youtube");
  if (video) return video;
  const raw = String(value || "").trim();
  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    const list = parsed.searchParams.get("list") || "";
    if ((host === "youtube.com" || host === "music.youtube.com") && parsed.pathname === "/playlist" && /^[\w-]{6,}$/.test(list)) {
      return `https://www.youtube.com/playlist?list=${list}`;
    }
  } catch {
    return null;
  }
  return null;
}

function sacredLinks(row) {
  const spotify = cleanUrl(row && row.spotify, "spotify");
  const bandcamp = cleanUrl(row && row.bandcamp, "bandcamp");
  return {
    spotify: spotify || null,
    bandcamp: bandcamp || null,
    youtube: sacredYoutube(row && row.youtube),
  };
}

function sacredImage(image) {
  if (!image || typeof image !== "object") return null;
  const src = String(image.src || "").trim();
  if (!src || src.includes("..") || src.startsWith("/") || /^https?:/i.test(src)) return null;
  return image;
}

function sacredCaptionCredit(image) {
  const credit = String(image.credit || "").trim();
  const commons = String(image.commons || "").trim();
  const commonsLink = /^https:\/\/commons\.wikimedia\.org\/wiki\/File:[^#?\s]+$/.test(commons)
    ? `<a href="${escapeHtml(commons)}">Wikimedia Commons</a>`
    : "Wikimedia Commons";
  const licenseName = String(image.license || "").trim();
  const licenseUrl = String(image.license_url || "").trim();
  const license =
    licenseName && /^https:\/\/creativecommons\.org\//.test(licenseUrl)
      ? `<a href="${escapeHtml(licenseUrl)}">${escapeHtml(licenseName)}</a>`
      : escapeHtml(licenseName);
  const lead = escapeHtml(image.caption || "");
  const photo = credit ? ` Photo by ${escapeHtml(credit)}, ${license}, via ${commonsLink}.` : ` ${license}, via ${commonsLink}.`;
  return `${lead}${photo}`;
}

function renderSacredImage(image) {
  const shot = sacredImage(image);
  if (!shot) return "";
  const width = Number(shot.width) || "";
  const height = Number(shot.height) || "";
  const size = width && height ? ` width="${width}" height="${height}"` : "";
  const caption = String(shot.caption || "").trim();
  const fig = caption ? `\n  <figcaption>${escapeHtml(caption)}</figcaption>` : "";
  return `<figure class="sacred-frame">
  <img src="${escapeHtml(shot.src)}" alt="${escapeHtml(shot.alt || "")}"${size}>${fig}
</figure>`;
}

function renderSacredAlbum(album) {
  const title = `<span class="album">${escapeHtml(album.title || "")} (${escapeHtml(String(album.year || ""))})</span>`;
  const genre = `<span class="style">${escapeHtml(publicGenre(album.genre || ""))}</span>`;
  return `<li class="rel">${title}<span class="sep"> - </span>${genre}${renderOutlinks(sacredLinks(album))}</li>`;
}

function renderSacredBandName(band) {
  const name = escapeHtml(band.name || "");
  const wiki = cleanWiki(band.wiki, band.name);
  if (!wiki) return `<span class="name">${name}</span>`;
  return `<a class="name wiki" href="${escapeHtml(wiki)}" target="_blank" rel="noopener noreferrer">${name}</a>`;
}

function renderSacredBand(band) {
  const albums = Array.isArray(band.albums) ? band.albums : [];
  const list = albums.length
    ? `<ul class="releases">\n${albums.map(renderSacredAlbum).join("\n")}\n  </ul>`
    : "";
  const photo = renderSacredImage(band.image);
  const meta = [band.country, band.active, band.tag]
    .map((part) => String(part || "").trim())
    .filter(Boolean)
    .map((part) => escapeHtml(part))
    .join(" · ");
  const description = String(band.description || "").trim();
  return `<section class="composer-card sacred-band">
  <h3>${renderSacredBandName(band)}</h3>
  ${meta ? `<p class="sacred-meta">${meta}</p>` : ""}
  ${description ? `<p class="sacred-blurb">${escapeHtml(description)}</p>` : ""}
  ${photo}
  ${list}
</section>`;
}

function renderSacredRelease(release) {
  const album = `<span class="album">${escapeHtml(release.album || "")}</span>`;
  const tag = String(release.tag || "").trim();
  const tagHtml = tag ? `<span class="sep"> - </span><span class="style">${escapeHtml(tag)}</span>` : "";
  return `<li class="rel"><span class="band">${escapeHtml(release.band || "")}</span><span class="sep"> - </span>${album}<span class="sep"> - </span><span class="date">${escapeHtml(formatMdY(release.date))}</span><span class="sep"> - </span><span class="style">${escapeHtml(publicGenre(release.genre || ""))}</span><span class="sep"> - </span><span class="place">${escapeHtml(release.country || "")}</span>${tagHtml}${renderOutlinks(sacredLinks(release))}</li>`;
}

function bySacredDate(a, b) {
  const left = String(a.date || "");
  const right = String(b.date || "");
  if (left === right) return 0;
  return left < right ? -1 : 1;
}

export function renderSacredPage(page, data, families) {
  const releases = [...(Array.isArray(data.new_releases) ? data.new_releases : [])].sort(bySacredDate);
  const sections = Array.isArray(data.sections) ? data.sections : [];
  const credits = [];
  for (const section of sections) {
    for (const band of section.bands || []) {
      const image = sacredImage(band && band.image);
      if (image) credits.push(sacredCaptionCredit(image));
    }
  }
  const news = releases.length
    ? `<ul class="releases">\n${releases.map(renderSacredRelease).join("\n")}\n  </ul>`
    : `<p class="empty">No new releases on this page yet.</p>`;
  const sectionHtml = sections
    .map((section) => {
      const bands = Array.isArray(section.bands) ? section.bands : [];
      const blurb = String(section.blurb || "").trim();
      return `<section class="special-week" id="${escapeHtml(section.id || "")}">
  <h2>${escapeHtml(section.name || "")}</h2>
  ${blurb ? `<p class="sacred-section-blurb">${escapeHtml(blurb)}</p>` : ""}
${bands.map(renderSacredBand).join("\n")}
</section>`;
    })
    .join("\n");
  const body = `<style>
.sacred-band h3 a.wiki,
.sacred-band h3 a.wiki:link,
.sacred-band h3 a.wiki:visited,
.sacred-band h3 a.wiki:active {
  color: #e6c15a;
  font-weight: inherit;
  text-decoration-line: underline;
  text-decoration-style: dotted;
  text-decoration-color: #a6843a;
  text-underline-offset: 0.16em;
}
.sacred-band h3 a.wiki:hover,
.sacred-band h3 a.wiki:focus {
  color: #ffe7a3;
  text-decoration-style: dotted;
  text-decoration-color: #ffe7a3;
}
.sacred-meta,
.sacred-blurb,
.sacred-section-blurb {
  color: #c9c3b6;
  margin: 0.15rem 0 0.45rem;
}
.sacred-section-blurb { margin: 0.2rem 0 0.8rem; }
.sacred-frame { margin: 0.7rem 0 0.55rem; }
.sacred-frame img {
  display: block;
  width: 100%;
  height: 16rem;
  object-fit: cover;
  object-position: center 32%;
  border: 1px solid #3f3f42;
}
.sacred-frame figcaption {
  color: #c9c3b6;
  font-size: 0.85rem;
  margin-top: 0.28rem;
}
@media (max-width: 640px) {
  .sacred-frame img { height: 12rem; }
}
</style>
<header class="mast">
  <p class="home-row">
    <a class="wordmark" href="index.html">Extreme Metal Release Report</a>
    <a class="back" href="index.html">← All weeks</a>
  </p>
  <h1 class="side-title">${escapeHtml(page.title)}</h1>
</header>
${navRow(genreNav("index.html", families), "", page.id)}
<p class="lede">${escapeHtml(page.tagline)}</p>
<main id="content">
  <section class="special-week" id="new-releases">
  <h2>New Releases</h2>
  ${news}
</section>
${sectionHtml}
</main>
${attributions(`<a href="index.html">All weeks</a>`, credits)}`;
  return pageShell({
    title: page.title,
    description: page.description,
    depth: 0,
    path: page.page,
    body,
  });
}

export function writeSpecialPages() {
  const families = catalogFamilies(readCatalogWeeks());
  const counts = [];
  for (const list of LISTS) {
    const data = readList(list);
    writeFileSync(join(root, list.page), renderListPage(list, data, families));
    const total = Object.values(data).reduce((sum, week) => sum + ((week && week.releases) || []).length, 0);
    counts.push(`${list.title}: ${total}`);
  }
  for (const chart of CHARTS) {
    const data = readChart(chart);
    writeFileSync(join(root, chart.page), renderChartPage(chart, data, families));
    counts.push(`${chart.title}: ${(data.tracks || []).length}`);
  }
  const baroque = readBaroque();
  writeFileSync(join(root, BAROQUE.page), renderBaroquePage(BAROQUE, baroque, families));
  const baroqueTotal =
    (baroque.composers || []).reduce((sum, card) => sum + ((card && card.releases) || []).length, 0) +
    (baroque.curiosities || []).length;
  counts.push(`${BAROQUE.title}: ${baroqueTotal}`);
  const buddy = readBuddyRich();
  writeFileSync(join(root, BUDDY_RICH.page), renderBuddyRichPage(BUDDY_RICH, buddy, families));
  const buddyAlbums = Array.isArray(buddy.albums) ? buddy.albums.length : 0;
  counts.push(`${BUDDY_RICH.title}: ${buddyAlbums}`);
  const sacred = readSacred();
  writeFileSync(join(root, SACRED.page), renderSacredPage(SACRED, sacred, families));
  const sacredBands = (sacred.sections || []).reduce((sum, section) => sum + ((section && section.bands) || []).length, 0);
  counts.push(`${SACRED.title}: ${sacredBands}`);
  console.log(`Rebuilt side lists (${counts.join("; ")}).`);
}

/**
 * Merge one compact payload into the side lists for a single week slug.
 * Incoming entries whose `week` is set to something else are skipped.
 * A repeated band + album keeps its row and fills a link that was null.
 */
export function mergeSpecial(slug, payload) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(slug)) {
    throw new Error(`Week slug must look like 2026-10-23, got ${slug}`);
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error(
      `JSON file must be an object with ${LISTS.map((list) => list.key).join(", ")} arrays`
    );
  }
  const summary = [];
  let matched = 0;
  for (const list of LISTS) {
    if (!Object.prototype.hasOwnProperty.call(payload, list.key)) {
      summary.push({ list: list.id, added: 0, updated: 0, skipped: 0, unchanged: 0 });
      continue;
    }
    const incoming = payload[list.key];
    if (!Array.isArray(incoming)) throw new Error(`${list.key} must be an array`);
    const data = readList(list);
    const week = data[slug] && typeof data[slug] === "object" ? data[slug] : { releases: [] };
    const releases = [...(week.releases || [])];
    const seen = new Map(releases.map((release) => [entryKey(release), release]));
    let added = 0;
    let updated = 0;
    let skipped = 0;
    let unchanged = 0;
    for (const raw of incoming) {
      if (raw && raw.week && raw.week !== slug) {
        skipped += 1;
        continue;
      }
      const entry = normalizeEntry(raw || {});
      if (!entry) {
        console.error(`Skipped a ${list.title} row with no band or album`);
        continue;
      }
      const label = `${entry.band} - ${entry.album}`;
      if (entry.spotifyRejected) console.error(`Dropped a Spotify URL that is not an album or track page: ${label}`);
      if (entry.youtubeRejected) console.error(`Dropped a YouTube URL that is not a video page: ${label}`);
      if (entry.bandcampRejected) console.error(`Dropped a Bandcamp URL that is not an album page: ${label}`);
      delete entry.spotifyRejected;
      delete entry.youtubeRejected;
      delete entry.bandcampRejected;
      matched += 1;
      const existing = seen.get(entryKey(entry));
      if (existing) {
        let changed = false;
        if (!existing.spotify && entry.spotify) {
          existing.spotify = entry.spotify;
          changed = true;
        }
        if (!existing.youtube && entry.youtube) {
          existing.youtube = entry.youtube;
          changed = true;
        }
        if (!existing.bandcamp && entry.bandcamp) {
          existing.bandcamp = entry.bandcamp;
          changed = true;
        }
        if (changed) updated += 1;
        else unchanged += 1;
        continue;
      }
      seen.set(entryKey(entry), entry);
      releases.push(entry);
      added += 1;
    }
    data[slug] = { ...week, releases };
    writeList(list, data);
    summary.push({ list: list.id, added, updated, skipped, unchanged });
  }
  if (!matched) throw new Error(`No ${slug} entries found in that JSON file`);
  return summary;
}
