'use client';
import {useId,useRef,useState,type FormEvent} from 'react';
import type {publicGuides} from '@/lib/publicGuides';

export type Guides = ReturnType<typeof publicGuides>;

export function MetroPicker({guides}:{guides:Guides}) {
  const modal=useRef<HTMLDialogElement>(null);
  const label=useId();
  const [step,setStep]=useState<'areas'|'tip'|'done'>('areas');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const heading=useRef<HTMLHeadingElement>(null);
  function go(next:typeof step) {
    setError('');
    setStep(next);
    requestAnimationFrame(()=>heading.current?.focus());
  }
  async function send(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data=new FormData(event.currentTarget);
    const field=(name:string)=>String(data.get(name)||'').trim();
    const tip={city:field('city'),state:field('state').toUpperCase(),clue:field('clue')};
    setBusy(true);
    setError('');
    try {
      const result=await fetch('/api/submit-listing',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
        submissionType:'support_request',supportCategory:'listing',listingEvidenceVersion:1,
        listingEntityType:'unspecified',areaTip:tip,sourceLink:location.pathname,
        evidenceSource:field('source'),submitterContact:field('contact'),companyWebsite:field('website')
      })});
      const response=await result.json();
      if (result.ok && response.ok) go('done');
      else setError(response.error || 'Couldn’t send your tip. Please try again.');
    } catch { setError('Couldn’t reach SingHUB. Check your connection and try again.'); }
    finally { setBusy(false); }
  }
  return <>
    <button className="metro-trigger" type="button" aria-haspopup="dialog" onClick={()=>{
      if (step==='done') go('areas');
      modal.current?.showModal();
    }}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
      San Diego <span>See all areas</span>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="2" fill="none"/></svg>
    </button>
    <dialog ref={modal} className="metro-picker" aria-labelledby={label} onClick={e=>{
      if (e.target===modal.current) modal.current?.close();
    }}>
      <div className="metro-panel">
        <div className="metro-top">
          <h2 ref={heading} tabIndex={-1} id={label}>{step==='areas'?'Where are you singing?':step==='tip'?'Put a spot on our radar':'Thanks for the tip!'}</h2>
          <button type="button" aria-label="Close" onClick={()=>modal.current?.close()}>×</button>
        </div>
        {step==='areas' ? <>
          {guides.map(guide=><a key={guide.href} href={guide.href} className="metro-area" onClick={()=>modal.current?.close()}>
            <strong>{guide.name}{guide.beta&&<small>Beta</small>}</strong>
            <b>{guide.count} {guide.count===1?'venue':'venues'}</b>
            <span>{guide.areas}</span>
          </a>)}
          <p>Don’t see your area? Tell us about a karaoke night nearby.</p>
          <button className="metro-primary" type="button" onClick={()=>go('tip')}>Suggest a spot or city</button>
        </> : step==='tip' ? <form onSubmit={send}>
          <p>Even a sign in a window helps. We’ll check the details before listing anything.</p>
          <div className="metro-location">
            <label>City<input required name="city" minLength={2} maxLength={90} autoComplete="address-level2"/></label>
            <label>State<input required name="state" placeholder="CA" minLength={2} maxLength={2} pattern="[A-Za-z]{2}" autoCapitalize="characters" title="Use a two-letter state code"/></label>
          </div>
          <label>Venue, host, street address or link<input required name="clue" minLength={2} maxLength={250}/></label>
          <label>How do you know?<input required name="source" minLength={3} maxLength={350} placeholder="I saw a karaoke sign outside."/></label>
          <label>Email for follow-up (optional)<input type="email" name="contact" maxLength={200} autoComplete="email"/></label>
          <input type="hidden" name="website" autoComplete="off"/>
          {error&&<p role="alert">{error}</p>}
          <button className="metro-primary" type="submit" disabled={busy}>{busy?'Sending…':'Send for review'}</button>
          <button type="button" className="metro-back" disabled={busy} onClick={()=>go('areas')}>Back to areas</button>
        </form> : <p>Your tip is in the review queue. It won’t appear on the map until it’s verified.</p>}
      </div>
    </dialog>
  </>;
}
