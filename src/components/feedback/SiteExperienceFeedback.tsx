"use client";
import {usePathname} from "next/navigation";
import {useEffect,useRef,useState} from "react";
import {venueShareMessage} from "@/lib/venueShareMessage";
type Outcome="yes"|"partly"|"no";
type Standout="easy_to_use"|"schedule"|"venue_details"|"hosts"|"new_spot"|"hard_to_navigate"|"missing_venues"|"outdated_info"|"other";
const results:{id:Outcome;label:string}[]=[
 {id:"yes",label:"Yes"}, {id:"partly",label:"Almost"}, {id:"no",label:"Not yet"}
];
const tags:{id:Standout;label:string}[]=[
 {id:"easy_to_use",label:"Easy to use"},
 {id:"schedule",label:"Karaoke schedules"},
 {id:"new_spot",label:"Found a new spot"},
 {id:"venue_details",label:"Venue details"},
 {id:"hosts",label:"KJs & hosts"},
 {id:"missing_venues",label:"Missing venues"},
 {id:"outdated_info",label:"Incorrect info"},
 {id:"hard_to_navigate",label:"Hard to navigate"},
 {id:"other",label:"Something else"}
];
const cooldownKey="singhub:experience-feedback:cooldown";
const pagesKey="singhub:experience-feedback:venues";
const firstKey="singhub:experience-feedback:first";
const promptedKey="singhub:experience-feedback:prompted";
const DAY=86400000;
function allowed(path:string){return path==="/discover"||path==="/find-karaoke"||/^\/venues\/[a-z0-9-]+$/.test(path);}
export function SiteExperienceFeedback(){
 const path=usePathname()||"";
 const [visible,setVisible]=useState(false);
 const [opened,setOpened]=useState(false);
 const [auto,setAuto]=useState(false);
 const [rating,setRating]=useState(0);
 const [outcome,setOutcome]=useState<Outcome|null>(null);
 const [selected,setSelected]=useState<Standout[]>([]);
 const [comment,setComment]=useState("");
 const [permission,setPermission]=useState(false);
 const [alias,setAlias]=useState("");
 const [busy,setBusy]=useState(false);
 const [done,setDone]=useState(false);
 const [error,setError]=useState("");
 const [shareMessage,setShareMessage]=useState("");
 const [discovery,setDiscovery]=useState<{venueSlug:string;venueName:string}|null>(null);
 const [discoveryStatus,setDiscoveryStatus]=useState("");
 const closeRef=useRef<HTMLButtonElement>(null);
 const timerRef=useRef<ReturnType<typeof setTimeout>|null>(null);
 function suppress(days:number){
  try{localStorage.setItem(cooldownKey,String(Date.now()+days*DAY));sessionStorage.setItem(promptedKey,"yes");}catch{}
 }
 function close(){
  if(busy)return;
  setOpened(false);setAuto(false);suppress(done?180:45);
 }
 useEffect(()=>{
  if(!allowed(path)){queueMicrotask(()=>setVisible(false));return;}
  let visits:string[]=[];
  let first=Date.now();
  try{
   const parsed=JSON.parse(sessionStorage.getItem(pagesKey)||"[]");
   visits=Array.isArray(parsed)?parsed.filter((v):v is string=>typeof v==="string").slice(-20):[];
   if(path.startsWith("/venues/")&&!visits.includes(path)){
    visits.push(path);sessionStorage.setItem(pagesKey,JSON.stringify(visits));
   }
   first=Number(sessionStorage.getItem(firstKey)||"0");
   if(!first||first>Date.now()){first=Date.now();sessionStorage.setItem(firstKey,String(first));}
  }catch{}
  queueMicrotask(()=>setVisible(visits.length>0));
  let suppressed=false;
  try{suppressed=Number(localStorage.getItem(cooldownKey)||"0")>Date.now()||sessionStorage.getItem(promptedKey)==="yes";}catch{}
  if(visits.length<2||opened||suppressed)return;
  const delay=Math.max(9000,30000-(Date.now()-first));
  let attempts=0;
  function check(){
   if(document.visibilityState!=="visible"||document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')||document.activeElement?.matches("input,textarea,select")){
    if(attempts++<4)timerRef.current=setTimeout(check,20000);
    return;
   }
   try{sessionStorage.setItem(promptedKey,"yes");}catch{}
   setOpened(true);setAuto(true);
  }
  timerRef.current=setTimeout(check,delay);
  return()=>{if(timerRef.current)clearTimeout(timerRef.current);};
 },[path,opened]);
 useEffect(()=>{
  function onDirections(event:Event){
   const detail=(event as CustomEvent<{venueSlug?:string;venueName?:string}>).detail;
   if(!detail||typeof detail.venueSlug!=="string"||typeof detail.venueName!=="string")return;
   if(!/^[a-z0-9-]+$/.test(detail.venueSlug))return;
   setDiscovery({venueSlug:detail.venueSlug,venueName:detail.venueName});
   setDiscoveryStatus("");
  }
  window.addEventListener("singhub:venue-directions",onDirections);
  return()=>window.removeEventListener("singhub:venue-directions",onDirections);
 },[]);
 async function copyDiscovery(){
  if(!discovery)return;
  const payload=venueShareMessage(discovery.venueName,discovery.venueSlug,"discovered");
  try{await navigator.clipboard.writeText(payload.fullText);setDiscoveryStatus("Caption and link copied!");}
  catch{setDiscoveryStatus("Select this caption to copy: "+payload.fullText);}
 }
 async function shareDiscovery(){
  if(!discovery)return;
  const payload=venueShareMessage(discovery.venueName,discovery.venueSlug,"discovered");
  try{
   if(navigator.share){await navigator.share({title:discovery.venueName,text:payload.text,url:payload.url});setDiscovery(null);}
   else{await navigator.clipboard.writeText(payload.fullText);setDiscoveryStatus("Caption and link copied!");}
  }catch(e){if(e instanceof Error&&e.name==="AbortError")return;setDiscoveryStatus("Copy this: "+payload.fullText);}
 }
 useEffect(()=>{
  if(!opened)return;
  const overflow=document.body.style.overflow;
  document.body.style.overflow="hidden";
  closeRef.current?.focus();
  function key(e:KeyboardEvent){
   if(e.key==="Escape"){e.preventDefault();if(!busy)close();}
   if(e.key!=="Tab")return;
   const dialog=document.getElementById("singhub-site-feedback-dialog");
   const focusables=Array.from(dialog?.querySelectorAll<HTMLElement>('button:not([disabled]),textarea:not([disabled]),input:not([disabled])')||[]);
   if(!focusables.length)return;
   const first=focusables[0],last=focusables[focusables.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
  window.addEventListener("keydown",key);
  return()=>{document.body.style.overflow=overflow;window.removeEventListener("keydown",key);};
 // Dialog close handling responds to busy and done state.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[opened,busy,done]);
 function toggle(id:Standout){
  setSelected(prev=>prev.includes(id)?prev.filter(x=>x!==id):prev.length<3?[...prev,id]:prev);
 }
 async function submit(){
  if(!rating||!outcome||busy)return;
  const quotePermission=permission&&comment.trim().length>=15&&alias.trim().length>=2;
  if(permission&&!quotePermission){setError("To share your words publicly, add a comment and a name or nickname.");return;}
  setBusy(true);setError("");
  try{
   const response=await fetch("/api/site-feedback",{
    method:"POST",headers:{"Content-Type":"application/json"},cache:"no-store",
    body:JSON.stringify({
     rating,outcome,standouts:selected,comment:comment.trim(),sourcePath:path,
     quotePermission,publicName:quotePermission?alias.trim():undefined,website:""
    })
   });
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||"Could not save your feedback.");
   setDone(true);suppress(180);
  }catch(e){setError(e instanceof Error?e.message:"Could not save feedback.");}
  finally{setBusy(false);}
 }
 async function share(){
  const text="Looking for karaoke in San Diego? Check out SingHUB 🎤";
  const url="https://singhub.app";
  try{
   if(navigator.share){await navigator.share({title:"SingHUB",text,url});setShareMessage("Thanks for sharing SingHUB!");}
   else{await navigator.clipboard.writeText(text+" "+url);setShareMessage("Share text copied!");}
  }catch(e){
   if(e instanceof Error&&e.name==="AbortError")return;
   setShareMessage("Copy this: "+text+" "+url);
  }
 }
 if(!allowed(path)||!visible)return null;
 return <>
  {!opened&&discovery&&<aside aria-label="Share venue discovery" className="fixed bottom-40 right-3 z-[90] w-[min(340px,calc(100vw-24px))] rounded-xl border border-cyan-300/40 bg-[#102431] p-4 text-white shadow-2xl md:bottom-20 md:right-6">
   <div className="flex items-start justify-between gap-3"><strong className="text-sm">Found {discovery.venueName} on SingHUB?</strong><button type="button" aria-label="Dismiss share suggestion" onClick={()=>setDiscovery(null)} className="min-h-8 min-w-8 rounded-full border border-white/20">×</button></div>
   <p className="mt-2 text-xs text-slate-300">Want to tell a friend? Nothing is posted automatically.</p>
   <div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={()=>void shareDiscovery()} className="rounded-lg bg-fuchsia-500 px-4 py-2 text-xs font-bold">Share this find</button><button type="button" onClick={()=>void copyDiscovery()} className="rounded-lg border border-cyan-300/50 px-4 py-2 text-xs font-bold text-cyan-100">Copy caption</button></div>
   {discoveryStatus&&<p role="status" className="mt-2 break-words text-xs text-cyan-200">{discoveryStatus}</p>}
  </aside>}
  {!opened&&<button type="button" className="fixed bottom-24 right-3 z-[75] rounded-full border border-cyan-300/45 bg-[#0c1721] px-4 py-2 text-xs font-black text-cyan-100 shadow-xl shadow-black/40 transition hover:bg-[#19283a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-400 md:bottom-6 md:right-6" onClick={()=>{setOpened(true);setAuto(false);}}>
   {done?"Share SingHUB":"Give feedback"}
  </button>}
  {opened&&<div className="fixed inset-0 z-[220] flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm sm:items-center" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)close();}}>
   <section id="singhub-site-feedback-dialog" role="dialog" aria-modal="true" aria-labelledby="singhub-feedback-title" className="w-full max-w-[470px] max-h-[calc(100dvh-24px)] overflow-y-auto rounded-3xl border border-fuchsia-300/30 bg-[#101926] p-5 text-white shadow-[0_24px_100px_rgba(0,0,0,.7)] sm:p-7">
    <div className="flex items-start justify-between gap-4"><p className="text-xs font-black uppercase tracking-[.16em] text-cyan-300">Help shape SingHUB</p><button ref={closeRef} type="button" className="min-h-10 min-w-10 rounded-full border border-white/15 text-2xl text-slate-200" aria-label="Close feedback" onClick={close}>×</button></div>
    {done?<div role="status" className="mt-5 space-y-4">
     <h2 id="singhub-feedback-title" className="text-3xl font-black">Thanks for the feedback! 🎤</h2>
     <p className="text-sm leading-6 text-slate-200">Your answers help us improve SingHUB. No public review has been posted.</p>
     <button type="button" onClick={()=>void share()} className="w-full rounded-xl border border-cyan-300/45 bg-cyan-300/10 px-4 py-3 font-black text-cyan-100">Share SingHUB with a friend</button>
     {shareMessage&&<p role="status" className="break-words text-xs text-cyan-200">{shareMessage}</p>}
     <button type="button" onClick={close} className="w-full rounded-xl bg-fuchsia-500 px-4 py-3 font-black">Back to SingHUB</button>
    </div>:<>
     <h2 id="singhub-feedback-title" className="mt-3 text-[1.65rem] font-black leading-tight">How was your SingHUB experience?</h2>
     {auto&&<p className="mt-2 text-sm text-slate-300">Just a couple of taps. No account needed.</p>}
     <fieldset className="mt-4"><legend className="sr-only">Give SingHUB 1 to 5 stars</legend><div className="flex items-center justify-between gap-1">{[1,2,3,4,5].map(star=><button type="button" key={star} aria-label={star+" out of 5 stars"} aria-pressed={rating===star} onClick={()=>{setRating(star);setError("");}} className={`flex h-12 w-[19%] items-center justify-center rounded-lg text-[2rem] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300 ${star<=rating?"text-amber-300":"text-slate-500 hover:text-amber-200"}`}>★</button>)}</div></fieldset>
     {rating>0&&<div className="mt-5 space-y-4">
      <fieldset><legend className="mb-3 text-sm font-bold">{rating<=2?"What could we improve?":"What stood out?"} <span className="text-xs font-normal text-slate-400">(up to three)</span></legend>
       <div className="flex flex-wrap gap-2">{tags.map(tag=><button key={tag.id} type="button" aria-pressed={selected.includes(tag.id)} onClick={()=>toggle(tag.id)} className={`rounded-full border px-3 py-2 text-xs font-bold ${selected.includes(tag.id)?"border-cyan-300 bg-cyan-300/20 text-cyan-100":"border-white/20 text-slate-200"}`}>{tag.label}</button>)}</div>
      </fieldset>
      <fieldset><legend className="mb-2 text-sm font-bold">Did you find what you were looking for?</legend>
       <div className="grid grid-cols-3 gap-2">{results.map(item=><button type="button" key={item.id} aria-pressed={outcome===item.id} onClick={()=>{setOutcome(item.id);setError("");}} className={`min-h-11 rounded-xl border px-2 py-2 text-sm font-bold ${outcome===item.id?"border-fuchsia-300 bg-fuchsia-500/25":"border-white/20 bg-white/5"}`}>{item.label}</button>)}</div>
      </fieldset>
      <label htmlFor="singhub-feedback-note" className="block text-sm font-bold">Anything else? <span className="font-normal text-slate-400">(optional)</span></label>
      <textarea id="singhub-feedback-note" rows={2} maxLength={600} value={comment} onChange={e=>{setComment(e.target.value);if(e.target.value.trim().length<15)setPermission(false);}} placeholder="What worked, what didn't, or what's missing?" className="w-full rounded-xl border border-white/25 bg-slate-950 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"/>
      {comment.trim().length>=15&&<div className="rounded-xl border border-white/15 bg-white/5 p-3">
       <label className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-slate-200"><input type="checkbox" checked={permission} onChange={e=>setPermission(e.target.checked)} className="mt-1 h-4 w-4 accent-fuchsia-500"/><span>SingHUB may quote my written comment publicly, using the name or nickname I provide. <strong>Optional.</strong> Nothing is published automatically.</span></label>
       {permission&&<label className="mt-3 block text-xs font-bold">Name or nickname<input type="text" maxLength={50} value={alias} onChange={e=>setAlias(e.target.value)} placeholder="First name or karaoke alias" className="mt-2 w-full rounded-lg border border-white/20 bg-slate-950 p-3 text-sm text-white"/></label>}
      </div>}
      {error&&<p role="alert" className="text-sm text-amber-200">{error}</p>}
      <button type="button" disabled={busy||!outcome} onClick={()=>void submit()} className="min-h-[50px] w-full rounded-xl bg-fuchsia-500 px-4 py-3 font-black text-white disabled:opacity-60">{busy?"Sending…":"Send feedback"}</button>
      <p className="text-center text-xs leading-5 text-slate-400">Private unless you specifically allow us to quote your words.</p>
     </div>}
    </>}
   </section>
  </div>}
 </>;
}
