import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import data from "./schedule.json";
import { OregonSingBoard } from "./OregonSingBoard";
import { OregonVenueExplorer } from "./OregonVenueExplorer";
import { OregonDayShare } from "./OregonDayShare";
import { PositionedImage } from "@/components/media/PositionedImage";
import { SITE_OREGON_HERO_KEY } from "@/lib/hostMedia";
import { getHostMediaSettings } from "@/lib/hostMedia.server";

export const revalidate = 3600;
const seasonalTitle = "Karaoke in Bend & Central Oregon | Christmas 2026 & Weekly Schedule | SingHUB";
const seasonalDescription = "Find karaoke in Bend, Redmond, Sisters and La Pine, Oregon. Check Christmas week December 20–26, 2026 announcements, weekly karaoke nights, private rooms and source updates.";
const regularTitle = "Karaoke in Bend & Central Oregon | Weekly Schedule & Map | SingHUB";
const regularDescription = "Find karaoke in Bend, Redmond, Sisters and La Pine, Oregon. Explore regular karaoke nights, venue maps, private karaoke rooms and source-backed updates.";
export function generateMetadata(): Metadata {
  const archived = localDate() > data.holidayEnd;
  const title = archived ? regularTitle : seasonalTitle;
  const description = archived ? regularDescription : seasonalDescription;
  // Use the canonical OG asset; the seasonal art is a separate editable hero.
  return {
    title, description, alternates: { canonical: "/oregon" },
    robots: { index: true, follow: true },
    twitter: { card: "summary_large_image", title, description, images: ["/images/og/singhub-og.png"] },
    openGraph: { title, description, url: "/oregon", type: "website", siteName: "SingHUB", images: [{ url: "/images/og/singhub-og.png", width: 1200, height: 630, alt: "SingHUB" }] },
  };
}
type Venue = (typeof data.venues)[number];
type HolidayEntry = (typeof data.holiday)[number] & {confirmedOn?:string;confirmation?:string};
const statusLabels: Record<string, {label: string; style: string}> = {
  confirmed: { label: "Confirmed", style: "border-emerald-400/40 bg-emerald-400/10 text-emerald-200" },
  advertised: { label: "Advertised", style: "border-cyan-400/40 bg-cyan-400/10 text-cyan-200" },
  conflict: { label: "Conflicting information", style: "border-amber-400/40 bg-amber-400/10 text-amber-200" },
  cancelled: { label: "Cancelled / closed", style: "border-rose-400/40 bg-rose-400/10 text-rose-200" },
  venue: { label: "Venue / host published", style: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200" },
  organizer: { label: "Organizer calendar", style: "border-cyan-400/40 bg-cyan-400/10 text-cyan-200" },
  reported: { label: "Reported · not yet verified", style: "border-amber-400/40 bg-amber-400/10 text-amber-200" },
};
const venueMap = new Map(data.venues.map(venue => [venue.id, venue]));
const dates = Array.from({length: 7}, (_, i) => `2026-12-${20+i}`);
const formatDate = (value: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(new Date(value + "T12:00:00Z"));
const localDate = () => {
  const parts = new Intl.DateTimeFormat("en-US", {timeZone: "America/Los_Angeles", year:"numeric", month:"2-digit", day:"2-digit"}).formatToParts(new Date());
  const get = (type: string) => parts.find(p => p.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
};
function Status({status}:{status:string}) {
  const item = statusLabels[status];
  return <span className={`inline-flex w-fit rounded-full border px-2.5 py-1 text-xs font-bold ${item.style}`}>{item.label}</span>;
}
const button = "inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-700 px-3 py-2.5 text-sm font-semibold text-slate-100 hover:border-cyan-300 hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300";
const primary = "inline-flex min-h-11 items-center justify-center rounded-xl bg-cyan-300 px-4 py-2.5 font-bold text-slate-950 hover:bg-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300";
function Directions({venue}:{venue:Venue}) {
  return <a className="text-sm font-semibold text-cyan-200 hover:underline focus-visible:outline-2 focus-visible:outline-cyan-300" data-analytics-event="oregon_directions_click" data-venue-slug={venue.id} href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue.name + " " + venue.address)}`} target="_blank" rel="noreferrer">Directions ↗</a>;
}
const isShow = (event:HolidayEntry) => event.status==="confirmed" || event.status==="advertised";
function HolidayCard({entry}:{entry:HolidayEntry}) {
  const venue = venueMap.get(entry.venueId);
  if (!venue) return null;
  return <article className="flex flex-col gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
    <div className="min-w-0">
      <h4 className="text-lg font-bold text-white"><Link href={`/oregon/venues/${venue.id}`} className="hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-cyan-300">{venue.name} <span aria-hidden="true" className="text-sm text-cyan-200">↗</span></Link></h4>
      <p className="text-sm text-slate-400">{venue.city}{venue.host?" · "+venue.host:""}</p>
      <p className="mt-1 font-semibold text-cyan-200">{entry.time}</p>
      <details className="mt-1 text-sm text-slate-400"><summary className="cursor-pointer hover:text-slate-200">Schedule details</summary><p className="mt-2">{entry.note}</p>{entry.confirmedOn && <p className="mt-1 text-xs">Direct evidence reviewed {formatDate(entry.confirmedOn,{month:"short",day:"numeric"})}</p>}<a href={entry.source} target="_blank" rel="noreferrer" className="mt-2 inline-block text-cyan-200 underline">Source</a></details>
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end"><Status status={entry.status}/><Directions venue={venue}/></div>
  </article>;
}
function HolidayDay({date,today}:{date:string;today:string}) {
  const events = data.holiday.filter(event => event.date === date && isShow(event)).sort((a,b)=>Number(b.status==="confirmed")-Number(a.status==="confirmed"));
  const isToday=date===today;
  return <section id={`day-${date}`} className={`scroll-mt-6 rounded-2xl border p-3 sm:p-4 ${isToday?"border-cyan-400/60 bg-cyan-400/5":"border-slate-800 bg-slate-950"}`} aria-labelledby={`heading-${date}`}>
    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2"><h3 id={`heading-${date}`} className="text-lg font-bold text-white">{isToday?"Sing tonight · ":""}{formatDate(date,{weekday:"long",month:"short",day:"numeric"})}{date.endsWith("-24") ? " · Christmas Eve" : date.endsWith("-25") ? " · Christmas Day" : ""}</h3>{events.length>0 && <span className="text-xs font-medium text-slate-400">{events.length} {events.length===1?"show":"shows"}</span>}</div>
    {events.length ? <div className="space-y-2">{events.map(entry => <HolidayCard key={entry.id} entry={entry}/>)}</div> : <p className="text-sm text-slate-400">No dated karaoke announcement yet. Check regular schedules and call ahead.</p>}
    {events.length>0 && <details className="mt-2 text-xs text-slate-400"><summary className="cursor-pointer py-1 hover:text-slate-200">Share this lineup</summary><OregonDayShare date={date} rows={events.flatMap(e=>{const v=venueMap.get(e.venueId);return v?[{venue:v.name,city:v.city,time:e.time,status:e.status,note:e.note}]:[];})}/></details>}
  </section>;
}
function Holiday({archived,today}:{archived:boolean;today:string}) {
  const upcoming = archived ? dates : dates.filter(date=>date>=today);
  const past = archived ? [] : dates.filter(date=>date<today);
  const changes = data.holiday.filter(event=>!isShow(event));
  return <section id="christmas" className="scroll-mt-6" aria-labelledby="christmas-heading">
    <div id="christmas-hero" className="mb-5 overflow-hidden rounded-2xl border border-slate-800">
      <Image src="/images/oregon/christmas-santa-flyover.webp" alt="Santa flying over snowy Central Oregon with glowing karaoke location pins" width={1536} height={864} sizes="(max-width: 1024px) 100vw, 1024px" className="block h-auto w-full" />
    </div>
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><h2 id="christmas-heading" className="text-3xl font-black text-white sm:text-4xl">{archived ? "Christmas 2026 archive" : "Christmas week karaoke"}</h2>
      <p className="mt-1 text-sm text-slate-400">Dec 20–26, 2026 · Pacific time</p></div>
      <a href="#regular" className="text-sm font-semibold text-cyan-200 hover:underline">Explore all venues ↓</a>
    </div>
    <p className="mt-2 text-sm leading-relaxed text-slate-300">Confirmed and advertised karaoke only. Normal weekly hours do not guarantee Christmas week karaoke. Check with the venue before traveling.</p>
    <nav aria-label="Christmas week dates" className="mt-4 flex flex-wrap gap-2">
      {upcoming.map(date => <a key={date} href={`#day-${date}`} className={`rounded-lg border px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-cyan-300 ${date===today?"border-cyan-300 bg-cyan-300/15 text-cyan-100":"border-slate-700 text-slate-200 hover:border-cyan-300"}`}>{formatDate(date,{weekday:"short",day:"numeric"})}</a>)}
    </nav>
    <div className="mt-4 space-y-3">{upcoming.map(date=><HolidayDay key={date} date={date} today={today}/>)}</div>
    {past.length>0 && <details className="mt-3 rounded-xl border border-slate-800 p-3"><summary className="cursor-pointer text-sm font-semibold text-slate-300">Earlier this week</summary><div className="mt-3 space-y-3">{past.map(date=><HolidayDay key={date} date={date} today={today}/>)}</div></details>}
    {changes.length>0 && <details id="holiday-changes" className="mt-3 rounded-xl border border-slate-800 p-3"><summary className="cursor-pointer text-sm font-semibold text-slate-300">Holiday changes &amp; cancellations</summary><div className="mt-3 divide-y divide-slate-800">{changes.map(entry=>{const venue=venueMap.get(entry.venueId);return venue?<div key={entry.id} className="py-3 text-sm"><p className="font-semibold text-white">{formatDate(entry.date,{weekday:"short",month:"short",day:"numeric"})} · <Link href={`/oregon/venues/${venue.id}`} className="text-cyan-200 hover:underline">{venue.name}</Link></p><p className="mt-1 text-slate-300">{statusLabels[entry.status]?.label} · {entry.time}</p><p className="mt-1 text-slate-400">{entry.note} <a href={entry.source} target="_blank" rel="noreferrer" className="text-cyan-200 underline">Source</a></p></div>:null;})}</div></details>}
  </section>;
}
function Regular() {
  const cities = [...new Set(data.venues.map(venue => venue.city))];
  return <section id="regular" className="scroll-mt-6" aria-labelledby="regular-heading">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-cyan-300">Central Oregon</p>
      <h2 id="regular-heading" className="mt-1 text-3xl font-black text-white sm:text-4xl">Explore Central Oregon</h2>
      <p className="mt-2 max-w-2xl text-slate-300">Find a karaoke spot near you, browse regular nights or switch to the map.</p>
      </div><a href="#christmas" className={button}>Christmas week ↑</a></div>
    <p className="mt-2 text-sm text-slate-400">Regular weekly schedules; holiday changes may apply.</p>
    <OregonVenueExplorer venues={data.venues} holiday={data.holiday}>
    <nav aria-label="Central Oregon towns" className="mt-4 flex flex-wrap gap-2">{cities.map(city => <a key={city} href={`#city-${city.toLowerCase().replaceAll(" ","-")}`} className={button}>{city}</a>)}</nav>
    <div className="mt-6 space-y-7">{cities.map(city => <section key={city} id={`city-${city.toLowerCase().replaceAll(" ","-")}`} className="scroll-mt-6">
      <h3 className="mb-3 text-xl font-bold text-white">Karaoke in {city}, Oregon</h3>
      <div className="grid gap-3 sm:grid-cols-2">{data.venues.filter(venue => venue.city === city).map(venue =>
        <article key={venue.id} id={venue.id} className="scroll-mt-6 rounded-2xl border border-slate-700/80 bg-slate-900 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><Status status={venue.evidence}/><span className="text-sm text-slate-400">{venue.kind}</span></div>
          <h4 className="mt-3 text-xl font-bold text-white"><Link href={`/oregon/venues/${venue.id}`} className="hover:text-cyan-200 underline decoration-slate-600 underline-offset-4">{venue.name}</Link></h4>
          <p className="mt-1 font-semibold text-cyan-200">{venue.schedule}</p>
          {venue.host && <p className="mt-1 text-sm text-slate-300">{venue.host}</p>}
          <p className="mt-2 text-sm text-slate-400">{venue.address}</p>
          <div className="mt-3 flex items-center gap-4"><Link className="text-sm font-semibold text-cyan-200 hover:underline" href={`/oregon/venues/${venue.id}`}>Venue profile →</Link><Directions venue={venue}/></div>
        </article>)}</div>
    </section>)}</div>
    </OregonVenueExplorer>
  </section>;
}

export default async function OregonPage() {
  const hero = await getHostMediaSettings(SITE_OREGON_HERO_KEY).catch(() => null);
  const today = localDate();
  const archived = today > data.holidayEnd;
  const description = archived ? regularDescription : seasonalDescription;
  const structured = {"@context":"https://schema.org","@type":"CollectionPage",name:"Karaoke in Bend and Central Oregon",url:"https://singhub.app/oregon",description,dateModified:data.updated,inLanguage:"en-US",publisher:{"@type":"Organization",name:"SingHUB",url:"https://singhub.app"},about:{"@type":"Place",name:"Central Oregon, United States"},mainEntity:{"@type":"ItemList",itemListElement:data.venues.map((v,i)=>({"@type":"ListItem",position:i+1,name:v.name,url:"https://singhub.app/oregon#"+v.id}))}};
  return <main data-scroll-page="oregon" className="w-full bg-slate-950 text-slate-100">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,"\\u003c")}}/>
    <header className="oregon-header">
      <Link href="/" aria-label="SingHUB San Diego edition"><Image src="/images/singhub-v2/singhub-wordmark.png" alt="SingHUB" width={128} height={52} className="h-auto w-32"/></Link>
      <a href="#singboard" className={button}>Pin an update</a>
    </header>
    <section id="oregon-hero" data-page-hero data-oregon-default-art={!hero?.heroUrl ? "" : undefined} aria-labelledby="oregon-hero-title">
      <picture className="oregon-hero-art">
        <PositionedImage src={hero?.heroUrl || "/images/oregon/karaoke-alley-mic.webp"} alt={hero?.heroAlt || ""} aria-hidden={!hero?.heroAlt || undefined} placement={hero?.heroPlacement} position={hero?.heroPosition || (hero?.heroUrl ? "center" : "center top")} fetchPriority="high" className="h-full w-full object-cover" />
      </picture>
      <div aria-hidden="true" className="oregon-hero-shade"/>
      <div className="oregon-hero-copy">
        <p className="text-xs font-black uppercase tracking-widest text-cyan-300">Central Oregon</p>
        <h1 id="oregon-hero-title" className="mt-3 text-4xl font-black leading-tight tracking-tight text-white sm:text-6xl">Find karaoke in Bend, Oregon.</h1>
        <div className="mt-5 flex flex-wrap gap-3"><a className={primary} href={archived?"#regular":"#christmas"}>{archived?"Explore karaoke":"Find karaoke tonight"}</a><a className={button+" bg-slate-950/55"} href={archived?"#christmas":"#regular"}>{archived?"Christmas 2026 archive":"All venues & map"}</a></div>
      </div>
    </section>
    <div id="oregon-sheet" data-page-surface>
      <div className="mx-auto max-w-5xl">
        <div className="space-y-10">{archived?<><Regular/><OregonSingBoard/><Holiday archived today={today}/></>:<><Holiday archived={false} today={today}/><Regular/><OregonSingBoard/></>}</div>
        <p className="mt-6 text-xs text-slate-400">Listings updated <time dateTime={data.updated}>{formatDate(data.updated,{month:"long",day:"numeric",year:"numeric"})}</time> · Central Oregon beta</p>
    <section className="mt-10 rounded-2xl border border-fuchsia-400/25 bg-slate-950 p-5 sm:p-7" aria-labelledby="help-heading">
      <h2 id="help-heading" className="text-2xl font-black text-white">Venue or karaoke host in Central Oregon?</h2>
      <p className="mt-2 max-w-2xl text-slate-300">Missing a spot, hosting a night or spotted a schedule change? Send a quick update. We review submissions before adding them.</p>
      <a className={primary+" mt-4"} href="#pin-form">Send a quick update</a>
    </section>
    <footer className="mt-8 border-t border-slate-700 pt-5 text-sm text-slate-400">SingHUB · Central Oregon beta <span className="px-2">·</span><Link href="/" className="text-cyan-200 underline">San Diego edition</Link></footer>
      </div>
    </div>
  </main>;
}
