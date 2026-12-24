// @vitest-environment node

import { createPayloadRequest, getPayload, type Payload, type PayloadRequest } from 'payload'
import config from '@/payload.config'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const TITLE = 'Posts test: Fedora vs. Ubuntu'
const SLUG = 'posts-test-fedora-vs-ubuntu'

const content = {
  root: {
    type: 'root',
    version: 1,
    format: '' as const,
    indent: 0,
    direction: 'ltr' as const,
    children: [
      {
        type: 'paragraph',
        version: 1,
        children: [{ type: 'text', version: 1, text: 'Hello', format: 0 }],
      },
    ],
  },
}

const complete = {
  title: TITLE,
  slug: SLUG,
  excerpt: 'Short summary.',
  category: 'guide' as const,
  content,
}

let payload: Payload

const requestWith = (headers: Record<string, string>): Promise<PayloadRequest> =>
  createPayloadRequest({
    config,
    request: new Request('http://localhost:3001/api/posts', { headers }),
  })

/** What a visitor without an account gets, like apps/web does over REST. */
const findPublic = async ({ draft = false, headers = {} } = {}) => {
  const { docs } = await payload.find({
    collection: 'posts',
    where: { title: { like: 'Posts test' } },
    draft,
    overrideAccess: false,
    req: await requestWith(headers),
  })
  return docs
}

const clear = () =>
  payload.delete({ collection: 'posts', where: { title: { like: 'Posts test' } } })

describe('posts', () => {
  beforeAll(async () => {
    vi.stubEnv('PREVIEW_SECRET', 'test-secret')
    payload = await getPayload({ config })
  })

  beforeEach(async () => {
    await clear()
  })

  afterAll(async () => {
    await clear()
    vi.unstubAllEnvs()
  })

  it('saves an incomplete draft but refuses to publish it', async () => {
    const draft = await payload.create({
      collection: 'posts',
      data: { title: TITLE, _status: 'draft' },
      draft: true,
    })
    expect(draft.slug).toBe(SLUG)

    await expect(
      payload.update({ collection: 'posts', id: draft.id, data: { _status: 'published' } }),
    ).rejects.toThrow()
  })

  it('sets the publication date once', async () => {
    const post = await payload.create({
      collection: 'posts',
      data: { ...complete, _status: 'published' },
    })
    expect(post.publishedAt).toBeTruthy()

    const updated = await payload.update({
      collection: 'posts',
      id: post.id,
      data: { excerpt: 'Another summary.' },
    })
    expect(updated.publishedAt).toBe(post.publishedAt)
  })

  it('shows visitors only published posts whose date has come', async () => {
    const post = await payload.create({
      collection: 'posts',
      data: { ...complete, _status: 'draft' },
      draft: true,
    })
    expect(await findPublic()).toHaveLength(0)
    expect(await findPublic({ draft: true })).toHaveLength(0)

    const publish = (publishedAt: string) =>
      payload.update({
        collection: 'posts',
        id: post.id,
        data: { _status: 'published', publishedAt },
      })

    await publish(new Date(Date.now() + 86_400_000).toISOString())
    expect(await findPublic()).toHaveLength(0)

    await publish(new Date(Date.now() - 86_400_000).toISOString())
    expect(await findPublic()).toHaveLength(1)
  })

  it('keeps unpublished changes private', async () => {
    const post = await payload.create({
      collection: 'posts',
      data: { ...complete, _status: 'published' },
    })
    await payload.update({
      collection: 'posts',
      id: post.id,
      data: { excerpt: 'Secret change.' },
      draft: true,
    })

    expect((await findPublic())[0].excerpt).toBe('Short summary.')
    const asDraft = await findPublic({ draft: true })
    expect(asDraft.map((doc) => doc.excerpt)).not.toContain('Secret change.')
  })

  it('shows drafts to a request with the preview secret', async () => {
    await payload.create({
      collection: 'posts',
      data: { ...complete, _status: 'draft' },
      draft: true,
    })

    const preview = (secret: string) =>
      findPublic({ draft: true, headers: { 'x-preview-secret': secret } })
    expect(await preview('wrong')).toHaveLength(0)
    expect(await preview('test-secret')).toHaveLength(1)

    vi.stubEnv('PREVIEW_SECRET', '')
    expect(await preview('')).toHaveLength(0)
    vi.stubEnv('PREVIEW_SECRET', 'test-secret')
  })
})
