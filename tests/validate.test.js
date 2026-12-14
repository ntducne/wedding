import assert from 'node:assert/strict';
import test from 'node:test';
import { SEED_RSVPS, SEED_WISHES } from '../api/_lib/seedData.js';
import { parseImportRows, parseReactionBatch, parseRsvp, parseWish } from '../api/_lib/validate.js';

const rsvp = {
  name: ' An ',
  attending: 'yes',
  side: 'bride',
  guests: '2',
  message: ' hi ',
  _id: 'x',
};

const wish = {
  name: 'B',
  relation: 'Bạn cô dâu',
  emoji: '💖',
  message: 'Chúc mừng',
  $where: 1,
};

test('parseRsvp hợp lệ', () => {
  assert.deepEqual(parseRsvp(rsvp, 'groom'), {
    name: 'An',
    attending: 'yes',
    side: 'bride',
    invitationSide: 'groom',
    guests: 2,
    message: 'hi',
  });
  assert.equal(parseRsvp({ ...rsvp, side: 'both' }, 'groom')?.side, 'both');
  assert.equal(parseRsvp({ ...rsvp, name: 'x'.repeat(150) }, 'groom')?.name.length, 150);
  assert.equal(parseRsvp({ ...rsvp, message: 'x'.repeat(2000) }, 'groom')?.message.length, 2000);
});

test('parseRsvp không đến', () => {
  assert.equal(parseRsvp({ ...rsvp, attending: 'no', guests: '3' }, 'groom').guests, 0);
});

test('parseRsvp từ chối', () => {
  for (const fields of [
    { name: '   ' },
    { name: 'x'.repeat(151) },
    { attending: 'maybe' },
    { side: 'x' },
    { guests: '0' },
    { guests: '6' },
    { guests: '2.5' },
    { guests: 'abc' },
    { message: 'x'.repeat(2001) },
  ]) {
    assert.equal(parseRsvp({ ...rsvp, ...fields }, 'groom'), null);
  }

  for (const data of [null, [rsvp], 'x']) {
    assert.equal(parseRsvp(data, 'groom'), null);
  }
});

test('parseWish hợp lệ', () => {
  assert.deepEqual(parseWish(wish), {
    name: 'B',
    relation: 'Bạn cô dâu',
    emoji: '💖',
    message: 'Chúc mừng',
  });
  assert.equal(parseWish({ ...wish, name: 'x'.repeat(150) })?.name.length, 150);
  assert.equal(parseWish({ ...wish, message: 'x'.repeat(2000) })?.message.length, 2000);
});

test('parseWish từ chối', () => {
  for (const fields of [
    { name: 'x'.repeat(151) },
    { relation: 'x' },
    { emoji: 'x' },
    { message: '   ' },
    { message: 'x'.repeat(2001) },
  ]) {
    assert.equal(parseWish({ ...wish, ...fields }), null);
  }
});

test('parseReactionBatch hợp lệ', () => {
  assert.deepEqual(parseReactionBatch({ likes: 3 }), { likes: 3, hearts: 0 });
  assert.deepEqual(parseReactionBatch({ hearts: 4 }), { likes: 0, hearts: 4 });
  assert.deepEqual(parseReactionBatch({ likes: 50, hearts: 50, invitationSide: 'bride' }), { likes: 50, hearts: 50 });
});

test('parseReactionBatch từ chối', () => {
  for (const data of [
    {},
    { likes: 0, hearts: 0 },
    { likes: 51 },
    { likes: -1 },
    { likes: 1.5 },
    { likes: '2' },
    { likes: 1, hearts: 51 },
    { likes: 1, hearts: null },
    [{ likes: 1 }],
    null,
  ]) {
    assert.equal(parseReactionBatch(data), null);
  }
});

test('dữ liệu đặt sẵn hợp lệ, dòng sai làm hỏng cả lô', () => {
  assert.equal(parseImportRows('rsvps', { rows: SEED_RSVPS }).length, 3);
  assert.equal(parseImportRows('wishes', { rows: SEED_WISHES }).length, 3);
  assert.equal(parseImportRows('wishes', { rows: [...SEED_WISHES, { ...SEED_WISHES[0], emoji: 'x' }] }), null);
  assert.equal(parseImportRows('wishes', { rows: [{ ...SEED_WISHES[0], createdAt: 'hôm qua' }] }), null);
  assert.equal(parseImportRows('rsvps', { rows: [{ ...SEED_RSVPS[0], invitationSide: 'both' }] }), null);
});
