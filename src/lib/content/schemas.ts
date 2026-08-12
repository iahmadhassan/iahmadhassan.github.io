import { z } from 'astro/zod';

import { remoteImageSchema } from '../media';

const SINGLE_LINE_PATTERN = /^[^\r\n]*$/;
const TAG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CALENDAR_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const OFFSET_TIMESTAMP_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

const titleSchema = z
  .string()
  .trim()
  .min(3, 'Title must contain at least 3 characters.')
  .max(120, 'Title must contain at most 120 characters.')
  .regex(SINGLE_LINE_PATTERN, 'Title must be a single line.');

const descriptionSchema = z
  .string()
  .trim()
  .min(20, 'Description must contain at least 20 characters.')
  .max(280, 'Description must contain at most 280 characters.')
  .regex(SINGLE_LINE_PATTERN, 'Description must be a single line.')
  .refine((value) => !value.includes('<') && !value.includes('>'), {
    message: 'Description must not contain angle brackets.',
  });

const tagSchema = z
  .string()
  .min(2, 'Tags must contain at least 2 characters.')
  .max(32, 'Tags must contain at most 32 characters.')
  .regex(TAG_PATTERN, 'Tags must use lowercase kebab-case.');

const tagsSchema = z
  .array(tagSchema)
  .max(8, 'An entry may contain at most 8 tags.')
  .superRefine((tags, context) => {
    if (new Set(tags).size !== tags.length) {
      context.addIssue({
        code: 'custom',
        message: 'Tags must be unique.',
      });
    }
  })
  .default([]);

const roleSchema = z
  .string()
  .trim()
  .min(2, 'Role must contain at least 2 characters.')
  .max(80, 'Role must contain at most 80 characters.')
  .regex(SINGLE_LINE_PATTERN, 'Role must be a single line.');

const technologySchema = z
  .string()
  .trim()
  .min(2, 'Technologies must contain at least 2 characters.')
  .max(40, 'Technologies must contain at most 40 characters.');

const technologiesSchema = z
  .array(technologySchema)
  .max(12, 'A work entry may contain at most 12 technologies.')
  .superRefine((technologies, context) => {
    const caseInsensitiveValues = technologies.map((technology) => technology.toLowerCase());

    if (new Set(caseInsensitiveValues).size !== technologies.length) {
      context.addIssue({
        code: 'custom',
        message: 'Technologies must be unique regardless of case.',
      });
    }
  })
  .default([]);

const researchQuestionSchema = z
  .string()
  .trim()
  .min(10, 'Research question must contain at least 10 characters.')
  .max(280, 'Research question must contain at most 280 characters.')
  .regex(SINGLE_LINE_PATTERN, 'Research question must be a single line.');

const absoluteHttpUrlSchema = z
  .string()
  .max(2048, 'URLs must contain at most 2,048 characters.')
  .pipe(
    z.url({
      protocol: /^https?$/,
      error: 'URL must be absolute and use the HTTP or HTTPS protocol.',
    }),
  );

export const calendarDateSchema = z
  .string()
  .regex(CALENDAR_DATE_PATTERN, 'Date must use the YYYY-MM-DD format.')
  .refine(isValidCalendarDate, 'Date must be a valid Gregorian calendar date.');

export const publicationTimestampSchema = z
  .string()
  .regex(
    OFFSET_TIMESTAMP_PATTERN,
    'Timestamp must include a complete time and Z or an explicit numeric UTC offset.',
  )
  .pipe(z.iso.datetime({ offset: true }))
  .transform((value) => new Date(value))
  .refine(
    (value) => Number.isFinite(value.getTime()),
    'Timestamp must represent a finite instant.',
  );

const commonMetadataShape = {
  title: titleSchema,
  description: descriptionSchema,
  publishedAt: publicationTimestampSchema.optional(),
  updatedAt: publicationTimestampSchema.optional(),
  draft: z.boolean().default(false),
  tags: tagsSchema,
  heroImage: remoteImageSchema.optional(),
};

