// Content audit CLI: npm run audit:content
import { auditContent } from '../src/lib/validate';

const r = auditContent();
console.log('ARTH 110 Study Center: content audit\n');
for (const [k, v] of Object.entries(r.counts)) console.log(`  ${k.padEnd(34)} ${v}`);
console.log(`\nMissing images (${r.missingImages.length}):`);
for (const m of r.missingImages) console.log(`  [${m.pool}] ${m.id}: ${m.title}`);
console.log(`\nItems flagged "verify" (${r.verify.length}):`);
for (const v of r.verify) console.log(`  ${v.term}: ${v.note}`);
console.log(`\nWarnings (${r.warnings.length}):`);
for (const w of r.warnings) console.log(`  ! ${w}`);
console.log(`\nErrors (${r.errors.length}):`);
for (const e of r.errors) console.log(`  ✗ ${e}`);
process.exit(r.errors.length ? 1 : 0);
