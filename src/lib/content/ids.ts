const CONTENT_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function createContentId(entry: string): string {
  const normalizedEntry = entry.replaceAll('\\', '/');
  const segments = normalizedEntry.split('/');
  const [id, filename] = segments;

  if (segments.length !== 2 || !id || filename !== 'index.mdx') {
    throw new Error(
      `Invalid content entry path "${entry}". Expected "<lowercase-kebab-id>/index.mdx".`,
    );
  }

  if (!CONTENT_ID_PATTERN.test(id)) {
    throw new Error(
      `Invalid content ID "${id}" from "${entry}". IDs must be lowercase kebab-case.`,
    );
  }

  return id;
}
