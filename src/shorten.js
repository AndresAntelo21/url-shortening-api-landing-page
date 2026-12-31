function validateShortUrl(value, hostname) {
  const result = new URL(value)
  if (result.protocol !== 'https:' || result.hostname !== hostname) throw new Error('The shortening service returned an invalid link.')
  return result.href
}

export async function shortenUrl(url) {
  // The serverless route avoids Clean URI's cross-origin restrictions. Static
  // deployments and development servers may not have this route available.
  try {
    const response = await fetch(`${import.meta.env?.BASE_URL || '/'}api/shorten`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
      signal: AbortSignal.timeout(5000),
    })
    if (response.ok) {
      const data = await response.json()
      return validateShortUrl(data.result_url, 'cleanuri.com')
    }
    if (response.status === 400) {
      const data = await response.json()
      const error = new Error(data.error || 'Could not shorten this link.')
      error.name = 'CleanUriValidationError'
      throw error
    }
  } catch (error) {
    if (error.name === 'CleanUriValidationError') throw error
  }

  const endpoint = new URL('https://is.gd/create.php')
  endpoint.search = new URLSearchParams({ format: 'json', url }).toString()
  const response = await fetch(endpoint, { signal: AbortSignal.timeout(10000) })
  if (!response.ok) throw new Error('The shortening service is unavailable. Please try again.')
  const data = await response.json()
  if (data.errorcode || !data.shorturl) throw new Error(data.errormessage || 'Could not shorten this link. Please try again.')
  return validateShortUrl(data.shorturl, 'is.gd')
}
