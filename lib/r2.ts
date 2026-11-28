import {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

export type R2Config = {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  publicUrl: string;
  endpoint: string;
};

let cachedClient: S3Client | null = null;
let cachedConfigKey = '';

export function getR2Config(): R2Config | null {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucket = process.env.R2_BUCKET_NAME?.trim();
  const publicUrl = process.env.R2_PUBLIC_URL?.trim().replace(/\/$/, '');
  const endpoint =
    process.env.R2_ENDPOINT?.trim().replace(/\/$/, '') ||
    (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : '');

  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicUrl || !endpoint) {
    return null;
  }

  return { accountId, accessKeyId, secretAccessKey, bucket, publicUrl, endpoint };
}

export function requireR2Config(): R2Config {
  const cfg = getR2Config();
  if (!cfg) {
    throw new Error(
      'Cloudflare R2 is not configured. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, and R2_PUBLIC_URL in .env.',
    );
  }
  return cfg;
}

export function getR2Client(): { client: S3Client; config: R2Config } {
  const config = requireR2Config();
  const key = `${config.endpoint}|${config.accessKeyId}|${config.bucket}`;
  if (!cachedClient || cachedConfigKey !== key) {
    cachedClient = new S3Client({
      region: 'auto',
      endpoint: config.endpoint,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
      forcePathStyle: false,
    });
    cachedConfigKey = key;
  }
  return { client: cachedClient, config };
}

export function publicObjectUrl(key: string): string {
  const { config } = getR2Client();
  return `${config.publicUrl}/${key.replace(/^\//, '')}`;
}

/** Extract the object key from a public R2 URL, or return null for foreign/local URLs. */
export function keyFromPublicUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const cfg = getR2Config();
  if (!cfg) return null;
  const prefix = `${cfg.publicUrl}/`;
  if (!url.startsWith(prefix)) return null;
  const key = url.slice(prefix.length).replace(/^\//, '');
  return key || null;
}

export async function r2PutObject(opts: {
  key: string;
  body: Buffer | Uint8Array;
  contentType?: string;
}): Promise<{ key: string; url: string }> {
  const { client, config } = getR2Client();
  const key = opts.key.replace(/^\//, '');
  await client.send(
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: key,
      Body: opts.body,
      ContentType: opts.contentType || 'application/octet-stream',
    }),
  );
  return { key, url: publicObjectUrl(key) };
}

export async function r2DeleteObject(key: string): Promise<void> {
  const { client, config } = getR2Client();
  await client.send(
    new DeleteObjectCommand({
      Bucket: config.bucket,
      Key: key.replace(/^\//, ''),
    }),
  );
}

export async function r2GetObject(
  key: string,
): Promise<{ body: Uint8Array; contentType?: string; contentLength?: number } | null> {
  const { client, config } = getR2Client();
  try {
    const res = await client.send(
      new GetObjectCommand({
        Bucket: config.bucket,
        Key: key.replace(/^\//, ''),
      }),
    );
    if (!res.Body) return null;
    const bytes = await res.Body.transformToByteArray();
    return {
      body: bytes,
      contentType: res.ContentType,
      contentLength: res.ContentLength,
    };
  } catch (e: unknown) {
    const name = e && typeof e === 'object' && 'name' in e ? String((e as { name: unknown }).name) : '';
    if (name === 'NoSuchKey' || name === 'NotFound') return null;
    throw e;
  }
}

export async function r2ListKeys(prefix: string): Promise<
  { key: string; size: number; lastModified?: Date }[]
> {
  const { client, config } = getR2Client();
  const out: { key: string; size: number; lastModified?: Date }[] = [];
  let token: string | undefined;
  do {
    const res = await client.send(
      new ListObjectsV2Command({
        Bucket: config.bucket,
        Prefix: prefix.replace(/^\//, ''),
        ContinuationToken: token,
      }),
    );
    for (const item of res.Contents ?? []) {
      if (!item.Key) continue;
      out.push({ key: item.Key, size: item.Size ?? 0, lastModified: item.LastModified });
    }
    token = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (token);
  return out;
}
