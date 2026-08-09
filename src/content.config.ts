import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

import { createContentId } from './lib/content/ids';
import { researchSchema, workSchema, writingSchema } from './lib/content/schemas';

// Empty collection roots are intentional during Phase 2. Astro currently reports a
// no-match warning until the first real entry is approved and added.
const work = defineCollection({
  loader: glob({
    base: './src/content/work',
    pattern: '*/index.mdx',
    generateId: ({ entry }) => createContentId(entry),
  }),
  schema: workSchema,
});

const writing = defineCollection({
  loader: glob({
    base: './src/content/writing',
    pattern: '*/index.mdx',
    generateId: ({ entry }) => createContentId(entry),
  }),
  schema: writingSchema,
});

const research = defineCollection({
  loader: glob({
    base: './src/content/research',
    pattern: '*/index.mdx',
    generateId: ({ entry }) => createContentId(entry),
  }),
  schema: researchSchema,
});

export const collections = { work, writing, research };
