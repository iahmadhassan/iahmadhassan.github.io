import { describe, expect, it } from 'vitest';

import {
  calendarDateSchema,
  commonMetadataSchema,
  publicationTimestampSchema,
  researchSchema,
  workSchema,
  writingSchema,
} from '../../src/lib/content/schemas';
import { remoteImageSchema } from '../../src/lib/media';

const validCommon = {
  title: 'Synthetic entry',
  description: 'A synthetic description used only for schema validation.',
  publishedAt: '2026-08-05T09:00:00+05:00',
  draft: false,
  tags: ['content-platform'],
};

const validWork = {
  ...validCommon,
  status: 'completed' as const,
  role: 'Lead engineer',
  startedOn: '2026-01-01',
  completedOn: '2026-08-05',
  technologies: ['Astro', 'TypeScript'],
};

const validResearch = {
  ...validCommon,
  status: 'active' as const,
  researchQuestion: 'How can synthetic research metadata remain precise?',
  startedOn: '2026-01-01',
};

const validHeroImage = {
  src: 'https://example.com/editorial-image.jpg',
  alt: 'A descriptive editorial image',
  width: 1600,
  height: 1000,
};

describe('remote image schema', () => {
  it('accepts HTTP and HTTPS URLs and trims authored text', () => {
    expect(
      remoteImageSchema.parse({
        ...validHeroImage,
        src: '  https://example.com/editorial-image.jpg  ',
        alt: '  A descriptive editorial image  ',
      }),
    ).toEqual(validHeroImage);
    expect(
      remoteImageSchema.safeParse({ ...validHeroImage, src: 'http://example.com/image.jpg' })
        .success,
    ).toBe(true);
  });

  it.each([
    ['alt', undefined],
    ['width', undefined],
    ['height', undefined],
  ])('rejects a missing %s', (field, value) => {
    expect(remoteImageSchema.safeParse({ ...validHeroImage, [field]: value }).success).toBe(false);
  });

  it.each(['', '   ', 'ab', 'line one\nline two', 'a'.repeat(301)])(
    'rejects invalid alt text %j',
    (alt) => {
      expect(remoteImageSchema.safeParse({ ...validHeroImage, alt }).success).toBe(false);
    },
  );

  it.each([
    ['width', 0],
    ['height', 0],
    ['width', -1],
    ['height', -1],
    ['width', 1.5],
    ['height', 1.5],
  ])('rejects invalid %s value %s', (field, value) => {
    expect(remoteImageSchema.safeParse({ ...validHeroImage, [field]: value }).success).toBe(false);
  });

  it('accepts root-relative image URLs', () => {
    expect(remoteImageSchema.safeParse({ ...validHeroImage, src: '/image.jpg' }).success).toBe(
      true,
    );
  });

  it.each([
    'not a URL',
    'ftp://example.com/image.jpg',
    'mailto:editor@example.com',
    'javascript:alert(1)',
  ])('rejects the unsupported image URL %s', (src) => {
    expect(remoteImageSchema.safeParse({ ...validHeroImage, src }).success).toBe(false);
  });

  it('rejects an image URL longer than 2,048 characters', () => {
    const prefix = 'https://example.com/';
    const oversizedUrl = `${prefix}${'a'.repeat(2049 - prefix.length)}`;

    expect(oversizedUrl).toHaveLength(2049);
    expect(remoteImageSchema.safeParse({ ...validHeroImage, src: oversizedUrl }).success).toBe(
      false,
    );
  });
});

describe('publication timestamp schema', () => {
  it.each(['2026-08-05T09:00:00+05:00', '2026-08-05T04:00:00Z', '2026-08-05T09:00:00.250+05:00'])(
    'accepts the offset-bearing instant %s',
    (value) => {
      const parsed = publicationTimestampSchema.parse(value);
      expect(parsed).toBeInstanceOf(Date);
      expect(Number.isFinite(parsed.getTime())).toBe(true);
    },
  );

  it.each([
    '2026-08-05',
    '2026-08-05T09:00:00',
    '2026-08-05T09:00+05:00',
    '2026-08-05T09:00:00+0500',
    '2026-08-05T09:00:00+05:99',
    '2026-08-05t09:00:00z',
    '2026-02-30T09:00:00+05:00',
    '2026-08-05T25:00:00+05:00',
    '2026-08-05T09:00:00+25:00',
  ])('rejects the invalid instant %s', (value) => {
    expect(publicationTimestampSchema.safeParse(value).success).toBe(false);
  });

  it('rejects non-string input instead of coercing it', () => {
    expect(publicationTimestampSchema.safeParse(new Date()).success).toBe(false);
  });
});

