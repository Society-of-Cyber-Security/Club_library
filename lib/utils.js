import GithubSlugger from "github-slugger";

export const slugify = (s = "") =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// Pull h2/h3 headings out of markdown (ignoring fenced code) for the table of contents.
export function extractToc(md = "") {
  const slugger = new GithubSlugger();
  let fenced = false;
  const items = [];
  for (const line of md.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (fenced) continue;
    const m = /^(#{1,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const text = m[2].replace(/[`*_\[\]]/g, "");
    const id = slugger.slug(text);
    if (m[1].length > 1) items.push({ level: m[1].length, text, id });
  }
  return items;
}
