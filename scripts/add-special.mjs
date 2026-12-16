#!/usr/bin/env node
/**
 * Merge one week of side-list rows into J-Rod Core, Lenny's Stoner Corner,
 * Deutschrap, and Mzansi Drill & Trap, then rebuild those pages.
 *
 *   node scripts/add-special.mjs 2026-10-30 digests/special-2026-10-30.json
 *
 * The JSON file is an object with `jrod`, `lenny`, `deutschrap`, and `sahiphop` arrays.
 * Each row has band (or artist), album (or title), date (MM/DD), genre,
 * country, spotify (album or track URL or null), youtube (video URL or null),
 * and bandcamp (album URL or null). A `week` field is optional; rows tagged
 * with a different week are left for another run.
 *
 * A band + album already on that list is kept once. A null Spotify, YouTube,
 * or Bandcamp link is filled when the new row has one. Existing links are
 * not replaced. These rows are not added to data/catalog.json.
 * Jamaica Top 40 is a ranked chart. Replace it with
 * scripts/update-jamaica-top40.mjs instead of this command.
 * Baroque AF and Buddy Rich are site pages, not week lists.
 * This command does not read them and does not put them in the weekly digest.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { mergeSpecial, writeSpecialPages } from "./special.mjs";

const [slug, file] = process.argv.slice(2);
if (!slug || !file || slug.startsWith("--")) {
  console.error("Usage: node scripts/add-special.mjs <week-slug> <json-file>");
  process.exit(1);
}

let payload;
try {
  payload = JSON.parse(readFileSync(resolve(file), "utf8"));
} catch (err) {
  console.error(`Could not read ${file}: ${err.message}`);
  process.exit(1);
}

try {
  const summary = mergeSpecial(slug, payload);
  for (const row of summary) {
    console.log(
      `${slug} ${row.list}: +${row.added} new, ${row.updated} link${row.updated === 1 ? "" : "s"} filled, ${row.unchanged} already listed, ${row.skipped} other-week row${row.skipped === 1 ? "" : "s"} skipped`
    );
  }
  writeSpecialPages();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
