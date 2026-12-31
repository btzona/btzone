/**
 * Shared page chrome for the weekly archive and the side lists.
 * Week pages, the index, and the buddy pages all use this header,
 * the gold out-links, and the Listen player.
 * Buddy Rich is a site page. It is not part of the weekly digest.
 */

export const FAMILIES = [
  { id: "black", label: "Black", test: /black/i },
  { id: "death", label: "Death", test: /death|slam/i },
  { id: "grind", label: "Grind · Crust", test: /grind|crust/i },
  { id: "sludge", label: "Sludge · Doom", test: /sludge|doom|funeral|stoner/i },
  { id: "experimental", label: "Experimental", test: /experimental|noise|industrial|avant|post-punk|post-rock|drone/i },
];

const BUDDIES = [
  { id: "jrod", href: "jrod-core.html", label: "J-Rod Core", glyph: "skull" },
  { id: "lenny", href: "lennys-stoner-corner.html", label: "Lenny's Stoner Corner", glyph: "amp" },
  { id: "deutschrap", href: "deutschrap.html", label: "Deutschrap", glyph: "flag-de", tone: "tone-silver" },
  { id: "sahiphop", href: "sa-hiphop.html", label: "Mzansi Drill & Trap", glyph: "flag-za", tone: "tone-silver" },
  { id: "jamaica", href: "jamaica-top40.html", label: "Jamaica Top 40", glyph: "flag-jm", tone: "tone-silver" },
  { id: "baroque", href: "baroque-af.html", label: "Baroque AF", glyph: "violin", tone: "tone-gold" },
  { id: "buddyrich", href: "buddy-rich.html", label: "Buddy Rich", glyph: "drum", tone: "tone-gold" },
  { id: "sacred", href: "sacred-extremity.html", label: "Sacred Extremity", glyph: "cross", tone: "tone-gold" },
];

const skull = `<svg class="buddy-glyph" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path fill="currentColor" fill-rule="evenodd" d="M8 1.15C5.25 1.15 3.05 3.2 3.05 5.75c0 1.48.68 2.72 1.55 3.42V11c0 .5.4.9.9.9h.85v1.35c0 .38.32.7.7.7h1.9c.38 0 .7-.32.7-.7V11.9h.85c.5 0 .9-.4.9-.9V9.17c.87-.7 1.55-1.94 1.55-3.42 0-2.55-2.2-4.6-4.95-4.6zM6.15 5.45a1.12 1.12 0 1 0 .02 2.24 1.12 1.12 0 0 0-.02-2.24zm3.7 0a1.12 1.12 0 1 0 .02 2.24 1.12 1.12 0 0 0-.02-2.24zM7.15 9.05h1.7v.8h-1.7v-.8z"/></svg>`;

const amp = `<svg class="buddy-glyph" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path fill="currentColor" fill-rule="evenodd" d="M2.35 2.15h11.3v8.15H2.35V2.15zm5.65 1.45a2.2 2.2 0 1 0 .02 4.4 2.2 2.2 0 0 0-.02-4.4zM3.45 11.35h1.45V13.7H3.45v-2.35zm7.65 0h1.45V13.7H11.1v-2.35z"/></svg>`;

const flagDe = `<svg class="buddy-flag" viewBox="0 0 5 3" width="15" height="10" aria-hidden="true" focusable="false"><path fill="#000" d="M0 0h5v1H0z"/><path fill="#DD0000" d="M0 1h5v1H0z"/><path fill="#FFCE00" d="M0 2h5v1H0z"/></svg>`;

const flagZa = `<svg class="buddy-flag" viewBox="0 0 90 60" width="15" height="10" aria-hidden="true" focusable="false"><path fill="#E03C31" d="M0 0h90v30H45z"/><path fill="#001489" d="M0 60h90V30H45z"/><path fill="#fff" d="M10.816 60h7.212L48.027 40H90V36H46.816z"/><path fill="#fff" d="M46.816 24H90V20H48.027L18.028 0H10.816z"/><path fill="#000" d="M0 12.018 26.973 30 0 47.982z"/><path fill="#FFB81C" d="M0 7.211v4.807L26.973 30 0 47.982v4.807L34.184 30z"/><path fill="#007749" d="M0 0v7.211L34.184 30 0 52.789V60h10.816L46.816 36H90V24H46.816L10.816 0z"/></svg>`;

