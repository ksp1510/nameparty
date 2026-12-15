export type EventState = { is_open: boolean; close_at: string | null };

/** An event accepts names while the host hasn't closed it and its timer (if any) hasn't run out. */
export function isAcceptingSubmissions(event: EventState, now = Date.now()): boolean {
  if (!event.is_open) return false;
  if (!event.close_at) return true;
  return now < new Date(event.close_at).getTime();
}
