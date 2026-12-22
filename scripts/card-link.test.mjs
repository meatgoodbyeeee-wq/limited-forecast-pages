// node --test scripts/card-link.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {cardSlug, findCard, withCard} from '../lib/card-link.mjs';
import {STRIP, thumbPath} from '../lib/thumb.mjs';

test('slugs are readable and ignore punctuation and accents', () => {
  assert.equal(cardSlug('U.S.S. Enterprise-A, Free Spirit'), 'uss-enterprise-a-free-spirit');
  assert.equal(cardSlug("Dr. Joseph M'Benga"), 'dr-joseph-mbenga');
  assert.equal(cardSlug('Séance // Fire & Ice'), 'seance-fire-ice');
});

test('every card of the published sets has its own slug', () => {
  const files = ['data/target.json.gz', ...readdirSync('data').map(d => `data/${d}/target.json.gz`)].filter(existsSync);
  assert.ok(files.length >= 2);
  for (const f of files) {
    const j = JSON.parse(gunzipSync(readFileSync(f))), cards = Array.isArray(j) ? j : j.cards;
    const names = [...new Set(cards.map(c => c.name))], slugs = new Set(names.map(cardSlug));
    assert.ok(names.length > 100, f);
    assert.equal(slugs.size, names.length, f);
    assert.ok(!slugs.has(''), f);
  }
});

test('the address keeps other parameters and loses the card when it is closed', () => {
  assert.equal(withCard('?lang=en', 'TRK', 'Holo-Engineer'), '?lang=en&set=TRK&card=holo-engineer');
  assert.equal(withCard('?lang=en&set=TRK&card=holo-engineer', 'TRK', null), '?lang=en&set=TRK');
  assert.equal(findCard([{name: 'A'}, {name: 'Holo-Engineer'}], 'holo-engineer').name, 'Holo-Engineer');
  assert.equal(findCard([{name: 'A'}], null), undefined);
});

test('the art strip shows the same part of the card as the full image did', () => {
  // y offset for a tile of height h and a card drawn H high: position * (h - H). With the strip: position * (h - s*H) - top*H.
  for (const [h, H] of [[44, 326], [60, 225], [44, 760]])
    assert.ok(Math.abs(STRIP.position * (h - H) - (STRIP.position * (h - STRIP.height * H) - STRIP.top * H)) < 1e-9);
  assert.equal(thumbPath('/cards/fra/ja/x.webp'), '/cards/fra/ja/thumb/x.webp');
});
