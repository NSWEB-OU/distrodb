import {
  slugField,
  type Access,
  type CollectionBeforeChangeHook,
  type CollectionConfig,
  type Where,
} from 'payload'
import { postEditor } from '../editor/post-editor'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

// Visitors get published posts whose date has come, so a future date schedules
// a post. apps/web sends PREVIEW_SECRET to read drafts for the Preview button.
const canRead: Access = ({ req }) => {
  if (req.user) return true

  const secret = process.env.PREVIEW_SECRET
  if (secret && req.headers.get('x-preview-secret') === secret) return true

  const isPublic: Where = {
    and: [
      { _status: { equals: 'published' } },
      { publishedAt: { less_than_equal: new Date().toISOString() } },
    ],
  }
  return isPublic
}

const setPublishedAt: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  if (data._status === 'published' && !(data.publishedAt ?? originalDoc?.publishedAt)) {
    data.publishedAt = new Date().toISOString()
  }
  return data
}

// Opened by the editor's browser, so it needs the public address: WEB_URL may
// be internal to the Docker network.
const previewUrl = (doc: Record<string, unknown>): string | null => {
  const webUrl = process.env.WEB_PUBLIC_URL || process.env.WEB_URL
  const secret = process.env.PREVIEW_SECRET
  if (!webUrl || !secret || typeof doc.slug !== 'string' || !doc.slug) return null
  return `${webUrl}/api/preview?${new URLSearchParams({ secret, slug: doc.slug })}`
}

// Blog posts. Mirrors PostDetail in @distrodb/types, which apps/web/lib/blog.ts
// builds from the REST API.
export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', '_status', 'publishedAt'],
    description:
      'Blog posts. Changes are saved as a draft while you type and appear on the site after "Publish changes".',
    preview: previewUrl,
  },
  defaultSort: '-publishedAt',
  // For links between posts: without it they would carry the whole article.
  defaultPopulate: { slug: true, title: true },
  access: {
    read: canRead,
  },
  versions: {
    maxPerDoc: 25,
    drafts: {
      autosave: { interval: 2000 },
    },
  },
  hooks: {
    beforeChange: [setPublishedAt],
    afterChange: [revalidateAfterChange('posts')],
    afterDelete: [revalidateAfterDelete('posts')],
  },
  fields: [
    slugField(),
    {
      name: 'publishedAt',
      type: 'date',
      index: true,
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        description:
          'Set on publishing if empty. A published post with a future date appears on the site within an hour after that date.',
      },
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      defaultValue: 'guide',
      options: ['guide', 'comparison', 'review', 'news'],
      admin: { position: 'sidebar' },
    },
    {
      name: 'author',
      type: 'text',
      admin: {
        position: 'sidebar',
        description: 'Name shown on the post. Empty: DistroDB.',
      },
    },
    {
      name: 'relatedDistros',
      type: 'relationship',
      relationTo: 'distros',
      hasMany: true,
      admin: {
        position: 'sidebar',
        description: 'Listed under the post. Their pages link back to it.',
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
            },
            {
              name: 'excerpt',
              type: 'textarea',
              required: true,
              maxLength: 300,
              admin: {
                description:
                  'One or two sentences for the blog page, the RSS feed and, unless set in SEO, search results.',
              },
            },
            {
              name: 'cover',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { mimeType: { contains: 'image' } },
              admin: {
                description:
                  'Also the preview image in social networks. Best at 1200x630 or larger.',
              },
            },
            {
              name: 'content',
              type: 'richText',
              required: true,
              editor: postEditor,
            },
          ],
        },
        {
          name: 'seo',
          label: 'SEO',
          fields: [
            {
              name: 'title',
              type: 'text',
              admin: {
                description:
                  'Title in search results, up to about 60 characters. Empty: the post title.',
              },
            },
            {
              name: 'description',
              type: 'textarea',
              admin: {
                description:
                  'Description in search results, up to about 160 characters. Empty: the excerpt.',
              },
            },
            {
              name: 'noindex',
              type: 'checkbox',
              defaultValue: false,
              label: 'Hide from search engines',
            },
          ],
        },
      ],
    },
  ],
}
