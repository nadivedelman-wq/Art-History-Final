// Dev helper: searches Wikimedia Commons for candidate files per artwork id.
// Output: scripts/image-candidates.json (for manual review). Not used at runtime.
import fs from 'node:fs';
const UA = 'ARTH110StudyCenter/1.0 (educational open-source study tool)';
const queries = JSON.parse(fs.readFileSync(new URL('./image-queries.json', import.meta.url)));
const only = process.argv.slice(2);
const out = {};
const outPath = new URL('./image-candidates.json', import.meta.url);
if (fs.existsSync(outPath)) Object.assign(out, JSON.parse(fs.readFileSync(outPath)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const [id, q] of Object.entries(queries)) {
  if (only.length ? !only.includes(id) : out[id]) continue;
  const url = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
    action: 'query', format: 'json', generator: 'search', gsrnamespace: '6',
    gsrsearch: `${q} filetype:bitmap`, gsrlimit: '8', prop: 'imageinfo',
    iiprop: 'size|extmetadata', iiextmetadatafilter: 'LicenseShortName|Artist',
  });
  for (let tries = 0; tries < 4; tries++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status === 429) { await sleep(8000 * (tries + 1)); continue; }
    const j = await res.json();
    const pages = Object.values(j.query?.pages ?? {}).sort((a, b) => a.index - b.index);
    out[id] = pages.map((p) => {
      const ii = p.imageinfo?.[0] ?? {};
      const m = ii.extmetadata ?? {};
      return `${p.title} | ${ii.width}x${ii.height} | ${m.LicenseShortName?.value ?? '?'}`;
    });
    break;
  }
  fs.writeFileSync(outPath, JSON.stringify(out, null, 1));
  await sleep(1500);
}
console.log('done', Object.keys(out).length);
