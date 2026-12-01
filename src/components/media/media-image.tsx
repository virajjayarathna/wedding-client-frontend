import Image, { type ImageProps } from 'next/image';
import { isOptimizableMedia } from '@/lib/media-hosts';

type MediaImageProps = Omit<ImageProps, 'src'> & { src: string };

/**
 * All wedding photos go through here. URLs are already sanitised by the
 * invite schema (http/https only). Photos on an allow-listed media host
 * (NEXT_PUBLIC_MEDIA_HOSTS) are resized and served as AVIF/WebP by Next's
 * optimiser — the backend serves originals straight from S3, often
 * multi-megabyte phone photos. Anything else is shown as-is. Either way
 * next/image gives lazy loading, async decoding and reserved space.
 */
export function MediaImage({ alt, src, ...props }: MediaImageProps) {
  return <Image alt={alt} src={src} unoptimized={!isOptimizableMedia(src)} draggable={false} {...props} />;
}
