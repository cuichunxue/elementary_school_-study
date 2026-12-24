import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { ARCADE, arcadeFor } from '../js/data/arcade.js';
test('登録した10本とファイルが過不足なく一致する', () => {
  const dir = new URL('../arcade/', import.meta.url);
  assert.equal(ARCADE.length, 10);
  assert.deepEqual(readdirSync(new URL('games/', dir)).sort(), [...ARCADE.map(g => g.id), 'shared'].sort());
  for (const g of ARCADE) { assert.ok(existsSync(new URL(`games/${g.id}/index.html`, dir))); assert.ok(existsSync(new URL(`thumbs/${g.id}.webp`, dir))); }
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(n => arcadeFor(n).length), [4, 4, 7, 6, 6, 6]); // 元サイトの学年別の本数
});
