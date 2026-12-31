export async function shortenUrl(url) {
  const endpoint = new URL('https://is.gd/create.php')
  endpoint.search = new URLSearchParams({ format: 'json', url }).toString()
  const response = await fetch(endpoint, { signal: AbortSignal.timeout(10000) })
  if (!response.ok) throw new Error('The shortening service is unavailable. Please try again.')
  const data = await response.json()
  if (data.errorcode || !data.shorturl) throw new Error(data.errormessage || 'Could not shorten this link. Please try again.')
  const result = new URL(data.shorturl)
  if (result.protocol !== 'https:' || result.hostname !== 'is.gd') throw new Error('The shortening service returned an invalid link.')
  return result.href
}
