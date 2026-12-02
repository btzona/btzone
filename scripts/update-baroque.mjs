#!/usr/bin/env node
/**
 * Merge a Baroque AF payload into data/special-baroque-af.json and rebuild the page.
 *
 *   node scripts/update-baroque.mjs path/to/baroque.json
 *
 * The JSON file matches the page data: title, as_of (YYYY-MM-DD, optional),
 * window, composers, and curiosities. A composer may include wiki, an
 * English Wikipedia article URL. A card keeps a wiki value already stored
 * unless the new row sets one. Collections is never linked. Each release is artist, album, date
 * (YYYY-MM-DD), form, country, label, spotify, bandcamp, and youtube.
 * A repeated artist + album stays one row. A link that was null is filled
 * when the new row has one. A non-null link is never replaced with null.
 * Releases older than six calendar months before as_of are dropped. as_of is
 * the payload value, or today's date (UTC) when the payload leaves it out.
 * This page is not a week list and is not merged into data/catalog.json.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { BAROQUE, mergeBaroque, writeSpecialPages } from "./special.mjs";

const file = process.argv[2];
if (!file || file.startsWith("--")) {
  console.error("Usage: node scripts/update-baroque.mjs <json-file>");
  process.exit(1);
}

let payload;
try {
  payload = JSON.parse(readFileSync(resolve(file), "utf8"));
} catch (err) {
  console.error(`Could not read ${file}: ${err.message}`);
  process.exit(1);
}

function todayUtc() {
  return new Date().toISOString().slice(0, 10);
}

try {
  const saved = mergeBaroque(payload, todayUtc());
  const releaseWord = saved.composerReleases === 1 ? "release" : "releases";
  console.log(`${BAROQUE.title}: ${saved.added} added, ${saved.updated} updated, ${saved.pruned} pruned.`);
  console.log(
    `The Composers: ${saved.composerReleases} ${releaseWord} across ${saved.composerCards} cards. Curiosities: ${saved.curiosities}.`
  );
  writeSpecialPages();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
