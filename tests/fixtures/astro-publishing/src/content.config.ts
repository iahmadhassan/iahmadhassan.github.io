import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

import { createContentId } from '../../../../src/lib/content/ids';
import { workSchema } from '../../../../src/lib/content/schemas';

const expectedId = 'synthetic-publishing-proof';

const work = defineCollection({
  loader: glob({
    base: './src/content/work',
    pattern: '*/index.mdx',
    generateId: ({ entry }) => {
      const id = createContentId(entry);

      if (id !== expectedId) {
        throw new Error(
          `Expected Astro to generate publishing fixture ID "${expectedId}" from "${entry}", received "${id}".`,
        );
      }

      return id;
    },
  }),
  schema: workSchema,
});

export const collections = { work };