const flagJm = `<svg class="buddy-flag" viewBox="0 0 90 60" width="15" height="10" aria-hidden="true" focusable="false"><path fill="#009B3A" d="M0 0h90v60H0z"/><path fill="#000" d="M0 0 45 30 0 60zM90 0 45 30 90 60z"/><path fill="#FED100" d="M90 0H66L0 44v16h24L90 16z"/><path fill="#FED100" d="M0 0v16l66 44h24V44L24 0z"/></svg>`;

const violin = `<svg class="buddy-glyph" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path fill="currentColor" fill-rule="evenodd" d="M8 .5C9.15.5 9.9 1.25 9.55 2.15 9.35 2.55 8.95 2.85 8.55 2.9L8.55 5.7C10 5.9 10.95 6.55 10.95 7.4 10.95 8.15 10.2 8.65 9.4 8.9 10.6 9.2 11.55 10.15 11.55 11.4 11.55 13.15 9.95 14.6 8 14.6 6.05 14.6 4.45 13.15 4.45 11.4 4.45 10.15 5.4 9.2 6.6 8.9 5.8 8.65 5.05 8.15 5.05 7.4 5.05 6.55 6 5.9 7.45 5.7L7.45 2.9C7.05 2.85 6.65 2.55 6.45 2.15 6.1 1.25 6.85.5 8 .5zM6.95 8.35c.2-.18.52-.02.46.3-.06.42-.08.78.04 1.02.14.26-.16.38-.34.2-.26-.24-.36-.7-.3-1.16.04-.26.04-.32.14-.36zm2.1 0c.1.04.1.1.14.36.06.46-.04.92-.3 1.16-.18.18-.48.06-.34-.2.12-.24.1-.6.04-1.02-.06-.32.26-.48.46-.3zM8.38 1.2c.2.1.26.32.12.48-.14.14-.38.12-.5-.04-.12-.16-.06-.4.14-.48.16-.06.16-.06.24.04z"/></svg>`;

const drum = `<svg class="buddy-glyph" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M1.35 2.7 6.15 6.7"/><path d="M14.65 2.35 9.55 6.7"/><ellipse cx="8" cy="7.35" rx="4.15" ry="1.45"/><path d="M3.85 7.45v4.15c0 1.05 1.85 1.9 4.15 1.9s4.15-.85 4.15-1.9V7.45"/></g></svg>`;

const cross = `<svg class="buddy-glyph" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path fill="currentColor" d="M7.15 1.2h1.7v4.05H13.1v1.7H8.85V14.8H7.15V6.95H2.9v-1.7h4.25z"/></svg>`;

const glyphs = { skull, amp, violin, drum, cross, "flag-de": flagDe, "flag-za": flagZa, "flag-jm": flagJm };

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function unique(values) {
  return [...new Set(values)];
}

export function familiesFor(...parts) {
  const text = parts.filter(Boolean).join(" ");
  const ids = FAMILIES.filter((family) => family.test.test(text)).map((family) => family.id);
  return ids.length ? ids : ["other"];
}

export function familiesIn(weeks) {
  const used = new Set(weeks.flatMap((week) => week.families));
  const present = FAMILIES.filter((family) => used.has(family.id));
  if (used.has("other")) present.push({ id: "other", label: "Other" });
  return present;
}

export function sectionId(genre) {
  const slug = genre
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `g-${slug || "releases"}`;
}

export function renderOutlinks(release) {
  const links = [];
  if (release.spotify) {
    links.push(
      `<a class="outlink" href="${escapeHtml(release.spotify)}" rel="noopener">Spotify</a>`
    );
  }
  if (release.bandcamp) {
    links.push(
      `<a class="outlink" href="${escapeHtml(release.bandcamp)}" rel="noopener">Bandcamp</a>`
    );
  }
  if (release.youtube) {
    links.push(
      `<a class="outlink" href="${escapeHtml(release.youtube)}" rel="noopener">YouTube</a>`
    );
  }
  if (!links.length) return "";
  return `<span class="outlinks">${links.join("")}</span>`;
}

export function genreNav(selfPath, families) {
  const links = [
    `<a data-genre="" href="${escapeHtml(selfPath)}">All</a>`,
    ...families.map(
      (family) =>
        `<a data-genre="${escapeHtml(family.id)}" href="${escapeHtml(selfPath)}?genre=${escapeHtml(family.id)}">${escapeHtml(family.label)}</a>`
    ),
  ].join("\n    ");
  return `<nav class="genre-nav" aria-label="Genres">
    ${links}
  </nav>`;
}

