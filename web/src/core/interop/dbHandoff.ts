import type { Model2DBProject } from './project.ts'

/** Passing a project to DB2CRUD, the next tool of the chain, without a server: "Continue in DB2CRUD" leaves it
 * in DB2CRUD's sessionStorage key and opens DB2CRUD, which reads it once as if it had been opened as a file.
 * The contract is documented in docs/interoperability.md. */

export const DB_HANDOFF_FORMAT = 'db-handoff'
export const DB_HANDOFF_VERSION = 1

/** Key in sessionStorage where DB2CRUD looks for the project. */
export const DB2CRUD_INCOMING_KEY = 'db2crud.incoming'

export interface DbHandoff {
  format: typeof DB_HANDOFF_FORMAT
  version: typeof DB_HANDOFF_VERSION
  from: 'model2db'
  /** The name it would be saved with, shown by DB2CRUD as the file it came from */
  fileName: string
  project: Model2DBProject
}

export function createDbHandoff(project: Model2DBProject, fileName: string): DbHandoff {
  return { format: DB_HANDOFF_FORMAT, version: DB_HANDOFF_VERSION, from: 'model2db', fileName, project }
}

/** Leaves the project for DB2CRUD. false when the browser does not keep it (storage full or blocked): the
 * project can still be saved and opened there. */
export function sendToDb2crud(storage: Pick<Storage, 'setItem'>, handoff: DbHandoff): boolean {
  try {
    storage.setItem(DB2CRUD_INCOMING_KEY, JSON.stringify(handoff))
    return true
  } catch {
    return false
  }
}
