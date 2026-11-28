import { keyFromPublicUrl, publicObjectUrl, r2DeleteObject, r2PutObject, requireR2Config } from '@/lib/r2';

export type MediaFolder = 'hero' | 'avatars' | 'team' | 'product' | 'productline' | 'products' | 'store' | 'uploads';

/**
 * Store an uploaded file in the Cloudflare R2 bucket.
 * Returns the public URL (R2_PUBLIC_URL + key).
 */
export async function saveUploadedFile(
  file: File,
  folder: MediaFolder,
  diskFileName: string,
): Promise<{ url: string; filename: string; key: string }> {
  requireR2Config();
  const safeName = diskFileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const key = `${folder}/${safeName}`;
  const body = Buffer.from(await file.arrayBuffer());
  const { url } = await r2PutObject({
    key,
    body,
    contentType: file.type || undefined,
  });
  return { url, filename: safeName, key };
}

/** Remove a file from R2 when the URL belongs to this bucket. Other URLs are ignored. */
export async function deleteStoredFile(url: string | null | undefined): Promise<void> {
  if (!url) return;
  const key = keyFromPublicUrl(url);
  if (!key) return;
  try {
    await r2DeleteObject(key);
  } catch {
    /* ignore missing / already-deleted objects */
  }
}

export function mediaPublicUrl(key: string): string {
  return publicObjectUrl(key);
}