export function buddyNav(prefix, current) {
  const links = BUDDIES.map((buddy) => {
    const here = current === buddy.id ? ` aria-current="page"` : "";
    const tone = buddy.tone ? ` class="${buddy.tone}"` : "";
    return `<a${tone} href="${escapeHtml(prefix)}${buddy.href}"${here}>${glyphs[buddy.glyph]}<span>${escapeHtml(buddy.label)}</span></a>`;
  }).join("\n    ");
  return `<nav class="buddy-nav" aria-label="J-Rod, Lenny, Deutschrap, Mzansi Drill &amp; Trap, Jamaica Top 40, Baroque AF, Buddy Rich, and Sacred Extremity">
    ${links}
  </nav>`;
}

export function navRow(genreHtml, prefix, current) {
  return `<div class="nav-row">
  ${genreHtml}
  ${buddyNav(prefix, current)}
</div>`;
}

const credit = `Schammasch at Eindhoven Metal Meeting, 2016. Photo by Grywnn, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, via <a href="https://commons.wikimedia.org/wiki/File:Schammasch_@_Eindhoven_Metal_Meeting_2016_054.jpg">Wikimedia Commons</a>. Site code is MIT. The photograph stays under CC BY-SA 4.0.`;

const playlist = `<section class="listen" id="listen" aria-label="Listen">
  <h2>Listen</h2>
  <div class="listen-frame">
    <iframe src="https://open.spotify.com/embed/playlist/2lZxOHKx38DX9AuY0G2hjI?utm_source=generator&amp;theme=0" width="100%" height="352" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="Spotify playlist"></iframe>
  </div>
</section>`;

export function attributions(lead, extra) {
  const more = Array.isArray(extra) ? extra.filter(Boolean).map((line) => `\n  <p>${line}</p>`).join("") : "";
  return `${playlist}
<footer id="attributions">
  <p>${lead}</p>
  <h2>Attributions</h2>
  <p>${credit}</p>${more}
</footer>`;
}

const SITE_ORIGIN = "https://extrememetalreport.com";
const SITE_NAME = "Extreme Metal Release Report";
const PREVIEW_IMAGE = `${SITE_ORIGIN}/images/og-preview.png`;
const PREVIEW_WIDTH = "1200";
const PREVIEW_HEIGHT = "630";

export function pageUrl(path) {
  const clean = String(path || "").replace(/^\/+/, "");
  if (!clean || clean === "index.html") return `${SITE_ORIGIN}/`;
  return `${SITE_ORIGIN}/${clean}`;
}

export function linkPreview({ title, description, path }) {
  const pageTitle = title || SITE_NAME;
  const summary = description || "Week-over-week extreme metal release digests.";
  const url = pageUrl(path);
  return `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}">
<meta property="og:title" content="${escapeHtml(pageTitle)}">
<meta property="og:description" content="${escapeHtml(summary)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${escapeHtml(url)}">
<meta property="og:image" content="${PREVIEW_IMAGE}">
<meta property="og:image:width" content="${PREVIEW_WIDTH}">
<meta property="og:image:height" content="${PREVIEW_HEIGHT}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(pageTitle)}">
<meta name="twitter:image" content="${PREVIEW_IMAGE}">
<meta name="apple-mobile-web-app-title" content="${escapeHtml(SITE_NAME)}">`;
}

export function pageShell({ title, description, depth, body, catalog = false, path }) {
  const prefix = depth ? "../" : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#070708">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
${linkPreview({ title, description, path })}
<link rel="icon" href="${prefix}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${prefix}css/style.css">
</head>
<body${catalog ? ' data-catalog="true"' : ""}>
<a class="skip" href="#content">Skip to the releases</a>
${body}
<script src="${prefix}js/site.js"></script>
</body>
</html>
`;
}

export function movedWeekPage(fromSlug, toSlug) {
  const target = `${toSlug}.html`;
  const title = "Moved · BT's Extreme Metal Release Report";
  const description = "This week lives on another page.";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="0; url=${target}">
<link rel="canonical" href="${target}">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
${linkPreview({ title, description, path: `weeks/${fromSlug}.html` })}
<style>
  body { margin: 1.5rem; background: #070708; color: #f4f1ea; font: 16px/1.5 sans-serif; }
  a, a:link, a:visited, a:hover, a:active, a:focus { color: #d7d0c4; }
</style>
<script>location.replace(${JSON.stringify(target)})</script>
</head>
<body>
<p><a href="${target}">This week moved.</a></p>
</body>
</html>
`;
}
