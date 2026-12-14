import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, describe, test } from 'node:test';
import { closeDb, getDb } from '../api/_lib/db.js';
import handler from '../api/wedding.js';

const testUri = process.env.TEST_MONGODB_URI;
const rsvp = { name: 'An', attending: 'yes', side: 'groom', guests: '2' };
const wish = { name: 'Bình', relation: 'Bạn cô dâu', emoji: '💖', message: 'Chúc mừng' };
const authorization = { authorization: 'Bearer t' };
const reactionUrl = '/api/wedding?reaction=1';
const jsonHeaders = { 'content-type': 'application/json' };

async function request({ method = 'GET', url = '/api/wedding', headers = {}, body } = {}) {
  const req = { method, url, headers, body };
  const result = { headers: {} };
  const res = {
    status(code) {
      result.status = code;
      return this;
    },
    json(data) {
      result.body = data;
      return this;
    },
    setHeader(name, value) {
      result.headers[name.toLowerCase()] = value;
    },
  };

  await handler(req, res);
  return result;
}

describe('/api/wedding', { skip: !testUri }, () => {
  let db;
  let databaseUri;

  before(async () => {
    const uri = new URL(testUri);
    uri.pathname = `/wedding_api_${randomUUID()}`;
    databaseUri = uri.toString();
    process.env.MONGODB_URI = databaseUri;
    process.env.RSVP_TOKEN = 't';
    delete process.env.WEDDING_REACTION_KEY;
    process.env.VITE_INVITATION_SIDE = 'groom';
    db = await getDb();
  });

  after(async () => {
    try {
      if (db) await (await getDb()).dropDatabase();
    } finally {
      await closeDb();
    }
  });

  test('rsvp lưu được', async () => {
    const response = await request({ method: 'POST', body: rsvp });

    assert.equal(response.status, 200);
    assert.equal(response.body.ok, true);
    assert.equal(typeof response.body.id, 'string');
    assert.equal(response.headers['cache-control'], 'no-store');
  });

  test('rsvp sai', async () => {
    const response = await request({ method: 'POST', body: { ...rsvp, guests: '9' } });

    assert.equal(response.status, 400);
    assert.deepEqual(response.body, { message: 'Dữ liệu không hợp lệ.' });
  });

  test('wish rồi list', async () => {
    const saved = await request({ method: 'POST', body: JSON.stringify({ ...wish, action: 'wish' }) });
    assert.equal(saved.status, 200);
    assert.equal(saved.body.ok, true);
    assert.equal(typeof saved.body.id, 'string');

    const listed = await request();
    assert.equal(listed.status, 200);
    assert.equal(listed.body.ok, true);
    assert.equal(listed.body.wishes[0].name, wish.name);
  });

  test('like hai lần', async () => {
    const initial = await request({ url: reactionUrl });
    assert.equal(initial.status, 200);
    assert.deepEqual(initial.body, { ok: true, likes: 0, hearts: 0 });

    const options = { method: 'POST', url: reactionUrl, headers: jsonHeaders };
    for (const [body, likes] of [[{ likes: 2 }, 2], ['{"likes":2}', 4]]) {
      const response = await request({ ...options, body });
      assert.equal(response.status, 200);
      assert.deepEqual(response.body, { ok: true, likes, hearts: 0 });
    }
    const listed = await request({ url: reactionUrl });
    assert.equal(listed.status, 200);
    assert.deepEqual(listed.body, { ok: true, likes: 4, hearts: 0 });

    const beacon = await request({
      ...options,
      headers: { 'content-type': 'application/json;charset=UTF-8' },
      body: '{"hearts":3}',
    });
    assert.equal(beacon.status, 200);
    assert.deepEqual(beacon.body, { ok: true, likes: 4, hearts: 3 });
  });

  test('reaction từ chối dữ liệu và content-type không hợp lệ', async () => {
    for (const options of [
      { headers: jsonHeaders, body: { likes: 99 } },
      { headers: jsonHeaders, body: '{"likes":' },
      { headers: { 'content-type': 'text/plain' }, body: '{"likes":2}' },
      { body: { likes: 2 } },
    ]) {
      const response = await request({ method: 'POST', url: reactionUrl, ...options });
      assert.equal(response.status, 400);
      assert.deepEqual(response.body, { message: 'Dữ liệu không hợp lệ.' });
    }
  });

  test('export cần token', async () => {
    const url = '/api/wedding?export=rsvps';

    for (const options of [
      { url },
      { url, headers: { authorization: 'Bearer sai' } },
      { url: `${url}&token=t` },
      { url: `${url}&reaction=1` },
    ]) {
      const response = await request(options);
      assert.equal(response.status, 401);
      assert.deepEqual(response.body, { message: 'Không thể xử lý yêu cầu.' });
      assert.equal(response.headers['cache-control'], 'no-store');
    }

    const response = await request({ url, headers: authorization });
    assert.equal(response.status, 200);
    assert.equal(response.body.ok, true);
    assert.equal(response.body.rows.length, 1);
    assert.equal(response.body.rows[0].guests, 2);
    assert.equal(response.headers['cache-control'], 'no-store');
  });

  test('export reactions trả số like và tim theo bên', async () => {
    const response = await request({ url: '/api/wedding?export=reactions', headers: authorization });

    assert.equal(response.status, 200);
    assert.deepEqual(response.body, { ok: true, rows: [{ invitationSide: 'groom', likes: 4, hearts: 3 }] });
  });

  test('export chỉ hỗ trợ GET và các loại dữ liệu hợp lệ', async () => {
    for (const type of ['other', '']) {
      const invalid = await request({ url: `/api/wedding?export=${type}`, headers: authorization });
      assert.equal(invalid.status, 400);
      assert.deepEqual(invalid.body, { message: 'Dữ liệu không hợp lệ.' });
    }

    const post = await request({ method: 'POST', url: '/api/wedding?export=rsvps', headers: authorization, body: rsvp });
    assert.equal(post.status, 405);
    assert.equal(post.headers.allow, 'GET');
  });

  test('import cần token và chỉ nhận GET', async () => {
    const url = '/api/wedding?import=1';

    for (const headers of [{}, { authorization: 'Bearer sai' }]) {
      const response = await request({ url, headers });
      assert.equal(response.status, 401);
      assert.deepEqual(response.body, { message: 'Không thể xử lý yêu cầu.' });
    }

    const post = await request({ method: 'POST', url, headers: authorization });
    assert.equal(post.status, 405);
    assert.equal(post.headers.allow, 'GET');
  });

  test('import dữ liệu đặt sẵn, gọi lại không trùng', async () => {
    const url = '/api/wedding?import=1';
    const first = await request({ url, headers: authorization });
    assert.equal(first.status, 200);
    assert.deepEqual(first.body, { ok: true, inserted: { rsvps: 3, wishes: 3 } });

    const second = await request({ url, headers: authorization });
    assert.deepEqual(second.body, { ok: true, inserted: { rsvps: 0, wishes: 0 } });

    const exported = await request({ url: '/api/wedding?export=wishes', headers: authorization });
    const hoaTam = exported.body.rows.find((row) => row.name === 'Hoa Tâm');
    assert.equal(hoaTam.createdAt, '2026-12-10T06:20:20.000Z');
    assert.equal(exported.body.rows.length, 4);
  });

  test('thiếu MONGODB_URI', async () => {
    delete process.env.MONGODB_URI;
    try {
      await closeDb();
      const response = await request();

      assert.equal(response.status, 503);
      assert.deepEqual(response.body, { message: 'Chưa cấu hình kết nối Google Sheet.' });
      assert.equal(response.headers['cache-control'], 'no-store');
    } finally {
      process.env.MONGODB_URI = databaseUri;
    }
  });

  test('lỗi MongoDB khi tải lời chúc', async () => {
    await closeDb();
    process.env.MONGODB_URI = 'mongodb://';
    try {
      const response = await request();

      assert.equal(response.status, 502);
      assert.deepEqual(response.body, { message: 'Không thể tải lời chúc từ Google Sheet. Vui lòng thử lại sau.' });
    } finally {
      process.env.MONGODB_URI = databaseUri;
    }
  });

  test('lỗi MongoDB khi đọc và ghi reaction', async () => {
    await closeDb();
    process.env.MONGODB_URI = 'mongodb://';
    try {
      for (const options of [{}, { method: 'POST', headers: jsonHeaders, body: { likes: 2 } }]) {
        const response = await request({ url: reactionUrl, ...options });
        assert.equal(response.status, 502);
        assert.deepEqual(response.body, { message: 'Không thể xử lý yêu cầu.' });
      }
    } finally {
      process.env.MONGODB_URI = databaseUri;
    }
  });
});
