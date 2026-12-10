// Shrinks the copied images in a build folder (longest side 1400px) so a hosted
// copy loads quickly. Source images in public/images are never changed.
// Needs ImageMagick's `convert`; skips quietly if it is missing.
import { execFileSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
if (!dir) { console.error('usage: node scripts/shrink-images.mjs <folder>'); process.exit(1); }
try { execFileSync('convert', ['-version'], { stdio: 'ignore' }); } catch { console.log('ImageMagick not found; images left as they are.'); process.exit(0); }
let before = 0, after = 0;
for (const f of readdirSync(dir)) {
  const p = join(dir, f);
  before += statSync(p).size;
  const args = /\.jpe?g$/i.test(f) ? [p, '-resize', '1400x1400>', '-strip', '-quality', '82', p] : [p, '-resize', '1400x1400>', '-strip', p];
  execFileSync('convert', args);
  after += statSync(p).size;
}
console.log(`Images: ${(before / 1e6).toFixed(1)} MB -> ${(after / 1e6).toFixed(1)} MB`);
