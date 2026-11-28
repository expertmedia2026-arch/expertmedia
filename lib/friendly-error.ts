/** Turn raw fetch / Prisma / network failures into short user-facing copy. */

export function friendlyErrorMessage(raw: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const msg =
    typeof raw === 'string'
      ? raw
      : raw && typeof raw === 'object' && 'message' in raw && typeof (raw as { message: unknown }).message === 'string'
        ? (raw as { message: string }).message
        : raw instanceof Error
          ? raw.message
          : '';

  if (!msg) return fallback;

  const lower = msg.toLowerCase();

  if (
    lower.includes("can't reach database") ||
    lower.includes('database server is unreachable') ||
    lower.includes('db_unreachable') ||
    lower.includes('p1001') ||
    lower.includes('p1017') ||
    lower.includes('please make sure your database server is running') ||
    (lower.includes('kind: closed') ||
      (lower.includes('connection') &&
        (lower.includes('closed') || lower.includes('refused') || lower.includes('reset'))))
  ) {
    return 'Cannot reach the database right now. Check your connection, wait a moment if Neon is waking up, and try again.';
  }

  if (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('network error') ||
    lower.includes('load failed') ||
    lower.includes('fetch failed')
  ) {
    return 'Network error — could not reach the server. Check your connection and try again.';
  }

  if (lower.includes('invalid value for argument `role`') || (lower.includes('expected role') && lower.includes('role'))) {
    return 'That role could not be saved. The server may need a restart after the latest role update. Try again, or pick another role.';
  }

  if (lower.includes('unique constraint') || lower.includes('already exists') || msg.includes('P2002')) {
    return 'A user with that email already exists.';
  }

  // Strip Turbopack / Prisma invocation dumps down to the useful part
  if (
    msg.includes('Invalid `') ||
    msg.includes('__TURBOPACK__') ||
    /prisma\.\w+\./i.test(msg)
  ) {
    const reach = msg.match(/Can't reach database server[^\n]*/i)?.[0];
    if (reach) return friendlyErrorMessage(reach, fallback);
    const expected = msg.match(/Invalid value for argument `(\w+)`[^\n.]*/i)?.[0];
    if (expected) return friendlyErrorMessage(expected, fallback);
    const short = msg.match(/Expected \w+\.?/i)?.[0];
    if (short) return `Could not save changes. ${short}`;
    return fallback;
  }

  // Cap runaway stack-like messages
  if (msg.length > 220 || msg.includes('\n')) {
    const first = msg.split(/\n/)[0].trim();
    return first.length > 220 ? `${first.slice(0, 200).trim()}…` : first || fallback;
  }

  return msg;
}

export function messageFromApiBody(data: unknown, fallback: string): string {
  if (data && typeof data === 'object' && 'message' in data) {
    return friendlyErrorMessage((data as { message: unknown }).message, fallback);
  }
  return fallback;
}
