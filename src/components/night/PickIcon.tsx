import type {PickKind} from '@/lib/v2/guestPicks';

// Save and follow are different records for venues. Only the favorite gets a heart.
export function PickIcon({kind,active=true,retry=false}:{kind:PickKind;active?:boolean;retry?:boolean}) {
  const heart = kind !== 'venue' && !retry;
  return <svg className="pick-icon" data-symbol={retry?'retry':heart?'heart':'updates'} data-kind={kind}
    data-filled={heart && active} width="22" height="22" viewBox="0 0 24 24"
    fill={heart && active?'currentColor':'none'} stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={retry?'M3 11a9 9 0 1 1 2 7M3 4v7h7':heart
      ?'M12 21 3.6 12.4C-1.4 6.2 6.4-1 12 6 17.6-1 25.4 6.2 20.4 12.4Z'
      :'M5 5a10 10 0 0 0 0 14M8 8a5.7 5.7 0 0 0 0 8M19 5a10 10 0 0 1 0 14M16 8a5.7 5.7 0 0 1 0 8M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z'}/>
  </svg>;
}
