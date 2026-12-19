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
  confirmed: { label: "Direct holiday confirmation", style: "border-emerald-400/40 bg-emerald-400/10 text-emerald-200" },
  advertised: { label: "Dated announcement", style: "border-cyan-400/40 bg-cyan-400/10 text-cyan-200" },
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
function VenueLinks({venue,source}:{venue:Venue;source?:string}) {
  return <div className="mt-4 flex flex-wrap gap-2">
    <a className={button} href={source || venue.source} target="_blank" rel="noreferrer">Source ↗</a>
    <a className={button} data-analytics-event="oregon_directions_click" data-venue-slug={venue.id} href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue.name + " " + venue.address)}`} target="_blank" rel="noreferrer">Directions ↗</a>
    <a className={button} data-analytics-event="oregon_venue_website_click" data-venue-slug={venue.id} href={venue.contact} target="_blank" rel="noreferrer">Venue ↗</a>
    <a className={button} href={`/oregon/venues/${venue.id}#pin-form`} data-analytics-event="oregon_update_open" data-venue-slug={venue.id}>Send update</a>
  </div>;
}
function HolidayCard({entry}:{entry:HolidayEntry}) {
  const venue = venueMap.get(entry.venueId);
  if (!venue) return null;
  return <article className="rounded-2xl border border-slate-700/80 bg-slate-900 p-4 sm:p-5">
    <div className="flex flex-wrap items-center justify-between gap-2"><Status status={entry.status}/><span className="text-sm font-semibold text-slate-400">{venue.city}, OR</span></div>
    <h4 className="mt-3 text-xl font-bold text-white">{venue.name}</h4>
    <p className="mt-1 text-base font-semibold text-cyan-200">{entry.time}</p>
    {venue.host && <p className="mt-1 text-sm text-slate-300">{venue.host}</p>}
    <p className="mt-2 text-sm leading-relaxed text-slate-300">{entry.note}</p>
    {entry.confirmedOn && ["confirmed","cancelled"].includes(entry.status) && <p className="mt-2 text-xs font-semibold text-emerald-200">Direct evidence reviewed {formatDate(entry.confirmedOn,{month:"short",day:"numeric",year:"numeric"})}</p>}
    <p className="mt-2 text-sm text-slate-400">{venue.address}</p>
    <VenueLinks venue={venue} source={entry.source}/>
  </article>;
}
function Holiday({archived}:{archived:boolean}) {
  const advertised = data.holiday.filter(item => item.status === "advertised").length;
  const confirmed = data.holiday.filter(item => item.status === "confirmed").length;
  return <section id="christmas" className="scroll-mt-6" aria-labelledby="christmas-heading">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-xs font-bold uppercase tracking-widest text-cyan-300">{archived ? "2026 archive" : "Holiday watch"}</p>
        <h2 id="christmas-heading" className="mt-1 text-3xl font-black text-white sm:text-4xl">Christmas week karaoke</h2>
        <p className="mt-2 text-slate-300">Sunday, December 20 through Saturday, December 26, 2026 · Pacific time</p></div>
      <a href="#regular" className={button}>Regular schedules ↓</a>
    </div>
    <Image src="/images/oregon/christmas-santa-flyover.webp" alt="Santa flying over snowy Central Oregon with glowing karaoke location pins" width={1536} height={864} sizes="(max-width: 768px) 100vw, 1024px" className="mt-5 h-auto w-full rounded-2xl border border-slate-700" />
    <div className="mt-5 grid grid-cols-2 gap-3">
      <div className="rounded-xl border border-cyan-400/25 bg-cyan-400/5 p-4"><strong className="block text-3xl text-cyan-200">{advertised}</strong><span className="text-sm text-slate-300">Dated announcements</span></div>
      <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/5 p-4"><strong className="block text-3xl text-emerald-200">{confirmed}</strong><span className="text-sm text-slate-300">Direct holiday confirmations</span></div>
    </div>
    <p className="mt-4 rounded-xl border border-amber-400/30 bg-amber-400/5 p-4 text-sm leading-relaxed text-amber-100"><strong>Holiday beta.</strong> Schedules can change quickly. A dated announcement is not direct holiday confirmation. Normal weekly hours do not guarantee Christmas week karaoke. Contact the venue before traveling.</p>
    <nav aria-label="Christmas week dates" className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7">
      {dates.map(date => <a key={date} href={`#day-${date}`} className="flex min-h-14 flex-col items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-center text-sm hover:border-cyan-300 focus-visible:outline-2 focus-visible:outline-cyan-300">
        <span className="text-slate-400">{formatDate(date,{weekday:"short"})}</span><strong className="text-xl text-white">{date.slice(-2)}</strong>
      </a>)}
    </nav>
    <div className="mt-6 space-y-5">
      {dates.map(date => {
        const events = data.holiday.filter(event => event.date === date);
        return <section id={`day-${date}`} key={date} className="scroll-mt-6" aria-labelledby={`heading-${date}`}>
          <h3 id={`heading-${date}`} className="mb-2 text-lg font-bold text-white">{formatDate(date,{weekday:"long",month:"short",day:"numeric"})}{date.endsWith("-24") ? " · Christmas Eve" : date.endsWith("-25") ? " · Christmas Day" : ""}</h3>
          {events.length ? <div className="grid gap-3 sm:grid-cols-2">{events.map(entry => <HolidayCard key={entry.id} entry={entry}/>)}</div> : <p className="rounded-xl border border-dashed border-slate-700 px-4 py-3 text-sm text-slate-400">No holiday-specific karaoke announcement verified for this date yet. This does not mean venues are closed.</p>}
          {events.length>0 && <OregonDayShare date={date} rows={events.flatMap(e=>{const v=venueMap.get(e.venueId);return v?[{venue:v.name,city:v.city,time:e.time,status:e.status,note:e.note}]:[];})}/>}
        </section>;
      })}
    </div>
  </section>;
}
function Regular() {
  const cities = [...new Set(data.venues.map(venue => venue.city))];
  return <section id="regular" className="scroll-mt-6" aria-labelledby="regular-heading">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-cyan-300">Year-round directory · beta</p>
      <h2 id="regular-heading" className="mt-1 text-3xl font-black text-white sm:text-4xl">Regular karaoke schedules</h2>
      <p className="mt-2 max-w-2xl text-slate-300">Karaoke bars, breweries, private karaoke rooms and monthly events across Central Oregon. Published and reported schedules are labeled separately while we verify each one.</p>
      </div><a href="#christmas" className={button}>Christmas week ↑</a></div>
    <p className="mt-4 rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm leading-relaxed text-slate-300">Regular schedules are not holiday dates. Confirm with the venue before heading out, particularly on Christmas Eve and Christmas Day.</p>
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
          <VenueLinks venue={venue}/>
        </article>)}</div>
    </section>)}</div>
    </OregonVenueExplorer>
  </section>;
}

