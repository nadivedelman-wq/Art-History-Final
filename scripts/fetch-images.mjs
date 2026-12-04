// Downloads the exact Wikimedia Commons files pinned in scripts/image-picks.json,
// verifies license + metadata via the Commons API, saves ~1000px copies to
// public/images/, and writes src/content/imageManifest.json with attribution.
//
// Usage: node scripts/fetch-images.mjs            (skip files already downloaded)
//        node scripts/fetch-images.mjs --force    (re-download everything)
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

async function get(url, wantImage = false) {
  for (let i = 0; i < 6; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      const type = res.headers.get('content-type') ?? '';
      // Wikimedia sometimes answers rate limits with an HTML error page.
      if (res.status === 429 || res.status >= 500 || (wantImage && res.ok && !type.startsWith('image/'))) {
        await sleep(15000 * (i + 1));
        continue;
      }
      return res;
    } catch {
      await sleep(10000 * (i + 1));
    }
  }
  return null;
}

const entries = Object.entries(picks).filter(([id]) => force || !manifest[id] || !fs.existsSync(path.join(root, 'public', manifest[id].src)));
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
    let src = (ii.thumburl || ii.url).replace('https://thumb.wikimedia.org/', 'https://upload.wikimedia.org/');
    const ext = (src.match(/\.(jpe?g|png|webp|gif)(?:$|\?)/i)?.[1] ?? 'jpg').toLowerCase().replace('jpeg', 'jpg');
    const file = `${id}.${ext}`;
    const res = await get(src, true);
    if (!res || !res.ok) { failures.push([id, `download ${res ? res.status : 'rate-limited'}`]); continue; }
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(path.join(outDir, file), buf);
    manifest[id] = {
      src: `/images/${file}`,
      commonsTitle: page.title,
      sourceUrl: ii.descriptionurl,
      author: strip(m.Artist?.value).slice(0, 200) || 'Unknown (see source page)',
      license,
      licenseUrl: m.LicenseUrl?.value,
      width: ii.thumbwidth ?? ii.width,
      height: ii.thumbheight ?? ii.height,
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
