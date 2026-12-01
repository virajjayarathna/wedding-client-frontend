import Image, { type ImageProps } from 'next/image';

type MediaImageProps = Omit<ImageProps, 'src'> & { src: string };

/**
 * All wedding photos go through here. URLs are already sanitised by the
 * invite schema (http/https only). next/image gives lazy loading, async
 * decoding and reserved space (no layout shift); optimisation settings live
 * in next.config.ts so they can change in one place.
 */
export function MediaImage({ alt, ...props }: MediaImageProps) {
  return <Image alt={alt} draggable={false} {...props} />;
}