export default async function OregonPage() {
  const hero = await getHostMediaSettings(SITE_OREGON_HERO_KEY).catch(() => null);
  const archived = localDate() > data.holidayEnd;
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
        <p className="text-xs font-black uppercase tracking-widest text-cyan-300">Central Oregon · {archived ? "Early access" : "Christmas week 2026"}</p>
        <h1 id="oregon-hero-title" className="mt-3 text-4xl font-black leading-tight tracking-tight text-white sm:text-6xl">Find karaoke in Bend, Oregon.</h1>
        <div className="mt-5 flex flex-wrap gap-3"><a className={primary} href={archived?"#regular":"#christmas"}>{archived?"Regular schedules":"Christmas week · Dec 20–26"}</a><a className={button+" bg-slate-950/55"} href={archived?"#christmas":"#regular"}>{archived?"Christmas 2026 archive":"Regular schedules & map ↓"}</a></div>
      </div>
    </section>
    <div id="oregon-sheet" data-page-surface>
      <div className="mx-auto max-w-5xl">
        <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">SingHUB is mapping public karaoke and private singing rooms in Bend and surrounding towns. Browse Christmas week announcements or check the regular weekly lineup.</p>
        <p className="mt-2 text-sm text-slate-400">Research updated <time dateTime={data.updated}>{formatDate(data.updated,{month:"long",day:"numeric",year:"numeric"})}</time>. This beta is not a complete regional directory.</p>
    <div className="mt-8 space-y-12">{archived?<><OregonSingBoard/><Regular/><Holiday archived/></>:<><OregonSingBoard/><Holiday archived={false}/><Regular/></>}</div>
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
