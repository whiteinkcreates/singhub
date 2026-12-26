'use client';
import {createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore} from 'react';
import {usePathname} from 'next/navigation';
import {PickIcon} from './PickIcon';
import {accountClient} from '@/lib/v2/singerAccount';
import {addToAccount, decodePicks, editDevice, pickKey, requireOwner, snapshot, subscribe, type SingerPick} from '@/lib/v2/guestPicks';

type Member = string | null | undefined; // undefined during session restoration
type Membership = {owner:string; route:string; active:Map<string,boolean>; failed:boolean};
type Feedback = {text:string; error?:boolean; device?:boolean};
type State = {
  owner:Member;
  device:SingerPick[];
  members?:Membership;
  notify:(feedback:Feedback)=>void;
  update:(key:string, enabled:boolean|null)=>void;
  retry:()=>void;
};
const PicksContext = createContext<State|null>(null);
export function usePicks() {
  const value = useContext(PicksContext);
  if (!value) throw new Error('Missing picks provider');
  return value;
}
const serverSnapshot = () => null;

function collectionFor(route:string) {
  if (route==='/hosts' || route.startsWith('/hosts/')) return 'hosts';
  if (route==='/discover' || route==='/find-karaoke') return 'saves';
  if (route.startsWith('/venues/')) return 'venue';
}

async function loadMembership(owner:string, route:string) {
  const db = accountClient();
  const collection = collectionFor(route);
  const active = new Map<string,boolean>();
  // One request per relevant collection, regardless of result count.
  await Promise.all([
    (async () => {
      if (collection === 'hosts') return;
      const {data,error} = await db.from('singer_saved_venues').select('venue_slug').eq('user_id',owner);
      if (error) throw error;
      data?.forEach(row => active.set('save:'+row.venue_slug,false));
    })(),
    (async () => {
      if (collection === 'saves') return;
      const kind = collection === 'hosts' ? 'host' : 'venue';
      const {data,error} = await db.from('singer_follows').select('target_id,notifications_enabled').eq('user_id',owner).eq('target_type',kind);
      if (error) throw error;
      data?.forEach(row => active.set(kind+':'+row.target_id,Boolean(row.notifications_enabled)));
    })()
  ]);
  return active;
}

export function PicksProvider({children}:{children:React.ReactNode}) {
  const route = usePathname();
  const [owner,setOwner] = useState<Member>();
  const [members,setMembers] = useState<Membership>();
  const [attempt,setAttempt] = useState(0);
  const [notice,notify] = useState<Feedback>();
  const raw = useSyncExternalStore(subscribe,snapshot,serverSnapshot);
  const device = useMemo(()=>decodePicks(raw),[raw]);

  useEffect(()=>{
    try {
      const {data} = accountClient().auth.onAuthStateChange((_event,session)=>{
        setOwner(session?.user.id ?? null);
        if (!session) setMembers(undefined);
      });
      return ()=>data.subscription.unsubscribe();
    } catch { queueMicrotask(()=>setOwner(null)); }
  },[]);
  useEffect(()=>{
    if (!owner || !collectionFor(route)) return;
    let live = true;
    void loadMembership(owner,route).then(active=>{
      if (live) setMembers({owner,route,active,failed:false});
    }).catch(()=>{
      if (live) setMembers({owner,route,active:new Map(),failed:true});
    });
    return ()=>{ live=false; };
  },[route,owner,attempt]);
  useEffect(()=>{
    if (!notice) return;
    const timer = setTimeout(()=>notify(undefined),notice.error ? 7000 : 4000);
    return ()=>clearTimeout(timer);
  },[notice]);

  const value = useMemo<State>(()=>({
    owner,device,notify,
    members:members && members.owner===owner && members.route===route ? members : undefined,
    retry:()=>{ setMembers(undefined); setAttempt(n=>n+1); },
    update:(key,enabled)=>setMembers(prev=>{
      if (!prev || prev.owner!==owner || prev.route!==route) return prev;
      const active = new Map(prev.active);
      if (enabled===null) active.delete(key); else active.set(key,enabled);
      return {...prev,active};
    })
  }),[owner,device,members,route]);
  return <PicksContext.Provider value={value}>
    {children}
    <div role="status" aria-live="polite" aria-atomic="true" className="pick-feedback">
      {notice && <div>{notice.text}{notice.device && <a href="/account#device-picks">My picks</a>}</div>}
    </div>
  </PicksContext.Provider>;
}

