import { describe, expect, it } from 'vitest';
import { isOptimizableMedia, parseMediaHosts } from './media-hosts';

describe('parseMediaHosts', () => {
  it('parses comma-separated origins and drops junk', () => {
    expect(parseMediaHosts(' https://d1.cloudfront.net , http://localhost:4000, ftp://x, not-a-url,')).toEqual([
      { protocol: 'https', hostname: 'd1.cloudfront.net', port: '' },
      { protocol: 'http', hostname: 'localhost', port: '4000' },
    ]);
  });

  it('is empty when unset', () => {
    expect(parseMediaHosts(undefined)).toEqual([]);
  });
});

describe('isOptimizableMedia', () => {
  const hosts = parseMediaHosts('https://d1.cloudfront.net,http://localhost:4000');

  it('matches protocol, host and port exactly', () => {
    expect(isOptimizableMedia('https://d1.cloudfront.net/a.jpg', hosts)).toBe(true);
    expect(isOptimizableMedia('http://localhost:4000/v1/media/a.jpg', hosts)).toBe(true);
    expect(isOptimizableMedia('http://d1.cloudfront.net/a.jpg', hosts)).toBe(false);
    expect(isOptimizableMedia('http://localhost:4001/a.jpg', hosts)).toBe(false);
    expect(isOptimizableMedia('https://evil.example/a.jpg', hosts)).toBe(false);
  });

  it('treats same-origin paths as optimisable', () => {
    expect(isOptimizableMedia('/og-fallback.jpg', hosts)).toBe(true);
  });
});
