import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const SOURCE = readFileSync(fileURLToPath(new URL('../../public/sw.js', import.meta.url)), 'utf8')
const ORIGIN = 'https://arbol.ejemplo'
const PAGE = '<script type="module" src="/assets/index-abc.js"></script><link rel="stylesheet" href="/assets/index-abc.css">'

function startWorker({ version = 'v2', network, stores = {} }) {
  const all = new Map(Object.entries(stores).map(([name, entries]) => [name, new Map(Object.entries(entries))]))
  const keyOf = (request) => new URL(typeof request === 'string' ? request : request.url, ORIGIN).pathname
  const open = async (name) => {
    if (!all.has(name)) all.set(name, new Map())
    const cache = all.get(name)
    return {
      put: async (request, response) => { cache.set(keyOf(request), response) },
      addAll: async (paths) => { for (const path of paths) cache.set(path, await network(path)) },
    }
  }
  const caches = {
    open,
    keys: async () => [...all.keys()],
    delete: async (name) => all.delete(name),
    match: async (request) => [...all.values()].map((cache) => cache.get(keyOf(request))).find(Boolean),
  }
  const listeners = {}
  const self = {
    location: { href: `${ORIGIN}/sw.js?v=${version}`, origin: ORIGIN },
    addEventListener: (type, listener) => { listeners[type] = listener },
    skipWaiting: async () => {},
    clients: { claim: async () => {} },
  }
  new Function('self', 'caches', 'fetch', SOURCE)(self, caches, async (request) => network(keyOf(request)))
  const dispatch = async (type, event = {}) => {
    const pending = []
    let answer
    listeners[type]({ ...event, waitUntil: (promise) => pending.push(promise), respondWith: (promise) => { answer = promise } })
    const response = await answer
    await Promise.all(pending)
    return response
  }
  const visit = (path, mode = 'navigate') => dispatch('fetch', { request: { method: 'GET', mode, url: `${ORIGIN}${path}` } })
  return { all, dispatch, visit }
}

const online = async (path) => new Response(path === '/' ? PAGE : path, { status: 200 })
const offline = async () => { throw new TypeError('sin red') }

describe('service worker', () => {
  it('al instalarse guarda la portada y sus archivos, y al activarse borra las versiones anteriores', async () => {
    const worker = startWorker({ network: online, stores: { 'linaje-v1': { '/': 'vieja' }, 'otra-app': {} } })
    await worker.dispatch('install')
    await worker.dispatch('activate')
    expect([...worker.all.keys()]).toEqual(['otra-app', 'linaje-v2'])
    expect([...worker.all.get('linaje-v2').keys()].sort()).toEqual(['/', '/assets/index-abc.css', '/assets/index-abc.js', '/icon-192.png', '/icon-512.png', '/manifest.webmanifest'])
  })

  it('no guarda como portada ni un árbol ni una página de error', async () => {
    const worker = startWorker({ network: async (path) => new Response(path, { status: path === '/' ? 502 : 200 }) })
    expect((await worker.visit('/arbre/garcia')).status).toBe(200)
    expect((await worker.visit('/')).status).toBe(502)
    expect(worker.all.size).toBe(0)
  })

  it('sin red abre la portada guardada, y nunca responde a la API', async () => {
    const worker = startWorker({ network: offline, stores: { 'linaje-v2': { '/': 'portada' } } })
    expect(await worker.visit('/arbre/garcia')).toBe('portada')
    expect(await worker.visit('/api/trees/1/graph', 'cors')).toBeUndefined()
    expect(await worker.visit('/trees/1/media/2', 'no-cors')).toBeUndefined()
  })
})