describe('calendar date schema', () => {
  it.each(['2024-02-29', '2026-08-05', '2000-02-29'])(
    'accepts and preserves the valid calendar date %s',
    (value) => {
      expect(calendarDateSchema.parse(value)).toBe(value);
    },
  );

  it.each([
    '2023-02-29',
    '1900-02-29',
    '2100-02-29',
    '2026-02-30',
    '2026-8-05',
    '2026-08-05T00:00:00Z',
  ])('rejects the invalid calendar date %s', (value) => {
    expect(calendarDateSchema.safeParse(value).success).toBe(false);
  });

  it('rejects Date input and preserves valid values as strings', () => {
    expect(calendarDateSchema.safeParse(new Date()).success).toBe(false);
    expect(typeof calendarDateSchema.parse('2026-08-05')).toBe('string');
  });
});

describe('common metadata schema', () => {
  it('trims supported text and applies array defaults', () => {
    const parsed = commonMetadataSchema.parse({
      title: '  Synthetic entry  ',
      description: '  A synthetic description used only for schema validation.  ',
      publishedAt: '2026-08-05T04:00:00Z',
    });

    expect(parsed.title).toBe('Synthetic entry');
    expect(parsed.description).toBe('A synthetic description used only for schema validation.');
    expect(parsed.tags).toEqual([]);
    expect(parsed.draft).toBe(false);
  });

  it.each([
    ['title', 'aa'],
    ['title', 'a'.repeat(121)],
    ['title', 'Valid title\ncontinued'],
    ['description', 'a'.repeat(19)],
    ['description', 'a'.repeat(281)],
    ['description', 'A description with <markup> is invalid.'],
    ['description', 'A valid length description\ncontinued'],
  ])('rejects an invalid %s value', (field, value) => {
    expect(commonMetadataSchema.safeParse({ ...validCommon, [field]: value }).success).toBe(false);
  });

  it('accepts exact title and description boundaries', () => {
    expect(
      commonMetadataSchema.safeParse({ ...validCommon, title: 'abc', description: 'a'.repeat(20) })
        .success,
    ).toBe(true);
    expect(
      commonMetadataSchema.safeParse({
        ...validCommon,
        title: 'a'.repeat(120),
        description: 'a'.repeat(280),
      }).success,
    ).toBe(true);
  });

  it('accepts an unscheduled draft', () => {
    expect(
      commonMetadataSchema.safeParse({
        title: validCommon.title,
        description: validCommon.description,
        draft: true,
      }).success,
    ).toBe(true);
  });

  it('requires publishedAt for a non-draft', () => {
    const result = commonMetadataSchema.safeParse({
      title: validCommon.title,
      description: validCommon.description,
      draft: false,
    });

    expect(result.success).toBe(false);
    if (result.success) return;

    expect(result.error.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ['publishedAt'],
          message: 'publishedAt is required when draft is false.',
        }),
      ]),
    );
  });

  it('requires updatedAt to have a non-later publishedAt', () => {
    const missingPublishedAt = commonMetadataSchema.safeParse({
      title: validCommon.title,
      description: validCommon.description,
      draft: true,
      updatedAt: '2026-08-05T04:00:00Z',
    });
    const beforePublishedAt = commonMetadataSchema.safeParse({
      ...validCommon,
      updatedAt: '2026-08-05T03:59:59Z',
    });

    expect(missingPublishedAt.success).toBe(false);
    if (!missingPublishedAt.success) {
      expect(missingPublishedAt.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ['updatedAt'],
            message: 'updatedAt requires publishedAt.',
          }),
        ]),
      );
    }

    expect(beforePublishedAt.success).toBe(false);
    if (!beforePublishedAt.success) {
      expect(beforePublishedAt.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ['updatedAt'],
            message: 'updatedAt must not precede publishedAt.',
          }),
        ]),
      );
    }
  });

  it('enforces tag count, length, syntax, casing, and uniqueness', () => {
    expect(commonMetadataSchema.safeParse({ ...validCommon, tags: [] }).success).toBe(true);
    expect(
      commonMetadataSchema.safeParse({
        ...validCommon,
        tags: Array.from({ length: 8 }, (_, index) => `tag-${index}`),
      }).success,
    ).toBe(true);

    for (const tags of [
      Array.from({ length: 9 }, (_, index) => `tag-${index}`),
      ['a'],
      ['a'.repeat(33)],
      ['Uppercase'],
      ['two_words'],
      ['duplicate', 'duplicate'],
    ]) {
      expect(commonMetadataSchema.safeParse({ ...validCommon, tags }).success).toBe(false);
    }
  });

  it.each(['featured', 'slug'])('rejects the removed or forbidden field %s', (field) => {
    expect(commonMetadataSchema.safeParse({ ...validCommon, [field]: 'forbidden' }).success).toBe(
      false,
    );
  });

  it('rejects an arbitrary unknown frontmatter field', () => {
    expect(
      commonMetadataSchema.safeParse({ ...validCommon, unexpectedField: 'forbidden' }).success,
    ).toBe(false);
  });
});

