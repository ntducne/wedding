import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, describe, test } from 'node:test'
import { addReactions, exportRows, getReactions, insertRsvp, insertWish, listWishes } from '../api/_lib/store.js'
import { closeDb, getDb } from '../api/_lib/db.js'

const testUri = process.env.TEST_MONGODB_URI

describe('MongoDB store', { skip: !testUri }, () => {
  let db

  before(async () => {
    const uri = new URL(testUri)
    uri.pathname = `/wedding_store_${randomUUID()}`
    process.env.MONGODB_URI = uri.toString()
    db = await getDb()
  })

  after(async () => {
    try {
      if (db) await db.dropDatabase()
    } finally {
      await closeDb()
    }
  })

  test('insert và listWishes', async () => {
    const older = { name: 'An', relation: 'Bạn bè thân thiết', emoji: '🥂', message: 'An' }
    const newer = { ...older, name: 'Bình', message: 'Bình' }
    const olderDate = new Date('2026-01-01T00:00:00.000Z')
    const olderId = await insertWish(db, older)
    await db.collection('wishes').updateOne({ name: older.name }, { $set: { createdAt: olderDate } })
    const newerId = await insertWish(db, newer)

    assert.match(olderId, /^[a-f0-9]{24}$/)
    assert.match(newerId, /^[a-f0-9]{24}$/)
    const wishes = await listWishes(db)
    assert.equal(wishes.length, 2)
    assert.ok(Date.parse(wishes[0].createdAt) > olderDate.getTime())
    assert.deepEqual(wishes, [
      { ...newer, createdAt: new Date(wishes[0].createdAt).toISOString() },
      { ...older, createdAt: olderDate.toISOString() },
    ])
  })

  test('addReactions cộng đủ khi ghi song song', async () => {
    const results = await Promise.all(
      Array.from({ length: 10 }, () => addReactions(db, 'groom', { likes: 1, hearts: 2 })),
    )

    assert.deepEqual(results.sort((a, b) => a.likes - b.likes),
      Array.from({ length: 10 }, (_, index) => ({ likes: index + 1, hearts: (index + 1) * 2 })))
    assert.deepEqual(await getReactions(db, 'groom'), { likes: 10, hearts: 20 })
    const reactions = db.collection('reactions')
    assert.equal(await reactions.countDocuments({ invitationSide: 'groom' }), 1)
    assert.ok((await reactions.findOne({ invitationSide: 'groom' })).updatedAt instanceof Date)
    const indexes = await reactions.indexes()
    assert.ok(indexes.some(({ key, unique }) => unique === true && key.invitationSide === 1 && Object.keys(key).length === 1))
  })

  test('getReactions tách theo bên', async () => {
    assert.deepEqual(await getReactions(db, 'bride'), { likes: 0, hearts: 0 })
    assert.deepEqual(await addReactions(db, 'bride', { likes: 0, hearts: 3 }), { likes: 0, hearts: 3 })
    assert.deepEqual(await getReactions(db, 'bride'), { likes: 0, hearts: 3 })
    assert.deepEqual(await getReactions(db, 'groom'), { likes: 10, hearts: 20 })
  })

  test('exportRows', async () => {
    const rsvp = { name: 'An', attending: 'yes', side: 'groom', invitationSide: 'groom', guests: 1, message: '' }
    const id = await insertRsvp(db, rsvp)

    assert.match(id, /^[a-f0-9]{24}$/)
    const rows = await exportRows(db, 'rsvps')
    assert.equal(rows.length, 1)
    assert.deepEqual(rows, [{ ...rsvp, createdAt: new Date(rows[0].createdAt).toISOString() }])
    assert.deepEqual(await exportRows(db, 'wishes'), (await listWishes(db)).reverse())
    assert.deepEqual(await exportRows(db, 'reactions'), [
      { invitationSide: 'bride', likes: 0, hearts: 3 },
      { invitationSide: 'groom', likes: 10, hearts: 20 },
    ])
  })
})
