import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const S = require('../lib.js');
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('a 2 kW appliance on 230 V draws 8.7 A and takes a 13 A fuse', () => {
  const r = S.deviceFuse(2000, 230);
  near(r.current, 2000 / 230);
  assert.equal(r.fuse, 13);
  assert.equal(r.tooBig, false);
});

test('a small load takes the smallest fuse in the list', () => {
  assert.equal(S.deviceFuse(200, 230).fuse, 3);
});

test('a load beyond the list is flagged rather than given a fuse', () => {
  const r = S.deviceFuse(30000, 230);
  assert.equal(r.fuse, null);
  assert.equal(r.tooBig, true);
});

test('the fuse always covers the current with a margin', () => {
  const r = S.deviceFuse(1000, 230);
  assert.ok(r.fuse >= r.current);
  assert.ok(r.margin >= 1.25);
});

test('230 V across a kilohm is lethal', () => {
  const r = S.bodyCurrent(230, 1000);
  near(r.milliamps, 230);
  assert.equal(r.lethal, true);
  assert.match(r.verdict, /مميت/);
});

test('a high resistance keeps the current in the tingling band', () => {
  const r = S.bodyCurrent(12, 100000);
  assert.ok(r.milliamps < 1);
  assert.equal(r.dangerous, false);
  assert.match(r.verdict, /مش محسوس/);
});

test('the bands are ordered as the current rises', () => {
  assert.match(S.bodyCurrent(5, 1000).verdict, /وخز/);
  assert.match(S.bodyCurrent(24, 1000).verdict, /خطر شديد/);
  assert.match(S.bodyCurrent(230, 1000).verdict, /مميت/);
});

test('the energy and the cost of running an appliance', () => {
  const r = S.energyCost(2000, 3, 1.5);
  near(r.kwh, 6);
  near(r.cost, 9);
  near(r.joules, 21600000);
});

test('an appliance left on for no time costs nothing', () => {
  const r = S.energyCost(2000, 0, 1.5);
  near(r.kwh, 0);
  near(r.cost, 0);
});

test('the refusals carry their Arabic messages', () => {
  assert.throws(() => S.deviceFuse(0, 230), /قدرة الجهاز لازم يكون أكبر من صفر/);
  assert.throws(() => S.deviceFuse(2000, 0), /جهد المصدر لازم يكون أكبر من صفر/);
  assert.throws(() => S.bodyCurrent(230, 0), /مقاومة الجسم لازم يكون أكبر من صفر/);
  assert.throws(() => S.energyCost(2000, -1, 1.5), /عدد الساعات لازم يكون موجب أو صفر/);
  assert.throws(() => S.energyCost(2000, 1, 0), /سعر الكيلووات ساعة لازم يكون أكبر من صفر/);
  assert.throws(() => S.deviceFuse('2000', 230), /قيمة غير صالحة/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Safety.deviceFuse, 'function');
  assert.equal(sandbox.Safety.deviceFuse(2000, 230).fuse, 13);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not divide by the voltage itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Safety\.deviceFuse/);
  assert.match(page, /Safety\.bodyCurrent/);
  assert.match(page, /Safety\.energyCost/);
  const inline = page.split('<script>')[1] || '';
  assert.doesNotMatch(inline, /\* 3600/);
});
