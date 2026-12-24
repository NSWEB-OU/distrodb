import {
  BlockquoteFeature,
  BlocksFeature,
  BoldFeature,
  ChecklistFeature,
  CodeBlock,
  EXPERIMENTAL_TableFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineCodeFeature,
  InlineToolbarFeature,
  ItalicFeature,
  lexicalEditor,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  StrikethroughFeature,
  UnderlineFeature,
  UnorderedListFeature,
  UploadFeature,
} from '@payloadcms/richtext-lexical'
import type { Block } from 'payload'

const Callout: Block = {
  slug: 'callout',
  fields: [
    {
      name: 'style',
      type: 'select',
      required: true,
      defaultValue: 'note',
      options: ['note', 'tip', 'warning'],
    },
    {
      name: 'text',
      type: 'textarea',
      required: true,
    },
  ],
}

const DistroList: Block = {
  slug: 'distroList',
  labels: { singular: 'Distro list', plural: 'Distro lists' },
  fields: [
    {
      name: 'distros',
      type: 'relationship',
      relationTo: 'distros',
      hasMany: true,
      required: true,
      admin: {
        description: 'Shown as the catalog table, with links to the distro pages.',
      },
    },
  ],
}

// Only features that apps/web/components/rich-text.tsx can render. Add a node
// type there (and to RichTextNode in @distrodb/types) before enabling one here.
export const postEditor = lexicalEditor({
  features: [
    FixedToolbarFeature(),
    InlineToolbarFeature(),
    ParagraphFeature(),
    // The post's title is the h1.
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
    BoldFeature(),
    ItalicFeature(),
    UnderlineFeature(),
    StrikethroughFeature(),
    InlineCodeFeature(),
    UnorderedListFeature(),
    OrderedListFeature(),
    ChecklistFeature(),
    BlockquoteFeature(),
    HorizontalRuleFeature(),
    LinkFeature({ enabledCollections: ['posts', 'distros'] }),
    UploadFeature({
      enabledCollections: ['media'],
      collections: {
        media: { fields: [{ name: 'caption', type: 'text' }] },
      },
    }),
    EXPERIMENTAL_TableFeature(),
    BlocksFeature({
      blocks: [
        CodeBlock({
          defaultLanguage: 'shell',
          languages: {
            shell: 'Shell',
            plaintext: 'Plain text',
            ini: 'INI / TOML',
            yaml: 'YAML',
            json: 'JSON',
            python: 'Python',
            c: 'C',
            nix: 'Nix',
          },
        }),
        Callout,
        DistroList,
      ],
    }),
  ],
})
