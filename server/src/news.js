const allowedEndpoints = new Set(['top-headlines', 'search'])
const allowedCategories = new Set([
  'general', 'world', 'nation', 'business', 'technology',
  'entertainment', 'sports', 'science', 'health',
])
const responseCache = new Map()
const CACHE_TTL_MS = 45_000

const getStringParam = (params, key) => (params.get(key) || '').trim()
const jsonResult = (status, body, cacheControl = 'no-store') => ({ status, body, cacheControl })

export async function handleNewsRequest(requestUrl) {
  const apiKey = process.env.GNEWS_API_KEY
  if (!apiKey) return jsonResult(500, { error: 'GNEWS_API_KEY is not configured' })

  const paramsIn = requestUrl.searchParams
  const endpoint = getStringParam(paramsIn, 'endpoint')
  if (!allowedEndpoints.has(endpoint)) {
    return jsonResult(400, { error: 'Invalid news endpoint' })
  }

  const params = new URLSearchParams()
  const language = getStringParam(paramsIn, 'lang')
  const country = getStringParam(paramsIn, 'country')
  const category = getStringParam(paramsIn, 'category')
  const query = getStringParam(paramsIn, 'q')
  const sortBy = getStringParam(paramsIn, 'sortby')
  const pageValue = Number.parseInt(getStringParam(paramsIn, 'page') || '1', 10)
  const maxValue = Number.parseInt(getStringParam(paramsIn, 'max') || '9', 10)

  if (language && /^[a-z]{2}$/i.test(language)) params.set('lang', language)
  if (country && /^[a-z]{2}$/i.test(country)) params.set('country', country)
  if (category && allowedCategories.has(category)) params.set('category', category)
  if (query) params.set('q', query.slice(0, 200))
  if (endpoint === 'search' && !query) {
    return jsonResult(400, { error: 'A search query is required' })
  }
  if (sortBy && ['publishedAt', 'relevance'].includes(sortBy)) params.set('sortby', sortBy)
  params.set('page', String(Number.isFinite(pageValue) ? Math.max(1, pageValue) : 1))
  params.set('max', String(Number.isFinite(maxValue) ? Math.min(9, Math.max(1, maxValue)) : 9))

  const cacheKey = `${endpoint}?${params.toString()}`
  const cached = responseCache.get(cacheKey)
  if (cached && Date.now() - cached.createdAt < CACHE_TTL_MS) {
    return jsonResult(cached.status, cached.body, 'public, max-age=45, stale-while-revalidate=60')
  }

  try {
    const upstream = await fetch(`https://gnews.io/api/v4/${endpoint}?${params.toString()}`, {
      headers: { 'X-Api-Key': apiKey },
      signal: AbortSignal.timeout(12_000),
    })
    const body = await upstream.json()
    const cacheControl = upstream.ok ? 'public, max-age=45, stale-while-revalidate=60' : 'no-store'
    if (upstream.ok) responseCache.set(cacheKey, { status: upstream.status, body, createdAt: Date.now() })
    return jsonResult(upstream.status, body, cacheControl)
  } catch (error) {
    console.error('GNews request failed:', error)
    return jsonResult(502, { error: 'News provider is unavailable' })
  }
}
