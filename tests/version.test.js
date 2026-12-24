import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// 番号がそろっていないと、端末に残った古いファイルと新しいファイルが混ざって画面が出なくなる
test('読み込むファイルの ?v= がすべて付いていて同じ番号', () => {
  const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
  const refs = [...read('index.html').matchAll(/(?:href|src)="((?:css|js)\/[^"]+)"/g), ...read('js/app.js').matchAll(/from '([^']+)'/g)].map(m => m[1]);
  assert.equal(refs.length, 4);
  assert.equal(new Set(refs.map(r => r.match(/\?v=(\d+)$/)?.[1] ?? `なし: ${r}`)).size, 1, refs.join(' '));
  assert.match(refs[0], /\?v=\d+$/);
});
