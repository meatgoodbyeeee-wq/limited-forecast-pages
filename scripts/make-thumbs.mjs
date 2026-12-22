#!/usr/bin/env node
// Small art strips for the PC image view (components/tier-grid.tsx): public/cards/<...>/<id>.webp -> <...>/thumb/<id>.webp.
// The tiles are about 44 px high, so loading the full 672 px cards there cost ~23 MB on the first visit.
// Run in the Pages build after the card images are in public/cards. A tile without a strip falls back to the full image.
//   node scripts/make-thumbs.mjs [public/cards]
import {mkdirSync, readdirSync, statSync} from 'node:fs';
import {join} from 'node:path';
import sharp from 'sharp';
import {STRIP} from '../lib/thumb.mjs';

const root = process.argv[2] || 'public/cards', jobs = [];
const walk = dir => {
  for (const e of readdirSync(dir, {withFileTypes: true})) {
    if (e.isDirectory()) { if (e.name !== 'thumb') walk(join(dir, e.name)); }
    else if (e.name.endsWith('.webp')) jobs.push([dir, e.name]);
  }
};
walk(root);
let from = 0, to = 0, failed = 0;
for (const [dir, name] of jobs) {
  const src = join(dir, name), out = join(dir, 'thumb', name);
  try {
    const {width, height} = await sharp(src).metadata();
    mkdirSync(join(dir, 'thumb'), {recursive: true});
    await sharp(src).extract({left: 0, width, top: Math.round(height * STRIP.top), height: Math.round(height * STRIP.height)})
      .resize({width: STRIP.width}).webp({quality: STRIP.quality}).toFile(out);
    from += statSync(src).size; to += statSync(out).size;
  } catch (e) { failed++; console.error(`${src}: ${e.message}`); }
}
console.log(JSON.stringify({images: jobs.length, failed, source_mb: +(from / 1e6).toFixed(1), thumbs_mb: +(to / 1e6).toFixed(1)}));
if (jobs.length && failed === jobs.length) process.exit(1);
