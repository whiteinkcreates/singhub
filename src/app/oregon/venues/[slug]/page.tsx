import type { Metadata } from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import data from "../../schedule.json";
import {OregonSingBoard} from "../../OregonSingBoard";

type Props={params:Promise<{slug:string}>};
type VenueDetails={description?:string;otherEvents?:string[];instagram?:string;hostInstagram?:string;hostSoundCloud?:string};
export function generateStaticParams(){return data.venues.map(v=>({slug:v.id}));}
export const dynamicParams=false;
export const revalidate=3600;
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params;const v=data.venues.find(v=>v.id===slug);if(!v)return {};
 return {title:v.name+" Karaoke | "+v.city+", Oregon | SingHUB",description:"Karaoke schedule and Christmas-week updates for "+v.name+" in "+v.city+", Oregon.",alternates:{canonical:"/oregon/venues/"+slug},robots:{index:false,follow:true}};
}
export default async function OregonVenue({params}:Props){
 const {slug}=await params;const v=data.venues.find(v=>v.id===slug);if(!v)notFound();
 const details = v as typeof v & VenueDetails;
 const events:((typeof data.holiday)[number]&{confirmedOn?:string})[]=data.holiday.filter(e=>e.venueId===slug);
 const holidayLabels:Record<string,string>={confirmed:"Direct holiday confirmation",advertised:"Dated announcement · check with venue",conflict:"Conflicting information · check with venue",cancelled:"Cancelled / closed"};
 const labels:Record<string,string>={venue:"Venue / host verified",organizer:"Organizer calendar",reported:"Reported · not verified",conflict:"Conflicting information"};
 return <main className="mx-auto max-w-3xl bg-slate-950 px-4 py-8 text-slate-100 sm:px-6">
  <Link href="/oregon" className="text-sm font-bold text-cyan-200 underline">← Central Oregon karaoke guide</Link>
  <header className="mt-5 rounded-2xl border border-slate-700 bg-slate-900 p-5"><p className="text-sm text-cyan-200">SingHUB · {v.city}, OR · Beta listing</p><h1 className="mt-2 text-4xl font-black text-white">{v.name}</h1><p className="mt-2 text-slate-300">{v.address}</p><p className="mt-2 text-sm text-slate-400">{v.kind}</p><div className="mt-4 flex flex-wrap gap-3"><a href="#pin-form" className="rounded-xl bg-cyan-300 px-4 py-3 font-bold text-slate-950">Confirm or update this listing</a><a data-analytics-event="oregon_venue_website_click" data-venue-slug={v.id} href={v.contact} target="_blank" rel="noreferrer" className="rounded-xl border border-slate-600 px-4 py-3">Venue website</a>{details.instagram && <a href={details.instagram} target="_blank" rel="noreferrer" className="rounded-xl border border-slate-600 px-4 py-3">Instagram</a>}</div></header>
  <section className="mt-5 rounded-2xl border border-slate-700 p-5"><h2 className="text-xl font-bold text-white">Regular karaoke</h2><p className="mt-2 font-bold text-cyan-200">{v.schedule}</p><p className="mt-2 text-slate-300">{v.host||"KJ: awaiting confirmation"}</p>{(details.hostInstagram||details.hostSoundCloud)&&<div className="mt-2 flex flex-wrap gap-4 text-sm text-cyan-200">{details.hostInstagram&&<a href={details.hostInstagram} target="_blank" rel="noreferrer" className="underline">KJ Instagram</a>}{details.hostSoundCloud&&<a href={details.hostSoundCloud} target="_blank" rel="noreferrer" className="underline">KJ SoundCloud</a>}</div>}<p className="mt-2 text-sm text-slate-400">{labels[v.evidence]} · <a href={v.source} target="_blank" rel="noreferrer" className="text-cyan-200 underline">Source</a></p></section>
  {details.description && <section className="mt-5 rounded-2xl border border-slate-700 p-5"><h2 className="text-xl font-bold text-white">About the venue</h2><p className="mt-2 text-slate-300">{details.description}</p></section>}
  {details.otherEvents?.length ? <section className="mt-5 rounded-2xl border border-slate-700 p-5"><h2 className="text-xl font-bold text-white">Other events</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-slate-300">{details.otherEvents.map(event=><li key={event}>{event}</li>)}</ul></section> : null}
  <section className="mt-5 rounded-2xl border border-amber-400/30 p-5"><h2 className="text-xl font-bold text-white">Christmas week · Dec 20–26, 2026</h2>{events.length?events.map(e=><article key={e.id} className="mt-3 border-t border-slate-700 pt-3"><p className={`font-bold ${e.status==="confirmed"?"text-emerald-200":e.status==="cancelled"?"text-rose-200":"text-amber-200"}`}>{holidayLabels[e.status]??"Unverified"}</p><p className="mt-1 text-slate-200">{e.date} · {e.time}</p>{e.confirmedOn&&["confirmed","cancelled"].includes(e.status)&&<p className="text-xs text-slate-400">Direct evidence reviewed {e.confirmedOn}</p>}<p className="mt-2 text-slate-300">{e.note}</p><a href={e.source} target="_blank" rel="noreferrer" className="text-cyan-200 underline">Source</a></article>):<p className="mt-2 text-slate-300">Waiting for holiday karaoke confirmation. Regular hours are not a holiday guarantee.</p>}</section>
  <div className="mt-6"><OregonSingBoard venueId={v.id}/></div>
 </main>;
}
