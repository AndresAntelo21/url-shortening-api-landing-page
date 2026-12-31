export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' })
  let url
  try {
    url = new URL(req.body?.url)
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error()
  } catch {
    return res.status(400).json({ error: 'Please enter a valid URL.' })
  }
  try {
    const response = await fetch('https://cleanuri.com/api/v1/shorten', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ url: url.href }),
      signal: AbortSignal.timeout(3000),
    })
    if (!response.ok) return res.status(503).json({ error: 'Clean URI is unavailable.' })
    const data = await response.json()
    if (data.error) return res.status(400).json({ error: data.error })
    const short = new URL(data.result_url)
    if (short.protocol !== 'https:' || short.hostname !== 'cleanuri.com') throw new Error('Invalid response')
    return res.status(200).json({ result_url: short.href })
  } catch {
    return res.status(503).json({ error: 'Clean URI is unavailable.' })
  }
}
