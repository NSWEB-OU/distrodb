/**
 * Compares distro versions with their configured sources and queues
 * differences for review in the `version-checks` collection. Safe to re-run;
 * meant to be scheduled daily (see PROJECT_CONTEXT.md Version Checks).
 *
 * Usage: pnpm --filter @distrodb/cms check:versions
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '@payload-config'
import { runVersionChecks } from '../version-check/run'

const checkVersions = async () => {
  const payload = await getPayload({ config })
  const summary = await runVersionChecks(payload)

  const total = Object.values(summary).reduce((sum, count) => sum + count, 0)
  payload.logger.info(
    `Version check complete: ${total} checked, ${summary.pending} pending, ` +
      `${summary.rejected} rejected, ${summary['up-to-date']} up to date, ${summary.error} failed.`,
  )
  // Fail the scheduled run only when nothing could be checked at all.
  process.exit(total > 0 && summary.error === total ? 1 : 0)
}

checkVersions().catch((error) => {
  console.error(error)
  process.exit(1)
})
