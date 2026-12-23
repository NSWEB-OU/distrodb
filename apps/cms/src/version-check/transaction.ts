import { sql, type MigrateUpArgs } from '@payloadcms/db-postgres'
import {
  commitTransaction,
  createLocalReq,
  initTransaction,
  killTransaction,
  type Payload,
  type PayloadRequest,
} from 'payload'

/** Runs `work` in one database transaction; pass its `req` to every Payload call inside. */
export async function inTransaction<T>(
  payload: Payload,
  work: (req: PayloadRequest) => Promise<T>,
): Promise<T> {
  const req = await createLocalReq({}, payload)
  await initTransaction(req)
  try {
    const result = await work(req)
    await commitTransaction(req)
    return result
  } catch (error) {
    await killTransaction(req)
    throw error
  }
}

async function getSession(req: PayloadRequest): Promise<MigrateUpArgs['db']> {
  const transactionID = await req.transactionID
  const session = transactionID ? req.payload.db.sessions?.[transactionID] : undefined
  if (!session) throw new Error('Locks must be taken inside a transaction')
  // Payload types the session as unknown; it is the same handle migrations get.
  return session.db as MigrateUpArgs['db']
}

/**
 * Locks matching rows until the transaction of `req` ends. Payload reads a
 * document and then updates it by id, so without a lock a concurrent change
 * between the two would be overwritten.
 */
export async function lockRows(
  req: PayloadRequest,
  table: 'distros' | 'version_checks',
  column: 'id' | 'distro_id',
  value: number,
): Promise<void> {
  const db = await getSession(req)
  await db.execute(
    sql`SELECT 1 FROM ${sql.identifier(table)} WHERE ${sql.identifier(column)} = ${value} FOR UPDATE`,
  )
}

/**
 * Makes overlapping `check:versions` runs take turns on a distro until the
 * transaction of `req` ends. A row lock can't do that for a first check, which
 * has no row yet: both runs would insert one and the second would fail.
 */
export async function lockCheckRun(req: PayloadRequest, distroId: number): Promise<void> {
  const db = await getSession(req)
  await db.execute(sql`SELECT pg_advisory_xact_lock(hashtext('version_checks'), ${distroId})`)
}
