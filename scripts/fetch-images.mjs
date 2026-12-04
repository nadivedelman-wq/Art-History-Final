// Downloads the exact Wikimedia Commons files pinned in scripts/image-picks.json,
// verifies license + metadata via the Commons API, saves ~1000px copies to
// public/images/, and writes src/content/imageManifest.json with attribution.
//
// Usage: node scripts/fetch-images.mjs            (skip files already downloaded)
//        node scripts/fetch-images.mjs --force    (re-download everything)
//        node scripts/fetch-images.mjs <id> <id>  (re-download specific ids)
// Behind an HTTPS proxy on Node 22: NODE_USE_ENV_PROXY=1 node scripts/fetch-images.mjs
import fs from 'node:fs';
import path from 'node:path';

const UA = 'ARTH110StudyCenter/1.0 (educational open-source study tool)';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const picks = JSON.parse(fs.readFileSync(path.join(root, 'scripts/image-picks.json'), 'utf8'));
const manifestPath = path.join(root, 'src/content/imageManifest.json');
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
const force = process.argv.includes('--force');
const outDir = path.join(root, 'public/images');
fs.mkdirSync(outDir, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ALLOWED = /^(public domain|pd|cc0|cc by(-sa)? ?[0-9.]+|cc by(-sa)?|no restrictions|attribution|godl-india)/i;
const strip = (html = '') => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

async function get(url, wantImage = false, tries = 6) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      const type = res.headers.get('content-type') ?? '';
      // Wikimedia sometimes answers rate limits with an HTML error page.
      if (res.status === 429 || res.status >= 500 || (wantImage && res.ok && !type.startsWith('image/'))) {
        await sleep((wantImage ? 4000 : 15000) * (i + 1));
        continue;
      }
      return res;
    } catch {
      await sleep(10000 * (i + 1));
    }
  }
  return null;
}

// Optional ids after the flags re-download just those, e.g. node scripts/fetch-images.mjs lion-gate
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const entries = Object.entries(picks).filter(([id]) => (only.length ? only.includes(id)
  : force || !manifest[id] || !fs.existsSync(path.join(root, 'public', manifest[id].src))));
const failures = [];
for (let i = 0; i < entries.length; i += 20) {
  const batch = entries.slice(i, i + 20);
  const titles = batch.map(([, t]) => t).join('|');
  const url = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
    action: 'query', format: 'json', titles, prop: 'imageinfo', iiprop: 'url|size|extmetadata|mime', iiurlwidth: '1280',
  });
  const apiRes = await get(url);
  if (!apiRes) { for (const [id] of batch) failures.push([id, 'api unavailable']); continue; }
  const j = await apiRes.json();
  const norm = Object.fromEntries((j.query.normalized ?? []).map((n) => [n.from, n.to]));
  const pages = Object.values(j.query.pages);
  for (const [id, title] of batch) {
    const page = pages.find((p) => p.title === (norm[title] ?? title));
    const ii = page?.imageinfo?.[0];
    if (!ii) { failures.push([id, 'not found']); continue; }
    const m = ii.extmetadata ?? {};
    const license = strip(m.LicenseShortName?.value) || 'unknown';
    if (!ALLOWED.test(license)) { failures.push([id, `license not allowed: ${license}`]); continue; }
    // Try standard thumbnail widths from large to small; large sizes are often rate-limited.
    const full = ii.thumburl || ii.url;
    const widths = [1280, 960, 800, 640, 500].filter((w) => !ii.width || w <= ii.width);
    const candidates = ii.thumburl && widths.length
      ? widths.map((w) => full.replace(/\/(\d+)px-([^/?]+)(\?.*)?$/, `/${w}px-$2`))
      : [full];
    // Last resort for modest-sized originals: the original file itself.
    if (ii.url && ii.width && ii.width <= 3000 && !candidates.includes(ii.url)) candidates.push(ii.url);
    let res = null; let src = '';
    for (const c of candidates) {
      src = c.replace('https://thumb.wikimedia.org/', 'https://upload.wikimedia.org/');
      res = await get(src, true, 2);
      if (res && res.ok) break;
      res = null;
    }
    const ext = (src.match(/\.(jpe?g|png|webp|gif)(?:$|\?)/i)?.[1] ?? 'jpg').toLowerCase().replace('jpeg', 'jpg');
    const file = `${id}.${ext}`;
    if (!res) { failures.push([id, 'download rate-limited at all sizes']); continue; }
    const usedWidth = Number(src.match(/\/(\d+)px-/)?.[1]) || (src === ii.url ? ii.width : ii.thumbwidth) || ii.width;
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(path.join(outDir, file), buf);
    manifest[id] = {
      src: `/images/${file}`,
      commonsTitle: page.title,
      sourceUrl: ii.descriptionurl,
      author: strip(m.Artist?.value).slice(0, 200) || 'Unknown (see source page)',
      license,
      licenseUrl: m.LicenseUrl?.value,
      width: usedWidth,
      height: ii.width && ii.height && usedWidth ? Math.round((ii.height * usedWidth) / ii.width) : ii.thumbheight,
    };
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    process.stdout.write(`✓ ${id} (${license})\n`);
    await sleep(2500);
  }
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  await sleep(1500);
}
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
console.log(`\nManifest: ${Object.keys(manifest).length} images. Failures: ${failures.length}`);
for (const f of failures) console.log('  ✗', ...f);
