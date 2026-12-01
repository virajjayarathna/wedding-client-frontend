/**
 * Hosts whose images Next's optimiser may fetch and resize (S3/CloudFront,
 * the API's media proxy). From NEXT_PUBLIC_MEDIA_HOSTS — a comma-separated
 * list of origins like "https://d123.cloudfront.net,https://api.example.com"
 * — inlined at build time so next.config.ts (remotePatterns) and the client
 * (MediaImage) agree.
 *
 * Anything not on the list is still shown, just unoptimised: the optimiser
 * fetches server-side, so an open allow-list would be an SSRF vector.
 */
export interface MediaHost {
  protocol: 'http' | 'https';
  hostname: string;
  port: string;
}

export function parseMediaHosts(value: string | undefined): MediaHost[] {
  if (!value) return [];
  return value
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .flatMap((entry): MediaHost[] => {
      try {
        const url = new URL(entry);
        if (url.protocol !== 'https:' && url.protocol !== 'http:') return [];
        return [{ protocol: url.protocol === 'https:' ? 'https' : 'http', hostname: url.hostname, port: url.port }];
      } catch {
        return [];
      }
    });
}

const allowedHosts = parseMediaHosts(process.env.NEXT_PUBLIC_MEDIA_HOSTS);

export function isOptimizableMedia(src: string, hosts: readonly MediaHost[] = allowedHosts): boolean {
  try {
    const url = new URL(src);
    return hosts.some(
      (host) => `${host.protocol}:` === url.protocol && host.hostname === url.hostname && host.port === url.port,
    );
  } catch {
    // Relative (same-origin) paths are always optimisable.
    return src.startsWith('/');
  }
}
