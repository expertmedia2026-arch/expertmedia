'use client';

import Image, { type ImageProps } from 'next/image';

/**
 * R2 / other remote HTTPS URLs: skip Next's image optimizer (it times out proxying R2).
 * Local paths and data URLs keep the normal Image behavior.
 */
export function RemoteImage({ src, alt, unoptimized, ...rest }: ImageProps) {
  const url = typeof src === 'string' ? src : '';
  const skipOptimizer =
    unoptimized ??
    (url.startsWith('https://') || url.startsWith('http://') || url.startsWith('data:'));

  return <Image src={src} alt={alt} unoptimized={skipOptimizer} {...rest} />;
}
