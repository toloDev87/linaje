import { afterEach, expect, it, vi } from 'vitest'
import { mergePerson } from './treeApi.js'

afterEach(() => vi.unstubAllGlobals())

it('la fusión envía el destino en JSON', async () => {
  const fetch = vi.fn().mockResolvedValue(new Response('{"ok":true}', { status: 200 }))
  vi.stubGlobal('fetch', fetch)
  await mergePerson('t1', 'drop', 'keep', 'token')
  const [url, options] = fetch.mock.calls[0]
  expect(url).toMatch(/\/trees\/t1\/persons\/drop\/merge$/)
  expect(options.method).toBe('POST')
  expect(JSON.parse(options.body)).toEqual({ into: 'keep' })
})
