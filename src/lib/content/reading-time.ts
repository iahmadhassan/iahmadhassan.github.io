export function calculateReadingTime(content: string): string {
  if (!content) return '1 min read';
  const cleanContent = content
    .replace(/<[^>]*>/g, '')
    .replace(/[#*`~_()[\]-]/g, ' ');
  const words = cleanContent.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}
