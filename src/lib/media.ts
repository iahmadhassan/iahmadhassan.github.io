import { z } from 'astro/zod';

const SINGLE_LINE_PATTERN = /^[^\r\n]*$/;

const remoteImageUrlSchema = z
  .string()
  .trim()
  .max(2048, 'Image URLs must contain at most 2,048 characters.')
  .refine(
    (value) => value.startsWith('/') || /^https?:\/\//i.test(value),
    'Image URL must be a root-relative path or an absolute HTTP/HTTPS URL.',
  );

const remoteImageAltSchema = z
  .string()
  .regex(SINGLE_LINE_PATTERN, 'Image alt text must be a single line.')
  .transform((value) => value.trim())
  .pipe(
    z
      .string()
      .min(3, 'Image alt text must contain at least 3 characters.')
      .max(300, 'Image alt text must contain at most 300 characters.'),
  );

export const remoteImageSchema = z.strictObject({
  src: remoteImageUrlSchema,
  alt: remoteImageAltSchema,
  width: z
    .number()
    .int('Image width must be an integer.')
    .positive('Image width must be positive.'),
  height: z
    .number()
    .int('Image height must be an integer.')
    .positive('Image height must be positive.'),
});

export type RemoteImage = z.output<typeof remoteImageSchema>;
