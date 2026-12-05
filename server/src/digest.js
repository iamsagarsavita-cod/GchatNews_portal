import { getDatabase } from './database.js'

const allowedTopics = new Set([
  'business', 'technology', 'sports', 'world',
  'nation', 'health', 'science', 'entertainment',
])
const allowedTimes = new Set(['06:00', '08:00', '12:00', '18:00', '21:00'])
const allowedFrequencies = new Set(['daily', 'weekly'])

export async function saveDigestPreferences(input) {
  const digits = typeof input?.phone === 'string'
    ? input.phone.replace(/\D/g, '')
    : ''
  if (digits.length < 10 || digits.length > 15) {
    return { status: 400, body: { error: 'Enter a valid phone number with country code.' } }
  }
  

  const topics = Array.isArray(input.topics)
    ? [...new Set(input.topics.filter((topic) => allowedTopics.has(topic)))]
    : []
  if (topics.length === 0) {
    return { status: 400, body: { error: 'Choose at least one news topic.' } }
  }
  if (!allowedTimes.has(input.time)) {
    return { status: 400, body: { error: 'Choose a valid delivery time.' } }
  }
  if (typeof input.enabled !== 'boolean') {
    return { status: 400, body: { error: 'Daily digest status must be enabled or disabled.' } }
  }
  const frequency = input.frequency || 'daily'
  if (!allowedFrequencies.has(frequency)) {
    return { status: 400, body: { error: 'Choose a valid digest frequency.' } }
  }

  const now = new Date()
  const phone = `+${digits}`
  await getDatabase().collection('digest_preferences').updateOne(
    { phone },
    {
      $set: { topics, deliveryTime: input.time, frequency, enabled: input.enabled, updatedAt: now },
      $setOnInsert: { phone, createdAt: now },
    },
    { upsert: true },
  )

  return { status: 200, body: { message: 'Digest preferences saved.', phone } }
}
