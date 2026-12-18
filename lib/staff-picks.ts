import 'server-only';

/**
 * STAFF_PICK_IDS is a server-side env var (no NEXT_PUBLIC_ prefix), so it only
 * exists on the server. Read it here and pass plain data down to client components.
 */
export function isStaffPick(bookId: string): boolean {
  const ids = (process.env.STAFF_PICK_IDS ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
  return ids.includes(bookId);
}
