import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { connectDatabase, closeDatabase } from './database.js'
import { saveDigestPreferences } from './digest.js'
import { handleNewsRequest } from './news.js'

const envPath = fileURLToPath(new URL('../.env', import.meta.url))
try {
  const envText = await readFile(envPath, 'utf8')
  for (const line of envText.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (!match || match[1] in process.env) continue
    process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2')
  }
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}

const sendJson = (response, status, body, headers = {}) => {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  })
  response.end(JSON.stringify(body))
}

async function readJsonBody(request) {
  let body = ''
  for await (const chunk of request) {
    body += chunk
    if (body.length > 16_384) throw new Error('Request body is too large.')
  }
  try {
    return JSON.parse(body || '{}')
  } catch {
    throw new Error('Request body must be valid JSON.')
  }
}

await connectDatabase()

const port = Number.parseInt(process.env.PORT || '5000', 10)
const server = createServer(async (request, response) => {
  try {
    const requestUrl = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`)

    if (request.method === 'GET' && requestUrl.pathname === '/api/news') {
      const result = await handleNewsRequest(requestUrl)
      sendJson(response, result.status, result.body, { 'Cache-Control': result.cacheControl })
      return
    }

    if (request.method === 'POST' && requestUrl.pathname === '/api/digest/preferences') {
      const input = await readJsonBody(request)
      const result = await saveDigestPreferences(input)
      sendJson(response, result.status, result.body)
      return
    }

    if (request.method === 'GET' && requestUrl.pathname === '/api/health') {
      sendJson(response, 200, { status: 'ok', service: 'GchatNews API', database: 'connected' })
      return
    }

    sendJson(response, 404, { error: 'Route not found' })
  } catch (error) {
    console.error('API request failed:', error)
    const status = error.message === 'Request body must be valid JSON.' ? 400 : error.message === 'Request body is too large.' ? 413 : 500
    sendJson(response, status, { error: status < 500 ? error.message : 'The request could not be completed.' })
  }
})

server.listen(port, '127.0.0.1', () => {
  console.log(`GchatNews API listening at http://127.0.0.1:${port}`)
})

async function shutdown() {
  server.close(async () => {
    await closeDatabase()
    process.exit(0)
  })
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

