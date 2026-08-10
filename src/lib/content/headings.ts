export interface AstroHeading {
  depth: number;
  slug: string;
  text: string;
}

export interface TocChild {
  text: string;
  slug: string;
}

export interface TocItem {
  text: string;
  slug: string;
  children: TocChild[];
}

export function buildTableOfContents(headings: readonly AstroHeading[]): TocItem[] {
  const items: TocItem[] = [];
  let currentParent: TocItem | undefined;

  for (const heading of headings) {
    if (isGeneratedFootnoteHeading(heading)) {
      continue;
    }

    if (heading.depth === 2) {
      currentParent = createTocItem(heading);
      items.push(currentParent);
      continue;
    }

    if (heading.depth === 3) {
      if (currentParent === undefined) {
        currentParent = createTocItem(heading);
        items.push(currentParent);
      } else {
        currentParent.children.push({
          text: heading.text,
          slug: heading.slug,
        });
      }
    }
  }

  return items;
}

export function countTocHeadings(items: readonly TocItem[]): number {
  return items.reduce((count, item) => count + 1 + item.children.length, 0);
}

function createTocItem(heading: AstroHeading): TocItem {
  return {
    text: heading.text,
    slug: heading.slug,
    children: [],
  };
}

function isGeneratedFootnoteHeading(heading: AstroHeading): boolean {
  return heading.depth === 2 && heading.slug === 'footnote-label';
}
