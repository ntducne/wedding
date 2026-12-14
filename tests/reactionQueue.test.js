import assert from 'node:assert/strict';
import { test } from 'node:test';

const reactionUrl = '/api/wedding?reaction=1';
let moduleId = 0;

async function setup(t, reply) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const calls = [];
  const fetchMock = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, reactionUrl);
    if (options.method === 'POST') {
      assert.equal(options.headers['Content-Type'], 'application/json');
      const batch = JSON.parse(options.body);
      calls.push(batch);
      if (!reply) return Response.json({ ok: true, ...batch });
    }
    return reply(options, calls);
  });

  const queue = await import(`../src/reactionQueue.js?test=${moduleId++}`);
  return { ...queue, calls, fetchMock };
}

async function tick(t, milliseconds) {
  t.mock.timers.tick(milliseconds);
  await new Promise(resolve => setImmediate(resolve));
}

test('three likes send together two seconds after the last click', async t => {
  const { addReaction, calls, onReactionTotals } = await setup(t, () =>
    Response.json({ ok: true, likes: 13, hearts: 4 }));
  const totals = [];
  onReactionTotals(value => totals.push(value));
  const unsubscribe = onReactionTotals(() => assert.fail());
  unsubscribe();

  addReaction('likes');
  addReaction('likes');
  await tick(t, 1000);
  addReaction('likes');
  await tick(t, 1999);
  assert.deepEqual(calls, []);

  await tick(t, 1);
  assert.deepEqual(calls, [{ likes: 3, hearts: 0 }]);
  assert.deepEqual(totals, [{ likes: 13, hearts: 4 }]);
});

test('batches cap both reaction types at 50 and send the remainder', async t => {
  const { addReaction, calls } = await setup(t);
  for (let index = 0; index < 120; index++) addReaction('likes');
  for (let index = 0; index < 51; index++) addReaction('hearts');

  await tick(t, 2000);
  assert.deepEqual(calls, [
    { likes: 50, hearts: 50 },
    { likes: 50, hearts: 1 },
    { likes: 20, hearts: 0 },
  ]);
});

test('failed sends keep both reaction types and retry after ten seconds', async t => {
  const { addReaction, calls, getReactionLikeCount, onReactionTotals } = await setup(t, (options, batches) => {
    if (batches.length === 1) throw new TypeError();
    if (batches.length === 2) return Response.json({ ok: false }, { status: 502 });
    return Response.json({ ok: true, likes: 8, hearts: 3 });
  });
  const totals = [];
  onReactionTotals(value => totals.push(value));
  addReaction('likes');
  addReaction('hearts');
  await tick(t, 2000);

  assert.equal(getReactionLikeCount(), 1);
  await tick(t, 9999);
  assert.equal(calls.length, 1);
  await tick(t, 1);
  assert.deepEqual(totals, []);
  await tick(t, 10000);

  assert.deepEqual(calls, Array(3).fill({ likes: 1, hearts: 1 }));
  assert.deepEqual(totals, [{ likes: 8, hearts: 3 }]);
  assert.equal(getReactionLikeCount(), 8);
});

test('the displayed count includes new clicks while a batch is in flight', async t => {
  const firstPost = Promise.withResolvers();
  const { addReaction, calls, getReactionLikeCount, loadReactionTotals } = await setup(t, (options, batches) => {
    if (!options.method) return Response.json({ ok: true, likes: 10, hearts: 0 });
    if (batches.length === 1) return firstPost.promise;
    return Response.json({ ok: true, likes: 12, hearts: 0 });
  });

  addReaction('likes');
  await loadReactionTotals();
  assert.equal(getReactionLikeCount(), 11);
  await tick(t, 2000);

  addReaction('likes');
  assert.equal(getReactionLikeCount(), 12);
  await tick(t, 1000);
  firstPost.resolve(Response.json({ ok: true, likes: 11, hearts: 0 }));
  await tick(t, 0);
  assert.equal(calls.length, 1);
  assert.equal(getReactionLikeCount(), 12);

  await tick(t, 1000);
  assert.deepEqual(calls, [{ likes: 1, hearts: 0 }, { likes: 1, hearts: 0 }]);
  assert.equal(getReactionLikeCount(), 12);
});

test('a late initial total cannot overwrite a completed batch', async t => {
  const initialGet = Promise.withResolvers();
  const { addReaction, getReactionLikeCount, loadReactionTotals } = await setup(t, options => {
    if (!options.method) return initialGet.promise;
    return Response.json({ ok: true, likes: 11, hearts: 0 });
  });

  const initialLoad = loadReactionTotals();
  addReaction('likes');
  await tick(t, 2000);
  initialGet.resolve(Response.json({ ok: true, likes: 10, hearts: 0 }));
  await initialLoad;

  assert.equal(getReactionLikeCount(), 11);
});

test('pagehide sends remaining reactions as JSON beacons without repeating the active batch', async t => {
  const page = new EventTarget();
  globalThis.window = page;
  t.after(() => { delete globalThis.window; });
  const beacons = [];
  t.mock.getter(globalThis, 'navigator', () => ({
    sendBeacon(url, body) {
      beacons.push({ url, body });
      return beacons.length === 1;
    },
  }));
  const firstPost = Promise.withResolvers();
  const { addReaction, calls } = await setup(t, (options, batches) => {
    if (batches.length === 1) return firstPost.promise;
    return Response.json({ ok: true, likes: 1, hearts: 55 });
  });

  addReaction('likes');
  await tick(t, 2000);
  for (let index = 0; index < 55; index++) addReaction('hearts');
  page.dispatchEvent(new Event('pagehide'));

  assert.equal(beacons.length, 2);
  for (const { url, body } of beacons) {
    assert.equal(url, reactionUrl);
    assert.ok(body instanceof Blob);
    assert.equal(body.type, 'application/json');
  }
  assert.deepEqual(await Promise.all(beacons.map(async ({ body }) => JSON.parse(await body.text()))), [
    { likes: 0, hearts: 50 },
    { likes: 0, hearts: 5 },
  ]);
  assert.deepEqual(calls, [{ likes: 1, hearts: 0 }]);

  firstPost.resolve(Response.json({ ok: true, likes: 1, hearts: 0 }));
  await tick(t, 9999);
  assert.equal(calls.length, 1);
  await tick(t, 1);
  assert.deepEqual(calls, [{ likes: 1, hearts: 0 }, { likes: 0, hearts: 5 }]);
});
