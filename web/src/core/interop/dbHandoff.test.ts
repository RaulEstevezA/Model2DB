import { describe, expect, it } from 'vitest'
import { createDbHandoff, DB2CRUD_INCOMING_KEY, sendToDb2crud } from './dbHandoff.ts'
import { createProject } from './project.ts'

const project = createProject(
  { format: null, text: 'class A { id: number }' },
  { relational: null, document: null, keyvalue: null, widecolumn: null },
  { output: 'postgresql' } as never,
  new Date('2026-12-02T00:00:00Z'),
)

describe('db-handoff', () => {
  it('carries the whole project, its name and who sent it', () => {
    expect(createDbHandoff(project, 'shop.model2db.json')).toEqual({
      format: 'db-handoff',
      version: 1,
      from: 'model2db',
      fileName: 'shop.model2db.json',
      project,
    })
  })

  it('is left under the key DB2CRUD reads', () => {
    const items = new Map<string, string>()
    expect(sendToDb2crud({ setItem: (key, value) => void items.set(key, value) }, createDbHandoff(project, 'a.model2db.json'))).toBe(true)
    expect(JSON.parse(items.get(DB2CRUD_INCOMING_KEY) ?? '')).toMatchObject({
      format: 'db-handoff',
      project: { format: 'model2db-project' },
    })
  })

  it('says so when the browser does not keep it', () => {
    const full = {
      setItem: () => {
        throw new DOMException('full', 'QuotaExceededError')
      },
    }
    expect(sendToDb2crud(full, createDbHandoff(project, 'a.model2db.json'))).toBe(false)
  })
})
