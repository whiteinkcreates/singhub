"use client";
import { useMemo, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import {trackEvent} from "@/lib/analytics";
import coordinates from "./coordinates.json";
import type schedule from "./schedule.json";

export type OregonVenue = (typeof schedule.venues)[number];
export type OregonHoliday = (typeof schedule.holiday)[number];
export type OregonPoint = { venue: OregonVenue; latitude: number; longitude: number; notices: OregonHoliday[] };
export const holidayStatus: Record<string,string> = {
  confirmed: "Holiday confirmed", advertised: "Dated announcement",
  conflict: "Conflicting information", cancelled: "Cancelled / closed",
};
export const evidenceStatus: Record<string,string> = {
  venue: "Venue / host published", organizer: "Organizer calendar",
  reported: "Reported · not yet verified", conflict: "Conflicting information",
};
const Map = dynamic(() => import("./OregonMapClient"), {
  ssr: false,
  loading: () => <p className="rounded-xl border border-slate-700 p-5 text-slate-300" role="status">Loading map…</p>,
});
const locationById: Record<string, {address:string; latitude:number; longitude:number}> = coordinates;
const control = "min-h-11 rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm font-semibold text-slate-100 focus-visible:outline-2 focus-visible:outline-cyan-300";
export function OregonVenueExplorer({venues,holiday,children}:{venues:OregonVenue[];holiday:OregonHoliday[];children:ReactNode}) {
  const [mode,setMode] = useState<"list"|"map">("list");
  const [town,setTown] = useState("all");
  const [date,setDate] = useState("all");
  const [includeChanges,setIncludeChanges] = useState(false);
  const towns = [...new Set(venues.map(v=>v.city))];
  const dates = Array.from({length:7},(_,i)=>`2026-12-${20+i}`);
  const matches = useMemo(() => venues.filter(v => town==="all" || v.city===town).map(venue => ({
    venue, notices: date==="all" ? [] : holiday.filter(h=>h.venueId===venue.id && (date==="holiday" || h.date===date) && (includeChanges || h.status==="confirmed" || h.status==="advertised"))
  })).filter(entry=>date==="all" || entry.notices.length>0),[venues,holiday,town,date,includeChanges]);
  const points = useMemo(() => matches.flatMap(entry => {
    const loc = locationById[entry.venue.id];
    // An address edit invalidates the old pin until it has been checked again.
    return loc && loc.address===entry.venue.address && Number.isFinite(loc.latitude) && Number.isFinite(loc.longitude)
      ? [{...entry,latitude:loc.latitude,longitude:loc.longitude}] : [];
  }),[matches]);
  return <>
    <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Directory view">
      {(["list","map"] as const).map(value=><button key={value} type="button" aria-pressed={mode===value} onClick={()=>{setMode(value);trackEvent("oregon_directory_view",{view_mode:value});}} className={control+" "+(mode===value?"border-cyan-300 bg-cyan-300/15 text-cyan-200":"")}>{value==="list"?"List view":"Map view"}</button>)}
    </div>
    <div hidden={mode!=="list"}>{children}</div>
    {mode==="map" && <div className="mt-4 space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold text-slate-300">Town<select className={control} value={town} onChange={e=>{setTown(e.target.value);trackEvent("oregon_map_filter",{filter_type:"town",filter_value:e.target.value});}}><option value="all">All towns</option>{towns.map(t=><option key={t}>{t}</option>)}</select></label>
        <label className="grid gap-1 text-sm font-semibold text-slate-300">Holiday date<select className={control} value={date} onChange={e=>{setDate(e.target.value);trackEvent("oregon_map_filter",{filter_type:"holiday_date",filter_value:e.target.value});}}><option value="all">All venues · regular directory</option><option value="holiday">Dec 20–26 · karaoke shows</option>{dates.map(d=><option key={d} value={d}>Dec {d.slice(-2)}{d.endsWith("24")?" · Christmas Eve":d.endsWith("25")?" · Christmas Day":""}</option>)}</select></label>
      </div>
      {date!=="all" && <label className="flex items-center gap-2 text-sm text-slate-300"><input type="checkbox" className="h-4 w-4 accent-cyan-300" checked={includeChanges} onChange={e=>setIncludeChanges(e.target.checked)}/> Include cancellations and unresolved schedules</label>}
      <p role="status" className="text-sm text-slate-300">{points.length} of {matches.length} matching venues mapped. {date==="all"?"Regular schedules are not holiday confirmations.":includeChanges?"Shows plus cancellations and unresolved schedules.":"Confirmed and advertised karaoke shows only."}</p>
      {points.length ? <Map points={points} holidayOnly={date!=="all"}/> : <p className="rounded-xl border border-dashed border-slate-700 p-5 text-slate-300">{matches.length?"Locations are not yet mapped. See the venue links below.":"No dated karaoke shows found for this selection. This does not mean venues are closed."}</p>}
      <p className="text-xs text-slate-400">SH pins show approximate venue locations. Cyan PRIVATE labels indicate private rooms. Use the venue address for directions.</p>
      {matches.length>0 && <ul aria-label="Matching venue links" className="grid gap-2 sm:grid-cols-2">{matches.map(({venue,notices})=><li key={venue.id} className="min-w-0 rounded-xl border border-slate-700 bg-slate-900 p-3">
        <a href={`/oregon/venues/${venue.id}`} className="font-bold text-cyan-200 underline underline-offset-4">{venue.name}</a>
        <p className="text-sm text-slate-300">{venue.city} · {venue.kind}</p>
        {date==="all" ? <p className="text-sm text-slate-400">{evidenceStatus[venue.evidence] ?? "Unverified"} · {venue.schedule}</p> : notices.map(h=><p key={h.id} className="text-sm text-slate-300">Dec {h.date.slice(-2)} · {holidayStatus[h.status] ?? "Unverified"} · {h.time}</p>)}
        {!points.some(p=>p.venue.id===venue.id) && <p className="text-sm text-amber-200">Map location pending</p>}
      </li>)}</ul>}
    </div>}
  </>;
}
