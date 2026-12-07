/**
 * Splits the couple's story into book pages: one paragraph per page, with a
 * long paragraph broken at sentence ends so a page never overflows a phone
 * screen. A single sentence longer than a page stays whole — the page grows
 * rather than cutting a sentence in half.
 */
export function paginateStory(story: string, maxChars = 260): string[] {
  const pages: string[] = [];
  const paragraphs = story
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  for (const paragraph of paragraphs) {
    if (paragraph.length <= maxChars) {
      pages.push(paragraph);
      continue;
    }
    let page = '';
    for (const sentence of paragraph.split(/(?<=[.!?…])\s+/)) {
      if (page && page.length + 1 + sentence.length > maxChars) {
        pages.push(page);
        page = sentence;
      } else {
        page = page ? `${page} ${sentence}` : sentence;
      }
    }
    if (page) pages.push(page);
  }
  return pages;
}