export function PickButton({item,compact=false,successLabel,children}:{
  item:SingerPick; compact?:boolean; successLabel?:string;
  children?:(enabled:boolean,toggle:()=>void,pending:boolean)=>React.ReactNode;
}) {
  const {device,owner,members,update,notify,retry} = usePicks();
  const key = pickKey(item);
  const save = item.kind === 'save';
  const [pending,setPending] = useState(false);
  const [pop,setPop] = useState(false);
  const active = owner ? !!members?.active.has(key) : device.some(p=>pickKey(p)===key);
  const enabled = !!members?.active.get(key);
  const verb = save ? (active?'Saved':'Save') : active?'Following':item.kind==='host'?'Follow KJ':'Follow';
  const loading = owner===undefined || Boolean(owner&&!members);
  async function toggle(alerts=false) {
    if (loading || pending) return;
    if (members?.failed) { retry(); notify({text:'Checking your picks again.'}); return; }
    setPending(true);
    try {
      if (!owner) {
        editDevice([item],!active);
        setPop(!active);
        notify({text:active?'Removed from My picks.':save?'Venue saved on this device.':item.kind==='host'?'KJ followed on this device.':'Venue followed on this device.',device:!active});
        return;
      }
      const db=accountClient();
      if (alerts) {
        await requireOwner(db,owner);
        const {error,data}=await db.from('singer_follows').update({notifications_enabled:!enabled})
          .eq('user_id',owner).eq('target_type',item.kind).eq('target_id',item.id).select('notifications_enabled').single();
        if (error) throw error;
        update(key,data.notifications_enabled);
        notify({text:enabled?'Venue updates paused.':'Updates enabled in My SingHUB.'});
      } else if (active) {
        await requireOwner(db,owner);
        const {error}=save
          ? await db.from('singer_saved_venues').delete().eq('user_id',owner).eq('venue_slug',item.slug)
          : await db.from('singer_follows').delete().eq('user_id',owner).eq('target_type',item.kind).eq('target_id',item.id);
        if (error) throw error;
        update(key,null);
        notify({text:save?'Venue removed from saved picks.':'Unfollowed.'});
      } else {
        await addToAccount(db,owner,[item]);
        update(key,false);
        setPop(true);
        notify({text:successLabel || (save?'Venue saved.':'Following in My SingHUB.')});
      }
    } catch {
      notify({text:owner?'Couldn’t update My SingHUB. Try again.':'Couldn’t save on this device. Allow browser storage or sign in.',error:true});
    } finally { setPending(false); }
  }
  return <>
    <button type="button" data-pick={item.kind} data-pop={pop&&active?true:undefined} onAnimationEnd={()=>setPop(false)} className={'pick-button'+(compact?' compact':'')+(item.kind==='host'?' host-follow-button':'')}
      disabled={loading||pending} aria-pressed={active} aria-busy={loading||pending}
      aria-label={(members?.failed?'Retry loading picks for':save?'Save':item.kind==='host'?'Follow KJ':'Follow venue')+' '+item.name}
      title={members?.failed?'Retry loading your picks':(active?(save?'Unsave':'Unfollow'):verb)+' '+item.name} onClick={()=>void toggle()}>
      <PickIcon kind={item.kind} active={active} retry={members?.failed}/>
      {!compact && <span>{members?.failed?'Retry':verb}</span>}
    </button>
    {active && owner && children?.(enabled,()=>void toggle(true),pending)}
  </>;
}
