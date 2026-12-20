import Image from "next/image";
import Link from "next/link";
import data from "./schedule.json";
import pinned from "./pins.json";
import { OregonPinForm } from "./OregonPinForm";

type Pin = {id:string;venueId:string;title:string;date:string;type:string;time?:string;host?:string;detail:string;source:string;reviewedOn:string;imageUrl?:string;imageWidth?:number;imageHeight?:number};
const pins:Pin[]=pinned;
const today=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
export function OregonSingBoard({venueId}:{venueId?:string}) {
 const active=pins.filter(p=>p.date>=today()&&(!venueId||p.venueId===venueId)).sort((a,b)=>a.date.localeCompare(b.date));
 return <section id="singboard" className="scroll-mt-6 rounded-2xl border border-fuchsia-400/35 bg-slate-900 p-5 sm:p-7" aria-labelledby="oregon-board-heading">
  <div className="flex flex-wrap items-center justify-between gap-3">
   <div><p className="text-xs font-bold uppercase tracking-widest text-fuchsia-300">Central Oregon</p><h2 id="oregon-board-heading" className="mt-1 text-3xl font-black text-white">SingBOARD</h2></div>
   <a href="#pin-form" className="rounded-xl bg-fuchsia-300 px-4 py-3 font-bold text-slate-950">Pin an update</a>
  </div>
  <p className="mt-2 text-slate-300">Special karaoke, holiday changes, guest KJs and singer-focused events. Send a flyer link or a quick note. SingHUB checks submissions before they appear here.</p>
  <div className="mt-5 grid gap-3 sm:grid-cols-2">
   {active.map(p=><article key={p.id} className="rounded-xl border border-slate-700 bg-slate-950 p-4"><p className="text-sm font-semibold text-fuchsia-200">{p.type} · {p.date}</p><h3 className="mt-1 text-xl font-bold text-white">{p.title}</h3><p className="mt-1 text-slate-300">{data.venues.find(v=>v.id===p.venueId)?.name}{p.time?" · "+p.time:""}{p.host?" · "+p.host:""}</p>{p.imageUrl && p.imageWidth && p.imageHeight ? <a href={p.imageUrl} target="_blank" rel="noreferrer" className="mt-3 block"><Image src={p.imageUrl} alt={`${p.title} event flyer`} width={p.imageWidth} height={p.imageHeight} sizes="(max-width: 640px) 90vw, 460px" className="h-auto w-full rounded-lg object-contain" /></a> : null}<p className="mt-2 text-slate-300">{p.detail}</p><Link href={`/oregon/venues/${p.venueId}`} className="mt-3 mr-4 inline-block text-cyan-200 underline">Venue profile</Link><a href={p.source} target="_blank" rel="noreferrer" className="mt-3 inline-block text-cyan-200 underline">Source</a><p className="mt-2 text-xs text-slate-400">Reviewed {p.reviewedOn}</p></article>)}
   {!active.length&&<p className="rounded-xl border border-dashed border-slate-700 p-4 text-sm text-slate-300 sm:col-span-2">No reviewed pins yet. Have something to share? Send it below.</p>}
  </div>
  <OregonPinForm venueId={venueId} venues={data.venues.map(v=>({id:v.id,name:v.name,city:v.city}))}/>
 </section>
}