describe('work schema', () => {
  it('accepts the approved Work metadata and preserves technology display case', () => {
    const parsed = workSchema.parse({ ...validWork, role: '  Lead engineer  ' });
    expect(parsed.role).toBe('Lead engineer');
    expect(parsed.technologies).toEqual(['Astro', 'TypeScript']);
  });

  it.each(['completed', 'maintained'])('requires completedOn for %s Work', (status) => {
    const result = workSchema.safeParse({ ...validWork, status, completedOn: undefined });

    expect(result.success).toBe(false);
    if (result.success) return;

    expect(result.error.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ['completedOn'],
          message: `completedOn is required when Work status is ${status}.`,
        }),
      ]),
    );
  });

  it.each(['active', 'paused', 'archived'])('allows %s Work without completedOn', (status) => {
    expect(workSchema.safeParse({ ...validWork, status, completedOn: undefined }).success).toBe(
      true,
    );
  });

  it('rejects completedOn before startedOn', () => {
    expect(
      workSchema.safeParse({ ...validWork, startedOn: '2026-08-05', completedOn: '2026-08-04' })
        .success,
    ).toBe(false);
  });

  it('enforces role boundaries', () => {
    expect(workSchema.safeParse({ ...validWork, role: 'a' }).success).toBe(false);
    expect(workSchema.safeParse({ ...validWork, role: 'ab' }).success).toBe(true);
    expect(workSchema.safeParse({ ...validWork, role: 'a'.repeat(80) }).success).toBe(true);
    expect(workSchema.safeParse({ ...validWork, role: 'a'.repeat(81) }).success).toBe(false);
  });

  it('enforces technology count, length, trimming, and case-insensitive uniqueness', () => {
    expect(workSchema.safeParse({ ...validWork, technologies: [] }).success).toBe(true);
    expect(
      workSchema.safeParse({
        ...validWork,
        technologies: Array.from({ length: 12 }, (_, index) => `Tool ${index}`),
      }).success,
    ).toBe(true);
    expect(
      workSchema.safeParse({
        ...validWork,
        technologies: Array.from({ length: 13 }, (_, index) => `Tool ${index}`),
      }).success,
    ).toBe(false);

    expect(workSchema.parse({ ...validWork, technologies: ['  Astro  '] }).technologies).toEqual([
      'Astro',
    ]);
    expect(workSchema.parse({ ...validWork, technologies: ['Go'] }).technologies).toEqual(['Go']);
    expect(workSchema.safeParse({ ...validWork, technologies: ['Astro', ' astro '] }).success).toBe(
      false,
    );
    expect(workSchema.safeParse({ ...validWork, technologies: ['Astro', 'ASTRO'] }).success).toBe(
      false,
    );
    expect(workSchema.safeParse({ ...validWork, technologies: ['a'] }).success).toBe(false);
    expect(workSchema.safeParse({ ...validWork, technologies: ['a'.repeat(40)] }).success).toBe(
      true,
    );
    expect(workSchema.safeParse({ ...validWork, technologies: ['a'.repeat(41)] }).success).toBe(
      false,
    );
  });

  it.each(['planned', 'repositoryUrl', 'demoUrl', 'paperUrl'])(
    'rejects the unsupported Work value or field %s',
    (value) => {
      const input =
        value === 'planned'
          ? { ...validWork, status: value }
          : { ...validWork, [value]: 'https://example.com' };
      expect(workSchema.safeParse(input).success).toBe(false);
    },
  );
});