const workShape = {
  ...commonMetadataShape,
  status: z.enum(['active', 'paused', 'completed', 'maintained', 'archived']),
  role: roleSchema,
  startedOn: calendarDateSchema,
  completedOn: calendarDateSchema.optional(),
  technologies: technologiesSchema,
};

const writingShape = {
  ...commonMetadataShape,
  canonicalUrl: absoluteHttpUrlSchema.optional(),
  heroImage: remoteImageSchema.optional(),
};

const researchShape = {
  ...commonMetadataShape,
  status: z.enum(['exploration', 'active', 'completed', 'preprint', 'published', 'archived']),
  researchQuestion: researchQuestionSchema,
  startedOn: calendarDateSchema,
  completedOn: calendarDateSchema.optional(),
  paperUrl: absoluteHttpUrlSchema.optional(),
};

export const commonMetadataSchema = z
  .strictObject(commonMetadataShape)
  .superRefine(validatePublicationMetadata);

export const workSchema = z.strictObject(workShape).superRefine((data, context) => {
  addPublicationIssues(data, context);

  if ((data.status === 'completed' || data.status === 'maintained') && !data.completedOn) {
    context.addIssue({
      code: 'custom',
      path: ['completedOn'],
      message: `completedOn is required when Work status is ${data.status}.`,
    });
  }

  if (data.completedOn && data.completedOn < data.startedOn) {
    context.addIssue({
      code: 'custom',
      path: ['completedOn'],
      message: 'completedOn must not precede startedOn.',
    });
  }
});

export const writingSchema = z.strictObject(writingShape).superRefine(validatePublicationMetadata);

export const researchSchema = z.strictObject(researchShape).superRefine((data, context) => {
  addPublicationIssues(data, context);

  if (
    (data.status === 'completed' || data.status === 'preprint' || data.status === 'published') &&
    !data.completedOn
  ) {
    context.addIssue({
      code: 'custom',
      path: ['completedOn'],
      message: `completedOn is required when Research status is ${data.status}.`,
    });
  }

  if (data.status === 'published' && !data.paperUrl) {
    context.addIssue({
      code: 'custom',
      path: ['paperUrl'],
      message: 'paperUrl is required when Research status is published.',
    });
  }

  if (data.completedOn && data.completedOn < data.startedOn) {
    context.addIssue({
      code: 'custom',
      path: ['completedOn'],
      message: 'completedOn must not precede startedOn.',
    });
  }
});

export type CommonMetadata = z.output<typeof commonMetadataSchema>;
export type WorkData = z.output<typeof workSchema>;
export type WritingData = z.output<typeof writingSchema>;
export type ResearchData = z.output<typeof researchSchema>;

function isValidCalendarDate(value: string): boolean {
  const match = CALENDAR_DATE_PATTERN.exec(value);

  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1) {
    return false;
  }

  const daysInMonth = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  const maximumDay = daysInMonth[month - 1];
  return maximumDay !== undefined && day <= maximumDay;
}

function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function validatePublicationMetadata(
  data: z.output<typeof commonMetadataSchema>,
  context: z.RefinementCtx<z.output<typeof commonMetadataSchema>>,
): void {
  addPublicationIssues(data, context);
}

function addPublicationIssues(
  data: {
    draft: boolean;
    publishedAt?: Date | undefined;
    updatedAt?: Date | undefined;
  },
  context: z.RefinementCtx,
): void {
  if (!data.draft && !data.publishedAt) {
    context.addIssue({
      code: 'custom',
      path: ['publishedAt'],
      message: 'publishedAt is required when draft is false.',
    });
  }

  if (data.updatedAt && !data.publishedAt) {
    context.addIssue({
      code: 'custom',
      path: ['updatedAt'],
      message: 'updatedAt requires publishedAt.',
    });
  }

  if (data.updatedAt && data.publishedAt && data.updatedAt < data.publishedAt) {
    context.addIssue({
      code: 'custom',
      path: ['updatedAt'],
      message: 'updatedAt must not precede publishedAt.',
    });
  }
}
