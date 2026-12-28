import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, it } from 'node:test'
import { handleWrite } from '../lib/api.js'
import { isValidSession, isValidToken, sessionValue } from '../lib/auth.js'
import { buildFeed } from '../lib/feed.js'
import { NotFoundError, ValidationError } from '../lib/incidents.js'
import { createStore } from '../lib/store.js'

const input = { title: 'API down', impact: 'outage', componentIds: ['api'], message: 'We are looking into it.' }
let folder
let file

beforeEach(async () => {
  folder = await mkdtemp(path.join(os.tmpdir(), 'status-'))
  file = path.join(folder, 'nested', 'status.json')
})
afterEach(() => rm(folder, { recursive: true }))

describe('store', () => {
  it('creates sample data on the first read and keeps changes', async () => {
    const store = createStore(file)
    const { id } = await store.addIncident(input)
    const saved = JSON.parse(await readFile(file, 'utf8'))
    assert.equal(saved.incidents[0].id, id)
    assert.equal(saved.components.length, 4)
  })

  it('keeps every change when several arrive together', async () => {
    const store = createStore(file)
    const before = (await store.read()).incidents.length
    await Promise.all(Array.from({ length: 20 }, () => store.addIncident(input)))
    assert.equal((await store.read()).incidents.length, before + 20)
  })

  it('keeps working after a refused change', async () => {
    const store = createStore(file)
    await assert.rejects(store.addIncident({ ...input, componentIds: ['nope'] }), ValidationError)
    await assert.rejects(store.updateIncident('nope', {}), NotFoundError)
    assert.ok(await store.addIncident(input))
  })

  it('does not replace a damaged file with sample data', async () => {
    const store = createStore(file)
    await store.read()
    await writeFile(file, '{"components":')
    await assert.rejects(store.read(), SyntaxError)
    assert.equal(await readFile(file, 'utf8'), '{"components":')
  })

  it('closes an incident once and for all', async () => {
    const store = createStore(file)
    const { id } = await store.addIncident(input)
    const resolved = await store.updateIncident(id, { stage: 'resolved', message: 'Fixed.' })
    assert.ok(resolved.resolvedAt)
    await assert.rejects(store.updateIncident(id, { stage: 'monitoring', message: 'Again?' }), ValidationError)
  })
})

describe('write requests', () => {
  const request = (body, token) =>
    new Request('http://localhost/api/incidents', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body,
    })
  const status = async (body, token) =>
    (await handleWrite(request(body, token), (json) => createStore(file).addIncident(json))).status

  afterEach(() => delete process.env.STATUS_API_TOKEN)

  it('answers with a fitting status code', async () => {
    assert.equal(await status(JSON.stringify(input), 'secret'), 503)
    process.env.STATUS_API_TOKEN = 'secret'
    assert.equal(await status(JSON.stringify(input)), 401)
    assert.equal(await status(JSON.stringify(input), 'wrong'), 401)
    assert.equal(await status('{', 'secret'), 400)
    assert.equal(await status('null', 'secret'), 422)
    assert.equal(await status(JSON.stringify(input), 'secret'), 201)
  })
})

it('accepts nothing while no token is set', () => {
  assert.equal(isValidToken('', ''), false)
  assert.equal(isValidToken('undefined', undefined), false)
  assert.equal(isValidSession(sessionValue('undefined'), undefined), false)
  assert.equal(isValidSession(sessionValue('secret'), 'secret'), true)
  assert.equal(isValidSession('secret', 'secret'), false)
})

it('escapes text in the feed and lists the newest update first', () => {
  const feed = buildFeed(
    [
      {
        id: 'a',
        title: 'Search <b>down</b> & out',
        updates: [
          { at: '2026-01-01T10:00:00Z', stage: 'investigating', message: 'First' },
          { at: '2026-01-01T11:00:00Z', stage: 'resolved', message: 'Second' },
        ],
      },
    ],
    'https://status.example.com',
  )
  assert.ok(feed.includes('Search &lt;b&gt;down&lt;/b&gt; &amp; out'))
  assert.ok(!feed.includes('<b>'))
  assert.ok(feed.indexOf('Second') < feed.indexOf('First'))
})
