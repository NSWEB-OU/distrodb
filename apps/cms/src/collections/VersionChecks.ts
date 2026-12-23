import { APIError, type CollectionAfterChangeHook, type CollectionConfig } from 'payload'
import { lockRows } from '../version-check/transaction'

// Copies an accepted version onto the distro. Shares `req`, so both writes are
// one transaction.
const applyAcceptedVersion: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  if (doc.status !== 'accepted' || previousDoc?.status === 'accepted') return doc
  if (!doc.foundVersion) {
    throw new APIError('Nothing to accept: the source returned no version.', 400, null, true)
  }

  const id = typeof doc.distro === 'object' ? doc.distro.id : doc.distro
  await lockRows(req, 'distros', 'id', id)
  const distro = await req.payload.findByID({ collection: 'distros', id, depth: 0, req })
  const siteVersion = distro.latestVersion ?? ''
  if (siteVersion !== (doc.currentVersion ?? '')) {
    throw new APIError(
      `The distro was changed to "${siteVersion}" after this check. Run check:versions again before accepting.`,
      409,
      null,
      true,
    )
  }

  await req.payload.update({
    collection: 'distros',
    id,
    data: { latestVersion: doc.foundVersion, releaseDate: doc.foundReleaseDate },
    req,
  })
  return doc
}

// One row per distro with a `versionSource`, written by `check:versions`
// (src/version-check/run.ts). Kept out of `distros` so that a daily check
// doesn't bump the "last changed" date shown on the site. No `access.read`:
// Payload's default limits it to logged-in admins.
export const VersionChecks: CollectionConfig = {
  slug: 'version-checks',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'status', 'currentVersion', 'foundVersion', 'checkedAt'],
    description:
      'Differences between distro versions on the site and upstream sources. Accept one to update the distro, or reject it to hide the difference until a newer version appears.',
  },
  // Sorts by the order of the status options below, so pending rows come first.
  defaultSort: 'status',
  access: {
    create: () => false,
  },
  hooks: {
    afterChange: [applyAcceptedVersion],
  },
  fields: [
    {
      name: 'actions',
      type: 'ui',
      admin: {
        // Nothing to show in the list view.
        disableListColumn: true,
        components: {
          Field: '/components/VersionCheckActions#VersionCheckActions',
        },
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: ['pending', 'error', 'rejected', 'accepted', 'up-to-date'],
      admin: { position: 'sidebar' },
    },
    {
      name: 'checkedAt',
      type: 'date',
      required: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: { readOnly: true },
    },
    {
      name: 'distro',
      type: 'relationship',
      relationTo: 'distros',
      required: true,
      unique: true,
      admin: { readOnly: true },
    },
    {
      name: 'currentVersion',
      type: 'text',
      admin: { readOnly: true, description: 'Version on the site when the check ran.' },
    },
    {
      name: 'foundVersion',
      type: 'text',
      admin: {
        description:
          'Copied to the distro on accept. Edit before accepting to add a codename, e.g. 13.8 "Trixie".',
      },
    },
    {
      name: 'foundReleaseDate',
      type: 'text',
      admin: { description: 'ISO date string (YYYY-MM-DD). Copied to the distro on accept.' },
    },
    {
      name: 'sourceUrl',
      type: 'text',
      // Shown as a link by VersionCheckActions.
      admin: { hidden: true },
    },
    {
      name: 'error',
      type: 'text',
      admin: {
        readOnly: true,
        description: 'Why the last check failed.',
        condition: (data) => Boolean(data?.error),
      },
    },
  ],
}
