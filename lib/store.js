import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { addUpdate, createIncident, NotFoundError } from './incidents.js'
import { createSampleData } from './sample-data.js'

/**
 * Keeps everything in one JSON file. That is enough for a page that is read often
 * and changed rarely, as long as a single server writes to it.
 */
export function createStore(file) {
  let queue = Promise.resolve()

  async function write(data) {
    await mkdir(path.dirname(file), { recursive: true })
    // Renaming is atomic, so a crash while writing cannot leave a half-written file behind.
    const temporary = `${file}.${process.pid}.tmp`
    await writeFile(temporary, JSON.stringify(data, null, 2))
    await rename(temporary, file)
  }

  async function load() {
    try {
      return JSON.parse(await readFile(file, 'utf8'))
    } catch (error) {
      if (error.code !== 'ENOENT') throw error
      const data = createSampleData()
      await write(data)
      return data
    }
  }

  /** Runs one task at a time, so two changes made together cannot overwrite each other. */
  function enqueue(task) {
    const result = queue.then(task)
    queue = result.catch(() => {})
    return result
  }

  return {
    read: () => enqueue(load),

    addIncident: (input) =>
      enqueue(async () => {
        const data = await load()
        const incident = createIncident(input, data.components)
        await write({ ...data, incidents: [incident, ...data.incidents] })
        return incident
      }),

    updateIncident: (id, input) =>
      enqueue(async () => {
        const data = await load()
        const incident = data.incidents.find((candidate) => candidate.id === id)
        if (!incident) throw new NotFoundError(`There is no incident ${id}.`)
        const updated = addUpdate(incident, input)
        await write({
          ...data,
          incidents: data.incidents.map((candidate) => (candidate.id === id ? updated : candidate)),
        })
        return updated
      }),
  }
}

// Pages and API routes are bundled separately. Sharing the store through globalThis gives them one queue.
export const store = (globalThis.statusStore ??= createStore(
  process.env.STATUS_DATA_FILE || path.join(process.cwd(), 'data', 'status.json'),
))
