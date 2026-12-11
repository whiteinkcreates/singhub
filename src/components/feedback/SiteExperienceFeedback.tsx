"use client";
import {usePathname} from "next/navigation";
import {useEffect,useRef,useState} from "react";

type Outcome="yes"|"partly"|"no";
type Standout="easy_to_use"|"schedule"|"venue_details"|"hosts"|"missing_venues"|"outdated_info"|"other";
const answers:{id:Outcome;label:string;icon:string}[]=[
 {id:"yes",label:"Yep, found it!",icon:"✓"},
 {id:"partly",label:"Almost",icon:"◒"},
 {id:"no",label:"Not yet",icon:"?"}
];
const praise:{id:Standout;label:string}[]=[
 {id:"easy_to_use",label:"Easy to find karaoke"},
 {id:"schedule",label:"Schedules & times"},
 {id:"venue_details",label:"Venue details"},
 {id:"hosts",label:"KJs & hosts"},
 {id:"other",label:"Something else"}
];
const improve:{id:Standout;label:string}[]=[
 {id:"missing_venues",label:"Missing venues"},
 {id:"outdated_info",label:"Wrong times / details"},
 {id:"easy_to_use",label:"Hard to navigate"},
 {id:"other",label:"Something else"}
];
const cooldownKey="singhub:experience-feedback:cooldown";
const pagesKey="singhub:experience-feedback:venues";
const firstKey="singhub:experience-feedback:first";
const promptedKey="singhub:experience-feedback:prompted";
const DAY=86400000;
function isAllowedPage(path:string){return path==="/discover"||path==="/find-karaoke"||/^\/venues\/[a-z0-9-]+$/.test(path);}
export function SiteExperienceFeedback(){
 const path=usePathname()||"";
 const [visible,setVisible]=useState(false);
 const [offerPrompt,setOfferPrompt]=useState(false);
 const [opened,setOpened]=useState(false);
 const [answer,setAnswer]=useState<Outcome|null>(null);
 const [standout,setStandout]=useState<Standout|null>(null);
 const [comment,setComment]=useState("");
 const [permission,setPermission]=useState(false);
 const [name,setName]=useState("");
 const [busy,setBusy]=useState(false);
 const [done,setDone]=useState(false);
 const [error,setError]=useState("");
 const closeRef=useRef<HTMLButtonElement>(null);
 const timerRef=useRef<ReturnType<typeof setTimeout>|null>(null);
 function suppress(days:number){
  try{localStorage.setItem(cooldownKey,String(Date.now()+days*DAY));sessionStorage.setItem(promptedKey,"yes");}catch{}
 }
 function close(){
  if(busy)return;
  setOpened(false);setOfferPrompt(false);suppress(done?180:45);
 }
 useEffect(()=>{
  if(!isAllowedPage(path)){queueMicrotask(()=>{setVisible(false);setOfferPrompt(false);});return;}
  let suppressed=false;
  try{suppressed=Number(localStorage.getItem(cooldownKey)||"0")>Date.now();}catch{}
  if(suppressed){queueMicrotask(()=>{setVisible(false);setOfferPrompt(false);});return;}
  let venues:string[]=[];
  let first=Date.now();
  try{
   const raw=sessionStorage.getItem(pagesKey);
   const parsed=raw?JSON.parse(raw):[];
   venues=Array.isArray(parsed)?parsed.filter((s):s is string=>typeof s==="string").slice(-20):[];
   if(path.startsWith("/venues/")&&!venues.includes(path)){
    venues.push(path);sessionStorage.setItem(pagesKey,JSON.stringify(venues));
   }
   first=Number(sessionStorage.getItem(firstKey)||"0");
   if(!first||first>Date.now()){first=Date.now();sessionStorage.setItem(firstKey,String(first));}
  }catch{}
  queueMicrotask(()=>setVisible(venues.length>0));
  if(venues.length<2||opened)return;
  let already=false;
  try{already=sessionStorage.getItem(promptedKey)==="yes";}catch{}
  if(already)return;
  const delay=Math.max(9000,30000-(Date.now()-first));
  let attempts=0;
  function check(){
   if(document.visibilityState!=="visible"||document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')||document.activeElement?.matches("input,textarea,select")){
    if(attempts++<4)timerRef.current=setTimeout(check,20000);
    return;
   }
   try{sessionStorage.setItem(promptedKey,"yes");}catch{}
   setOpened(true);setOfferPrompt(true);
  }
  timerRef.current=setTimeout(check,delay);
  return()=>{if(timerRef.current)clearTimeout(timerRef.current);};
 },[path,opened]);
 useEffect(()=>{
  if(!opened)return;
  const prior=document.body.style.overflow;
  document.body.style.overflow="hidden";
  closeRef.current?.focus();
  const key=(e:KeyboardEvent)=>{if(e.key==="Escape"&&!busy)close();};
  window.addEventListener("keydown",key);
  return()=>{document.body.style.overflow=prior;window.removeEventListener("keydown",key);};
 // close() intentionally follows current state, effect reattaches when busy/done updates.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[opened,busy,done]);
 async function submit(){
  if(!answer||busy)return;
  const quotePermission=permission&&answer!=="no"&&comment.trim().length>=15&&name.trim().length>=2;
  if(permission&&!quotePermission){setError("For a public quote, add a short comment and a name or alias.");return;}
  setBusy(true);setError("");
  try{
   const response=await fetch("/api/site-feedback",{
    method:"POST",headers:{"Content-Type":"application/json"},cache:"no-store",
    body:JSON.stringify({outcome:answer,standout,comment:comment.trim(),sourcePath:path,
     quotePermission,publicName:quotePermission?name.trim():undefined,website:""})
   });
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||"Could not send feedback.");
   setDone(true);suppress(180);
  }catch(e){setError(e instanceof Error?e.message:"Could not send feedback.");}
  finally{setBusy(false);}
 }
 if(!isAllowedPage(path)||!visible)return null;
 return <>
  {!opened&&<button type="button" className="fixed bottom-24 right-3 z-[75] rounded-full border border-cyan-300/45 bg-[#0c1721] px-4 py-2 text-xs font-black text-cyan-100 shadow-xl shadow-black/40 transition hover:bg-[#19283a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-400 md:bottom-6 md:right-6" onClick={()=>{setOpened(true);setOfferPrompt(false);}}>How was SingHUB?</button>}
  {opened&&<div className="fixed inset-0 z-[220] flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm sm:items-center" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)close();}}>
   <section role="dialog" aria-modal="true" aria-labelledby="singhub-feedback-title" className="w-full max-w-[470px] max-h-[calc(100dvh-24px)] overflow-y-auto rounded-3xl border border-fuchsia-300/30 bg-[#101926] p-5 text-white shadow-[0_24px_100px_rgba(0,0,0,.7)] sm:p-7">
    <div className="flex items-start justify-between gap-4"><p className="text-xs font-black uppercase tracking-[.16em] text-cyan-300">Help shape SingHUB</p><button ref={closeRef} type="button" className="min-h-10 min-w-10 rounded-full border border-white/15 text-2xl text-slate-200" aria-label="Close feedback" onClick={close}>×</button></div>
    {done?<div role="status" className="mt-5 space-y-4"><h2 id="singhub-feedback-title" className="text-3xl font-black">You rock. Thanks!</h2><p className="text-sm leading-6 text-slate-200">Your feedback is with the SingHUB team. It helps us make karaoke easier to find.</p><button type="button" onClick={close} className="w-full rounded-xl bg-fuchsia-500 px-4 py-3 font-black">Back to SingHUB</button></div>:
    <>
     <h2 id="singhub-feedback-title" className="mt-3 text-[1.65rem] font-black leading-tight">Did you find what you were looking for?</h2>
     {offerPrompt&&<p className="mt-2 text-sm text-slate-300">Two quick taps. No account needed.</p>}
     <div className="mt-5 grid gap-2 sm:grid-cols-3" role="group" aria-label="Did you find what you were looking for?">{answers.map(option=><button type="button" key={option.id} aria-pressed={answer===option.id} onClick={()=>{setAnswer(option.id);setStandout(null);setPermission(false);setError("");}} className={`min-h-[52px] rounded-xl border px-3 py-3 text-sm font-black transition ${answer===option.id?"border-fuchsia-300 bg-fuchsia-500/25 text-white":"border-white/20 bg-white/5 text-slate-100 hover:bg-white/10"}`}><span aria-hidden="true">{option.icon} </span>{option.label}</button>)}</div>
     {answer&&<div className="mt-6 space-y-4">
      <fieldset><legend className="mb-3 text-sm font-bold">{answer==="yes"?"What stood out?":answer==="partly"?"What helped, or what was missing?":"What should we improve?"}</legend><div className="flex flex-wrap gap-2">{(answer==="no"?improve:answer==="partly"?[...praise.slice(0,4),...improve.slice(0,2),praise[4]]:praise).map(item=><button key={item.id} type="button" aria-pressed={standout===item.id} onClick={()=>setStandout(item.id)} className={`rounded-full border px-3 py-2 text-xs font-bold ${standout===item.id?"border-cyan-300 bg-cyan-300/20 text-cyan-100":"border-white/20 text-slate-200"}`}>{item.label}</button>)}</div></fieldset>
      <label className="block text-sm font-bold" htmlFor="singhub-feedback-note">Anything you want us to know? <span className="font-normal text-slate-400">(optional)</span></label>
      <textarea id="singhub-feedback-note" rows={2} maxLength={600} value={comment} onChange={e=>{setComment(e.target.value);if(e.target.value.trim().length<15)setPermission(false);}} placeholder={answer==="no"?"What were you trying to find?":"What worked, what didn't, or what would make it better?"} className="w-full rounded-xl border border-white/25 bg-slate-950 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-300 focus:outline-none"/>
      {answer!=="no"&&comment.trim().length>=15&&<div className="rounded-xl border border-white/15 bg-white/5 p-3"><label className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-slate-200"><input type="checkbox" checked={permission} onChange={e=>setPermission(e.target.checked)} className="mt-1 h-4 w-4 accent-fuchsia-500"/><span>SingHUB may quote these exact words publicly, using the name or nickname I provide. <strong>Optional.</strong> Nothing is published automatically.</span></label>{permission&&<label className="mt-3 block text-xs font-bold">Name or nickname to show<input type="text" maxLength={50} value={name} onChange={e=>setName(e.target.value)} placeholder="First name or karaoke alias" className="mt-2 w-full rounded-lg border border-white/20 bg-slate-950 p-3 text-sm text-white"/></label>}</div>}
      <div className="absolute -left-[9999px]" aria-hidden="true"><label>Leave empty<input type="text" name="website" autoComplete="off" tabIndex={-1}/></label></div>
      {error&&<p role="alert" className="text-sm text-amber-200">{error}</p>}
      <button type="button" disabled={busy} onClick={()=>void submit()} className="min-h-[50px] w-full rounded-xl bg-fuchsia-500 px-4 py-3 font-black text-white disabled:opacity-60">{busy?"Sending…":"Send feedback"}</button>
      <p className="text-center text-xs leading-5 text-slate-400">Private feedback unless you explicitly opt in to a public quote.</p>
     </div>}
    </>}
   </section>
  </div>}
 </>;
}
