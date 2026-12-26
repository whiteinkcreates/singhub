import type {accountClient} from './singerAccount';

export type PickKind = 'save' | 'venue' | 'host';
export type SingerPick = {
  kind: PickKind;
  id: string;
  slug: string;
  name: string;
  neighborhood?: string;
};
export const DEVICE_KEY = 'singhub:picks:v1';
export const PICKS_CHANGED = 'singhub:picks-changed';
export const pickKey = (p: SingerPick) => p.kind + ':' + (p.kind === 'save' ? p.slug : p.id);
export const pickHref = (p: SingerPick) => (p.kind === 'host' ? '/hosts/' : '/venues/') + encodeURIComponent(p.slug);

function valid(p: unknown): p is SingerPick {
  if (!p || typeof p !== 'object') return false;
  const item = p as SingerPick;
  return ['save', 'venue', 'host'].includes(item.kind)
    && typeof item.slug === 'string' && /^[a-zA-Z0-9_-]{1,200}$/.test(item.slug)
    && typeof item.id === 'string' && item.id.trim().length > 0 && item.id.length <= 200
    && typeof item.name === 'string' && item.name.trim().length > 0 && item.name.length <= 300
    && (item.neighborhood === undefined || (typeof item.neighborhood === 'string' && item.neighborhood.length <= 300));
}

export function decodePicks(value: string | null): SingerPick[] {
  try {
    const parsed: unknown = JSON.parse(value || '[]');
    if (Array.isArray(parsed)) return [...new Map(parsed.filter(valid).map(p => [pickKey(p),p])).values()];
  } catch { /* Treat unreadable device data as empty. */ }
  return [];
}
export function snapshot() {
  try { return localStorage.getItem(DEVICE_KEY); } catch { return null; }
}
export function subscribe(onChange: () => void) {
  const storage = (e: StorageEvent) => { if (!e.key || e.key === DEVICE_KEY) onChange(); };
  window.addEventListener('storage',storage);
  window.addEventListener(PICKS_CHANGED,onChange);
  return () => {
    window.removeEventListener('storage',storage);
    window.removeEventListener(PICKS_CHANGED,onChange);
  };
}

// Read at mutation time so a stale tab or a pending import cannot drop newer picks.
export function editDevice(items: SingerPick[], add: boolean) {
  if (!items.every(valid)) throw new Error('Check the listing before trying again.');
  const next = new Map(decodePicks(localStorage.getItem(DEVICE_KEY)).map(p => [pickKey(p),p]));
  for (const p of items) {
    if (add) next.set(pickKey(p),p);
    else next.delete(pickKey(p));
  }
  if (next.size) localStorage.setItem(DEVICE_KEY,JSON.stringify([...next.values()]));
  else localStorage.removeItem(DEVICE_KEY);
  window.dispatchEvent(new Event(PICKS_CHANGED));
}

type Client = ReturnType<typeof accountClient>;
export async function requireOwner(db: Client, owner: string) {
  const {data,error} = await db.auth.getUser();
  if (error || data.user?.id !== owner) throw new Error('Please sign in again.');
}

// Duplicate follows must never reset a member's existing opt-in. If a request fails,
// keep the device copy. Replaying the whole import is safe, including partial successes.
export async function addToAccount(db: Client, owner: string, items: SingerPick[]) {
  await requireOwner(db,owner);
  const venues = items.filter(p => p.kind === 'save').map(p => ({
    user_id:owner, venue_slug:p.slug, venue_name:p.name, neighborhood:p.neighborhood || null
  }));
  const follows = items.filter(p => p.kind !== 'save').map(p => ({
    user_id:owner, target_type:p.kind, target_id:p.id, target_slug:p.slug, target_name:p.name, notifications_enabled:false
  }));
  if (venues.length) {
    const {error} = await db.from('singer_saved_venues').upsert(venues,{onConflict:'user_id,venue_slug',ignoreDuplicates:true});
    if (error) throw error;
  }
  if (follows.length) {
    const {error} = await db.from('singer_follows').upsert(follows,{onConflict:'user_id,target_type,target_id',ignoreDuplicates:true});
    if (error) throw error;
  }
}
