'use client';
import {useEffect,useRef,useState} from 'react';
import {addToAccount,editDevice,pickKey,pickHref,type SingerPick} from '@/lib/v2/guestPicks';
import {accountClient} from '@/lib/v2/singerAccount';
import {PickIcon} from './PickIcon';
import {usePicks} from './Picks';

export function DevicePicks({ready,accountId,refresh}:{ready:boolean;accountId?:string;refresh:()=>Promise<void>}) {
  const {device,owner,notify} = usePicks();
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const panel = useRef<HTMLElement>(null);
  const hasPicks = device.length>0;
  useEffect(()=>{
    if (hasPicks && location.hash==='#device-picks') {
      panel.current?.scrollIntoView({block:'start',behavior:'instant'});
      panel.current?.focus({preventScroll:true});
    }
  },[hasPicks]);
  if (!hasPicks) return null;
  function remove(item:SingerPick) {
    setError('');
    try { editDevice([item],false); } catch { setError('Couldn’t remove this pick. Check browser storage.'); }
  }
  async function transfer() {
    if (busy || !owner || owner!==accountId || !ready) return;
    setBusy(true);
    setError('');
    try {
      await addToAccount(accountClient(),owner,device);
      try {
        editDevice(device,false);
        notify({text:'Your picks are in My SingHUB.'});
      } catch { setError('Added to your account. Remove the local copies when browser storage is available.'); }
      await refresh();
    } catch { setError('Import incomplete. Your device still has these picks. Retry to finish without duplicates.'); }
    finally { setBusy(false); }
  }
  return <section className="device-picks" id="device-picks" tabIndex={-1} ref={panel} aria-labelledby="picks-title">
    <h2 id="picks-title">Saved on this device</h2>
    <p>{owner?'Only add your own picks. This moves them from this browser into your account.':'These picks stay in this browser until you remove them or clear its data.'}</p>
    <ul>{device.map(item=>{
      const type = item.kind==='host'?'KJ follow':item.kind==='save'?'Saved venue':'Venue follow';
      return <li key={pickKey(item)}>
        <a href={pickHref(item)} data-kind={item.kind}><PickIcon kind={item.kind}/><small>{type}</small>{item.name}</a>
        <button type="button" data-pick="remove" disabled={busy} onClick={()=>remove(item)} aria-label={'Remove '+type+' for '+item.name}>Remove</button>
      </li>;
    })}</ul>
    {owner ? <button type="button" data-pick="import" className="keep-picks" disabled={busy||!ready||owner!==accountId} onClick={()=>void transfer()}>
       {busy?'Adding picks…':'Add to my account'}
    </button> : <button className="keep-picks" type="button" onClick={()=>{
      window.scrollTo({top:0,behavior:'instant'});
      document.querySelector<HTMLInputElement>('.email-entry input')?.focus({preventScroll:true});
    }}>Sign in to keep my picks</button>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
