import { MongoClient } from 'mongodb';

if (!process.env.MONGODB_URI || !process.env.MONGODB_DB) {
  throw new Error('Hãy cấu hình MONGODB_URI và MONGODB_DB trong file .env.');
}

export const client = new MongoClient(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 5000,
});

export async function connectDatabase() {
  await client.connect();
  const db = client.db(process.env.MONGODB_DB);
  await db.command({ ping: 1 });
  return db;
}
