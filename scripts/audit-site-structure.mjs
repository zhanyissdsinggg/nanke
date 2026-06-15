const origin = process.env.SITE_AUDIT_ORIGIN ?? "http://localhost:3028";
const paths = [
  "/",
  "/matches",
  "/live",
  "/live/brazil-vs-sweden",
  "/ai-predictions",
  "/pro-reports",
  "/stats",
  "/about",
  "/checkout",
  "/login",
  "/signup",
  "/account",
  "/standards",
  "/press",
  "/careers",
  "/privacy",
  "/terms",
  "/blog",
  "/contact",
  "/help",
];

function stripScriptsAndStyles(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "");
}

function decodeHtml(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, "\"");
}

function extractTextTags(html, tag) {
  const values = [];
  const pattern = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "gi");
  let match;
  while ((match = pattern.exec(html))) {
    const text = decodeHtml(match[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    if (text) {
      values.push(text);
    }
  }
  return values;
}

function extractInternalHrefs(html) {
  const hrefs = [];
  const pattern = /<a\b[^>]*?href=["']([^"']+)["'][^>]*>/gi;
  let match;
  while ((match = pattern.exec(html))) {
    const href = decodeHtml(match[1]);
    if (href.startsWith("/") && !href.startsWith("//") && !href.startsWith("/api/") && !href.startsWith("/assets/")) {
      hrefs.push(href.split("#")[0] || "/");
    }
  }
  return [...new Set(hrefs)];
}

const badLinks = [];
const structureIssues = [];

for (const path of paths) {
  const response = await fetch(`${origin}${path}`);
  const html = await response.text();
  const cleanHtml = stripScriptsAndStyles(html);
  const title = extractTextTags(cleanHtml, "title")[0] ?? "";
  const h1s = extractTextTags(cleanHtml, "h1");

  if (response.status >= 400) {
    badLinks.push({ from: "direct", href: path, status: response.status });
  }
  if (!title || title === "World Cup Match Intelligence") {
    structureIssues.push({ path, issue: "bad_title", title });
  }
  if (h1s.length !== 1) {
    structureIssues.push({ path, issue: "bad_h1_count", h1s });
  }

  for (const href of extractInternalHrefs(cleanHtml)) {
    const linked = await fetch(`${origin}${href}`, { redirect: "manual" });
    if (linked.status >= 400) {
      badLinks.push({ from: path, href, status: linked.status });
    }
  }
}

if (badLinks.length || structureIssues.length) {
  console.error("Site structure audit failed.");
  if (badLinks.length) {
    console.error(JSON.stringify({ badLinks }, null, 2));
  }
  if (structureIssues.length) {
    console.error(JSON.stringify({ structureIssues }, null, 2));
  }
  process.exit(1);
}

console.log(`Site structure audit passed for ${paths.length} pages.`);
