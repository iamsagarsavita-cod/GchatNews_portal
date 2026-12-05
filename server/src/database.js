import { MongoClient } from 'mongodb'

let client
let database

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not configured. Set it in server/.env.')

  client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 })
  await client.connect()
  database = client.db(process.env.MONGODB_DB || 'GchatNews')
  await database.command({ ping: 1 })
  await database.collection('digest_preferences').createIndex({ phone: 1 }, { unique: true })
  console.log(`MongoDB connected to database: ${database.databaseName}`)
  return database
}

export function getDatabase() {
  if (!database) throw new Error('MongoDB is not connected.')
  return database
}

export async function closeDatabase() {
  if (client) await client.close()
}