describe('writing schema', () => {
  it('accepts Writing with no heroImage', () => {
    expect(writingSchema.safeParse(validCommon).success).toBe(true);
  });

  it('accepts and returns a valid Writing heroImage', () => {
    const parsed = writingSchema.parse({ ...validCommon, heroImage: validHeroImage });

    expect(parsed.heroImage).toEqual(validHeroImage);
  });

  it.each(['https://example.com/article', 'http://example.com/article'])(
    'accepts the absolute canonical URL %s',
    (canonicalUrl) => {
      expect(writingSchema.safeParse({ ...validCommon, canonicalUrl }).success).toBe(true);
    },
  );

  it.each([
    '/article',
    '//example.com/article',
    'ftp://example.com/article',
    'mailto:test@example.com',
    'javascript:alert(1)',
  ])('rejects the canonical URL %s', (canonicalUrl) => {
    expect(writingSchema.safeParse({ ...validCommon, canonicalUrl }).success).toBe(false);
  });

  it('enforces the 2,048-character URL maximum exactly', () => {
    const prefix = 'https://example.com/';
    const maximumUrl = `${prefix}${'a'.repeat(2048 - prefix.length)}`;
    const oversizedUrl = `${maximumUrl}a`;

    expect(maximumUrl).toHaveLength(2048);
    expect(oversizedUrl).toHaveLength(2049);
    expect(writingSchema.safeParse({ ...validCommon, canonicalUrl: maximumUrl }).success).toBe(
      true,
    );
    expect(writingSchema.safeParse({ ...validCommon, canonicalUrl: oversizedUrl }).success).toBe(
      false,
    );
  });
});

describe('research schema', () => {
  it('accepts active research with the approved minimal fields', () => {
    expect(researchSchema.safeParse(validResearch).success).toBe(true);
  });

  it.each(['completed', 'preprint', 'published'])(
    'requires completedOn for %s research',
    (status) => {
      expect(researchSchema.safeParse({ ...validResearch, status }).success).toBe(false);
    },
  );

  it('requires paperUrl only for published research', () => {
    const missingPaperUrl = researchSchema.safeParse({
      ...validResearch,
      status: 'published',
      completedOn: '2026-08-05',
    });

    expect(missingPaperUrl.success).toBe(false);
    if (!missingPaperUrl.success) {
      expect(missingPaperUrl.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ['paperUrl'],
            message: 'paperUrl is required when Research status is published.',
          }),
        ]),
      );
    }

    expect(
      researchSchema.safeParse({
        ...validResearch,
        status: 'published',
        completedOn: '2026-08-05',
        paperUrl: 'https://example.com/paper',
      }).success,
    ).toBe(true);
    expect(
      researchSchema.safeParse({
        ...validResearch,
        status: 'preprint',
        completedOn: '2026-08-05',
      }).success,
    ).toBe(true);
  });

  it('enforces researchQuestion boundaries and chronology order', () => {
    expect(
      researchSchema.safeParse({ ...validResearch, researchQuestion: 'a'.repeat(9) }).success,
    ).toBe(false);
    expect(
      researchSchema.safeParse({ ...validResearch, researchQuestion: 'a'.repeat(10) }).success,
    ).toBe(true);
    expect(
      researchSchema.safeParse({ ...validResearch, researchQuestion: 'a'.repeat(280) }).success,
    ).toBe(true);
    expect(
      researchSchema.safeParse({ ...validResearch, researchQuestion: 'a'.repeat(281) }).success,
    ).toBe(false);
    expect(
      researchSchema.safeParse({
        ...validResearch,
        completedOn: '2025-12-31',
      }).success,
    ).toBe(false);
  });

  it.each(['venue', 'codeUrl', 'doi', 'authors', 'dataset'])(
    'rejects the deferred Research field %s',
    (field) => {
      expect(researchSchema.safeParse({ ...validResearch, [field]: 'deferred' }).success).toBe(
        false,
      );
    },
  );
});

describe('Writing-only media boundary', () => {
  it('rejects heroImage on Work', () => {
    expect(workSchema.safeParse({ ...validWork, heroImage: validHeroImage }).success).toBe(false);
  });

  it('rejects heroImage on Research', () => {
    expect(researchSchema.safeParse({ ...validResearch, heroImage: validHeroImage }).success).toBe(
      false,
    );
  });
});
