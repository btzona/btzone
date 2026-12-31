#!/usr/bin/env node
/**
 * Rebuild the side-list pages from data/special-jrod.json,
 * data/special-lenny.json, data/special-deutschrap.json,
 * data/special-sa-hiphop.json, the Jamaica Top 40 chart in
 * data/special-jamaica-top40.json, Baroque AF, the Buddy Rich page
 * in data/special-buddy-rich.json, and Sacred Extremity in
 * data/special-sacred-extremity.json. Idempotent: the same files produce the same HTML.
 * Buddy Rich and Sacred Extremity are site pages. They are not part of the weekly digest.
 *
 *   node scripts/build-special.mjs
 *
 * `node scripts/add-week.mjs --rebuild` and `node scripts/build-weeks.mjs`
 * also rewrite these pages, so the shared header stays on every page.
 */

import { writeSpecialPages } from "./special.mjs";

writeSpecialPages();
