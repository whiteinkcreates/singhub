'use client';

import {useEffect,useId,useRef,useState,type FormEvent} from 'react';
import {sendAccountLink} from '@/lib/v2/singerAccount';
import {accountEmailReturnPath,safeNextPath} from '@/lib/authRedirect';
import './entry.css';

type EntryProps = {
  destination?:string;
  picks?:boolean;
  action?:string;
  close?:()=>void;
};

function helpLink(query:URLSearchParams) {
  const params = new URLSearchParams({topic:'sign-in',source:'/account',quick:'1'});
  const code = query.get('authError');
  const ref = query.get('authIncident');
  if(code && ['session_exchange_failed','provider_link_error','missing_code','invalid_link','verification_failed'].includes(code)) params.set('authIssue',code);
  if(ref && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(ref)) params.set('incident',ref);
  return '/support?'+params;
}

export function EmailEntry({destination,picks=false,action,close}:EntryProps) {
  const id=useId();
  const input=useRef<HTMLInputElement>(null);
  const feedback=useRef<HTMLHeadingElement>(null);
  const [email,setEmail]=useState('');
  const [phase,setPhase]=useState<'ready'|'sending'|'sent'>('ready');
  const [error,setError]=useState('');
  const [help,setHelp]=useState('/support?topic=sign-in&source=%2Faccount&quick=1');
  const busy=phase==='sending';
  const sent=phase==='sent';
  const pending=useRef(false);

  useEffect(()=>{
    const params=new URLSearchParams(location.search);
    if (!params.has('authError')) return;
    queueMicrotask(()=>{
      setHelp(helpLink(params));
      setError('That link expired or did not open correctly. Enter your email for a fresh link.');
    });
  },[]);
  useEffect(()=>{
    if (sent) feedback.current?.focus({preventScroll:true});
  },[sent]);

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(pending.current || sent) return;
    const submittedEmail=email.trim();
    const params=new URLSearchParams(location.search);
    const explicit=['next','save','perform','followHost'].some(key=>params.has(key));
    const next=destination ? safeNextPath(destination,location.origin)
      : explicit ? accountEmailReturnPath(location.pathname,location.search,location.hash,location.origin)
      : picks ? '/account#device-picks' : '/account';
    pending.current=true;
    setPhase('sending');
    setError('');
    try {
      await sendAccountLink(submittedEmail,next);
      setEmail(submittedEmail);
      setPhase('sent');
    } catch (error) {
      const failed=error as {status?:number;code?:string};
      if(failed.status!==429&&failed.code!=='over_email_send_rate_limit') {
        void fetch('/api/auth/incident',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:'email_send_failed'})}).catch(()=>{});
        setError('We couldn’t send the link. Check your email address and try again.');
      } else {
        setError('Too many sign-in emails requested. Wait a minute or open the newest link.');
      }
      setPhase('ready');
    } finally { pending.current=false; }
  }

  return <section className="email-entry" aria-labelledby={id+'-title'}>
    <div className="entry-top">
      <span className="entry-brand">My SingHUB</span>
      {close && <button className="entry-close" type="button" aria-label="Close sign-in" onClick={close}>×</button>}
    </div>
    {sent ? <>
      <h2 id={id+'-title'} ref={feedback} tabIndex={-1}>Check your email</h2>
      <p role="status">Link sent to <strong>{email}</strong></p>
      <p>Open the email and tap <strong>Sign in to SingHUB</strong>. If asked, tap <strong>Finish signing in</strong>.</p>
      {picks && <p>Open the link in this browser to bring your picks with you.</p>}
      <p className="entry-note">No email yet? Check spam or junk.</p>
      <button className="entry-edit" type="button" onClick={()=>{
        setPhase('ready');
        requestAnimationFrame(()=>input.current?.select());
      }}>Send a new link or change email</button>
    </> : <>
      <h2 id={id+'-title'}>{picks?'Keep your picks':'Sign in or join'}</h2>
      <p>{action || (picks?'Sign in to add these picks to your account.':'Keep your favorite venues, KJs and songs in one place.')}</p>
      <form onSubmit={submit} aria-busy={busy} method="post">
        <label htmlFor={id+'-email'}>Email address</label>
        <input id={id+'-email'} ref={input} name="email" type="email" inputMode="email" autoComplete="email"
          placeholder="you@example.com" autoCapitalize="none" spellCheck={false} required readOnly={busy}
          aria-describedby={id+'-note'} value={email} onChange={e=>{setEmail(e.currentTarget.value);setError('');}}/>
        {error && <p className="entry-error" role="alert">{error}</p>}
        <button className="entry-submit" type="submit" disabled={busy}>
          {busy?'Sending link…':'Email my sign-in link'}
          <span aria-hidden="true">{busy?'':'→'}</span>
        </button>
        <small id={id+'-note'}>No password. New here? The link creates a free account.</small>
      </form>
    </>}
    <div className="entry-foot">
      {close ? <button type="button" onClick={close}>Keep browsing</button> : <a href="/discover#lineup">Find karaoke</a>}
      <a href={help}>Get help</a>
    </div>
  </section>;
}

export function SignInSheet({destination,close}:{destination:string;close:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const dialog=ref.current!;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  return <dialog ref={ref} className="signin-sheet" aria-label="Sign in to My SingHUB"
    onCancel={close} onClick={e=>{if(e.target===e.currentTarget)close();}}>
    <EmailEntry destination={destination} close={close}/>
  </dialog>;
}
