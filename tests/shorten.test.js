import test from 'node:test'
import assert from 'node:assert/strict'
import handler from '../api/shorten.js'
import { shortenUrl } from '../src/shorten.js'

function response() {
  return { status(code) { this.code = code; return this }, json(body) { this.body = body; return this } }
}

test('Clean URI proxy encodes URLs and validates the returned hostname', async () => {
  const originalFetch = globalThis.fetch
  try {
    globalThis.fetch = async (url, options) => {
      assert.equal(url, 'https://cleanuri.com/api/v1/shorten')
      assert.equal(options.body.get('url'), 'https://example.com/?a=1&b=2')
      return { ok: true, json: async () => ({ result_url: 'https://cleanuri.com/abc' }) }
    }
    const res = response()
    await handler({ method: 'POST', body: { url: 'https://example.com/?a=1&b=2' } }, res)
    assert.equal(res.code, 200)
    assert.equal(res.body.result_url, 'https://cleanuri.com/abc')
    globalThis.fetch = async () => ({ ok: true, json: async () => ({ result_url: 'https://example.net/abc' }) })
    const invalid = response()
    await handler({ method: 'POST', body: { url: 'https://example.com' } }, invalid)
    assert.equal(invalid.code, 503)
  } finally { globalThis.fetch = originalFetch }
})

test('client uses Clean URI, falls back on failure, and preserves validation errors', async () => {
  const originalFetch = globalThis.fetch
  try {
    globalThis.fetch = async () => ({ ok: true, json: async () => ({ result_url: 'https://cleanuri.com/abc' }) })
    assert.equal(await shortenUrl('https://example.com'), 'https://cleanuri.com/abc')
    globalThis.fetch = async (url) => typeof url === 'string'
      ? { ok: false, status: 503 }
      : { ok: true, json: async () => ({ shorturl: 'https://is.gd/abc' }) }
    assert.equal(await shortenUrl('https://example.com'), 'https://is.gd/abc')
    globalThis.fetch = async () => ({ ok: false, status: 400, json: async () => ({ error: 'Invalid link' }) })
    await assert.rejects(shortenUrl('https://example.com'), /Invalid link/)
  } finally { globalThis.fetch = originalFetch }
})
