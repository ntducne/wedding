const wishProjection = { _id: 0, name: 1, relation: 1, emoji: 1, message: 1, createdAt: 1 };
const reactionProjection = { _id: 0, likes: 1, hearts: 1 };
const rsvpProjection = {
  _id: 0,
  name: 1,
  attending: 1,
  side: 1,
  invitationSide: 1,
  guests: 1,
  message: 1,
  createdAt: 1,
};

async function insertDocument(db, collection, doc) {
  const { insertedId } = await db.collection(collection).insertOne({ ...doc, createdAt: new Date() });
  return insertedId.toHexString();
}

function formatCreatedAt({ createdAt, ...fields }) {
  return { ...fields, createdAt: createdAt.toISOString() };
}

export function insertRsvp(db, doc) {
  return insertDocument(db, 'rsvps', doc);
}

export function insertWish(db, doc) {
  return insertDocument(db, 'wishes', doc);
}

export async function listWishes(db) {
  const rows = await db.collection('wishes')
    .find({}, { projection: wishProjection })
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray();
  return rows.map(formatCreatedAt);
}

export async function getReactions(db, invitationSide) {
  const totals = await db.collection('reactions')
    .findOne({ invitationSide }, { projection: reactionProjection });
  return totals ?? { likes: 0, hearts: 0 };
}

export function addReactions(db, invitationSide, { likes, hearts }) {
  return db.collection('reactions').findOneAndUpdate(
    { invitationSide },
    { $inc: { likes, hearts }, $set: { updatedAt: new Date() } },
    { upsert: true, returnDocument: 'after', projection: reactionProjection },
  );
}

export async function exportRows(db, type) {
  if (type === 'reactions') {
    return db.collection('reactions')
      .find({}, { projection: { ...reactionProjection, invitationSide: 1 } })
      .sort({ invitationSide: 1 })
      .toArray();
  }

  const projection = type === 'rsvps' ? rsvpProjection : wishProjection;
  const rows = await db.collection(type)
    .find({}, { projection })
    .sort({ createdAt: 1 })
    .toArray();
  return rows.map(formatCreatedAt);
}

export async function importRows(db, type, docs) {
  const { upsertedCount } = await db.collection(type).bulkWrite(docs.map((doc) => ({
    updateOne: {
      filter: { name: doc.name, createdAt: doc.createdAt },
      update: { $setOnInsert: doc },
      upsert: true,
    },
  })));
  return upsertedCount;
}
