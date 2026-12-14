import { MongoClient } from 'mongodb';

async function connectDb(client, dbName) {
  await client.connect();
  const db = client.db(dbName);

  await Promise.all([
    db.collection('rsvps').createIndex({ createdAt: 1 }),
    db.collection('wishes').createIndex({ createdAt: -1 }),
    db.collection('reactions').createIndex({ invitationSide: 1 }, { unique: true }),
  ]);

  return db;
}

export async function getDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI missing');
  if (globalThis.__weddingMongo) return globalThis.__weddingMongo.promise;

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  const databasePath = uri.split('?', 1)[0].split('/')[3];
  const connection = {
    client,
    promise: connectDb(client, databasePath ? undefined : 'wedding').catch(async (error) => {
      await client.close().catch(() => {});
      if (globalThis.__weddingMongo === connection) delete globalThis.__weddingMongo;
      throw error;
    }),
  };
  globalThis.__weddingMongo = connection;
  return connection.promise;
}

export async function closeDb() {
  const connection = globalThis.__weddingMongo;
  if (!connection) return;

  delete globalThis.__weddingMongo;
  await connection.promise.then(() => connection.client.close(), () => {});
}
