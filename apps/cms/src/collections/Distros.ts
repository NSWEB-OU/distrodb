import type { CollectionBeforeDeleteHook, CollectionConfig } from 'payload'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

// version-checks.distro is required, so its row has to go before the distro does.
const deleteVersionCheck: CollectionBeforeDeleteHook = async ({ id, req }) => {
  await req.payload.delete({
    collection: 'version-checks',
    where: { distro: { equals: id } },
    req,
  })
}

// Mirrors the DistroDetail shape in @distrodb/types. Logo/screenshots are
// Payload uploads (media collection, S3-backed) - see PROJECT_CONTEXT.md
// Asset Structure. apps/web resolves these relations to plain URL strings.
export const Distros: CollectionConfig = {
  slug: 'distros',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'verified', 'difficulty', 'releaseModel'],
  },
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [revalidateAfterChange('distros')],
    beforeDelete: [deleteVersionCheck],
    afterDelete: [revalidateAfterDelete('distros')],
  },
  fields: [
    {
      name: 'verified',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Check this once an admin has manually gone through this entry and confirmed the information is accurate. Unchecked entries show a "Needs moderation" badge on the site. Toggling this (or editing any other field) updates the "last changed" date shown in the verified badge tooltip.',
      },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'text',
      required: true,
    },
    {
      name: 'longDescription',
      type: 'textarea',
      required: true,
    },
    {
      name: 'img',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Logo/cover image for the distro.',
      },
    },
    {
      name: 'imgFit',
      type: 'select',
      options: ['cover', 'contain'],
      defaultValue: 'cover',
    },
    {
      name: 'screenshots',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      admin: {
        description: 'Screenshots shown in the distro gallery.',
      },
    },
    {
      name: 'tags',
      type: 'text',
      hasMany: true,
    },
    {
      name: 'base',
      type: 'text',
    },
    {
      name: 'desktopEnvironments',
      type: 'text',
      hasMany: true,
    },
    {
      name: 'packageManager',
      type: 'text',
    },
    {
      name: 'initSystem',
      type: 'text',
    },
    {
      name: 'architecture',
      type: 'text',
      hasMany: true,
    },
    {
      name: 'releaseModel',
      type: 'select',
      required: true,
      options: ['rolling', 'fixed', 'semi-rolling'],
    },
    {
      name: 'latestVersion',
      type: 'text',
    },
    {
      name: 'releaseDate',
      type: 'text',
      admin: {
        description: 'ISO date string (YYYY-MM-DD). Omit for rolling releases with no fixed date.',
      },
    },
    {
      name: 'versionSource',
      type: 'group',
      // Internal: keep it out of the public API response.
      access: {
        read: ({ req }) => Boolean(req.user),
      },
      admin: {
        description:
          'Where the daily version check looks up the latest version. Leave the provider empty to maintain the version by hand.',
      },
      fields: [
        {
          name: 'provider',
          type: 'select',
          options: [
            { label: 'endoflife.date', value: 'endoflife' },
            { label: 'archlinux.org', value: 'archlinux' },
            { label: 'cachyos.org', value: 'cachyos' },
            { label: 'GitHub Releases', value: 'github' },
          ],
        },
        {
          name: 'product',
          type: 'text',
          admin: {
            description:
              'endoflife.date: product slug from the URL, e.g. linuxmint. GitHub: owner/repo, e.g. siderolabs/talos.',
            condition: (_data, siblingData) =>
              siblingData?.provider === 'endoflife' || siblingData?.provider === 'github',
          },
        },
        {
          name: 'track',
          type: 'select',
          defaultValue: 'latest',
          options: ['latest', 'lts'],
          admin: {
            description: 'Follow the newest release or only LTS releases.',
            condition: (_data, siblingData) => siblingData?.provider === 'endoflife',
          },
        },
        {
          name: 'pattern',
          type: 'text',
          admin: {
            description:
              'Optional regex for the release title, first group is the version. Leave empty to use the number in the tag.',
            condition: (_data, siblingData) => siblingData?.provider === 'github',
          },
        },
      ],
    },
    {
      name: 'website',
      type: 'text',
      required: true,
    },
    {
      name: 'docs',
      type: 'text',
    },
    {
      name: 'download',
      type: 'text',
      required: true,
    },
    {
      name: 'distroSea',
      type: 'text',
      admin: {
        description: 'DistroSea slug (https://distrosea.com/select/<slug>/). Omit if unsupported.',
      },
    },
    {
      name: 'highlights',
      type: 'text',
      hasMany: true,
    },
    {
      name: 'difficulty',
      type: 'select',
      required: true,
      options: ['beginner', 'intermediate', 'advanced'],
    },
  ],
}
