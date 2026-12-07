import { describe, expect, it } from 'vitest';
import { paginateStory } from './story-pages';

describe('paginateStory', () => {
  it('gives each paragraph its own page and drops blank ones', () => {
    expect(paginateStory('We met at uni.\n\n\n  \n\nThen came the proposal.  ')).toEqual(['We met at uni.', 'Then came the proposal.']);
  });

  it('collapses single line breaks inside a paragraph', () => {
    expect(paginateStory('One\nparagraph')).toEqual(['One paragraph']);
  });

  it('breaks a long paragraph at sentence ends', () => {
    const pages = paginateStory('First sentence here. Second sentence here! Third one?', 30);
    expect(pages).toEqual(['First sentence here.', 'Second sentence here!', 'Third one?']);
  });

  it('keeps a sentence longer than a page whole', () => {
    const long = 'a'.repeat(50);
    expect(paginateStory(`${long}. Short.`, 20)).toEqual([`${long}.`, 'Short.']);
  });

  it('returns no pages for an empty story', () => {
    expect(paginateStory('   \n\n ')).toEqual([]);
  });
});
