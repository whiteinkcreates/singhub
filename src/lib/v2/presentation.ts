import {marketSearch} from '@/lib/markets';
import { eventRunsOnNight, effectiveEventForNight, getEventOverride, getVenueNightCancellation, scheduleQualification } from "@/lib/eventOccurrence";
import type { VenueListing,KaraokeEventListing } from '@/types';
import type { VenueEnhancement } from '@/lib/venueEnhancements';
import { getDistanceInMiles } from '@/utils/distance';

export type VenueRowData = ReturnType<typeof makeVenueRow>;
export type HotelRowData = {
  slug:string;name:string;neighborhood:string;venue:VenueListing;
  tier:'walkable'|'quick'|'standout';distanceMiles:number;standoutReason?:string;
  tonightSchedule?:string;weekSchedule:string[];tags:string[];verification:string;
  nightCount:number;venueType:string;
};
export function usable(value?:string){return value && !/^(tbd|unknown|-|n\/a)$/i.test(value.trim())?value.trim():'';}
export function compactTime(value?:string){return usable(value).replace(/(\d{1,2}):00(?=\s*[AP]M)/gi,'$1');}
/** Honor host-advertised flexible hours without breaking structured event-time filtering. */
export function publicEventTimeLabel(event:Pick<KaraokeEventListing,'startTime'|'endTime'|'eventNotes'|'activeOverrideStatus'>){
  const advertised=event.eventNotes?.match(/Official advertised hours:\s*([^;\n.]+)/i)?.[1]?.trim();
  return (event.activeOverrideStatus==="time_changed"?undefined:advertised)||[compactTime(event.startTime),compactTime(event.endTime)].filter(Boolean).join(" - ")||"Time pending";
}
/** Parse a confirmed karaoke start time as San Diego-local minutes after midnight. */
export function karaokeStartMinutes(value:string|undefined):number|null {
  const raw=usable(value);
  const twelve=raw.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\b/i);
  if(twelve){
    const hour=Number(twelve[1]),minute=Number(twelve[2]||"0");
    if(hour<1||hour>12||minute>59)return null;
    return hour%12*60+minute+(twelve[3].toUpperCase()==="PM"?720:0);
  }
  const twentyFour=raw.match(/^(\d{1,2}):(\d{2})$/);
  if(twentyFour){
    const hour=Number(twentyFour[1]),minute=Number(twentyFour[2]);
    return hour<24&&minute<60?hour*60+minute:null;
  }
  return null;
}
export type KaraokeStartFilter="any"|"before-8"|"8-to-9"|"9-to-10"|"10-plus";
export function matchesKaraokeStart(value:string|undefined,window:KaraokeStartFilter):boolean {
  if(window==="any")return true;
  const minutes=karaokeStartMinutes(value);
  if(minutes===null)return false;
  if(window==="before-8")return minutes>=4*60&&minutes<20*60;
  if(window==="8-to-9")return minutes>=20*60&&minutes<21*60;
  if(window==="9-to-10")return minutes>=21*60&&minutes<22*60;
  return minutes>=22*60||minutes<4*60;
}
export function verificationDate(events:KaraokeEventListing[], venue?:VenueListing){
  const dates=[venue?.lastVerified,...events.map(event=>event.lastVerified)].filter((value):value is string=>Boolean(value&&/^\d{4}-\d{2}-\d{2}/.test(value)&&!Number.isNaN(Date.parse(value))));
  return dates.sort().at(-1);
}
export function makeVenueRow(venue:VenueListing,events:KaraokeEventListing[],weekday:string,enhancement?:VenueEnhancement){
  const tonightSource=events.filter(event=>eventRunsOnNight(event,weekday));
  const today=tonightSource.map(event=>effectiveEventForNight(event));
  const tonightChange=tonightSource[0]?getEventOverride(tonightSource[0]):undefined;
  const cancellation=!today.length?getVenueNightCancellation(events):undefined;
  const days=[...new Set(events.map(event=>event.karaokeDay))];
  const nightCount=days.length;
  const date=verificationDate(events,venue);
  const verified=venue.listingStatus==='verified';
  const kind=venue.venueType==='private_room'?'Private rooms':venue.venueType==='event_producer'?'Karaoke events':'Karaoke venue';
  const nights=nightCount+' '+(nightCount===1?'night':'nights');
  const qualifications=[...new Set(events.map(scheduleQualification).filter(Boolean))];
  const rhythm=venue.venueType==='private_room'?'Private rooms':nightCount===7?'Every night':events.length&&events.every(event=>Boolean(scheduleQualification(event)))?qualifications.join(' / '):nightCount?nights:'Schedule pending';
  const liveBandEvents=events.filter(event=>/live[- ]?band/i.test([event.eventNotes,event.hostName].join(' ')));
  const liveBandDays=[...new Set(liveBandEvents.map(event=>event.karaokeDay.slice(0,3)))];
  const everydayTags=venue.vibeTags.filter(tag=>!/^live karaoke$|^public karaoke$|^karaoke bar$|^karaoke venue$/i.test(tag.trim())&&!/^live[- ]?band/i.test(tag)&&!/(monday|tuesday|wednesday|thursday|friday|saturday|sunday) karaoke/i.test(tag)&&tag.toLowerCase()!==venue.neighborhood.toLowerCase());
  const tags=[nightCount===7?'Seven nights':nightCount?nights:'',...qualifications,liveBandDays.length?'Live band '+liveBandDays.join(' / '):'',...everydayTags,usable(venue.agePolicy)].filter(Boolean);
  const liveBandTonight=liveBandEvents.some(event=>today.includes(event));
  const tonightTags=[...new Set([nightCount===7?'Seven nights':nightCount?nights:'',liveBandTonight?'Live band tonight':'',...everydayTags,usable(venue.agePolicy)].filter(Boolean))].slice(0,4);
  const photo=venue.bannerImageUrl || enhancement?.heroImageUrl;
  const checkInPerkTonight=Boolean(venue.checkInPerk && (!venue.checkInPerk.days?.length || venue.checkInPerk.days.some(day=>day.toLowerCase()===weekday.toLowerCase())));
  const liveBand=liveBandEvents[0];
  const search=[venue.venueName,venue.neighborhood,venue.city,venue.description,kind,...tags,photo?'photos':'',venue.venueType==='private_room'?'private rooms':'public stage',...events.map(event=>event.hostName||''),liveBand?'live band':'',venue.checkInPerk?'check-in perk '+venue.checkInPerk.title:''].join(' ').toLowerCase().replaceAll('lgbtq+','lgbtq');
  return {venue,events,tonight:today[0],nightCount,kind,rhythm,tags:[...new Set(tags)].slice(0,4),tonightTags,liveBandTonight,photo,photoAlt:enhancement?.heroImageAlt||venue.bannerImageAlt||venue.venueName,
    trust:verified?'✓ Verified karaoke':venue.listingStatus==='claimed'?'Updated listing':'Schedule awaiting verification',
    verification:date?(verified?'Verified ':'Updated ')+new Date(date.slice(0,10)+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'}):'Verification date pending',
    verificationDate:date,
    tonightChange:tonightChange?.status==="time_changed"?"TIME CHANGED":tonightChange?.status==="host_changed"?"HOST CHANGED":undefined,
    tonightCancellation:Boolean(cancellation),
    tonightTime:today[0]?usable(today[0].startTime)||'Time pending':cancellation?'Not happening tonight':venue.venueType==='private_room'?'Reserve a room':'No confirmed karaoke tonight',
    typicalStart:[...new Set(events.map(event=>usable(event.startTime)).filter(Boolean))].join(' / ')||'Time pending',liveBand,checkInPerkTonight,search};
}
export function filterRows(rows:VenueRowData[],query:string,filter:string,mode:'tonight'|'week'|'directory',position?:{latitude:number;longitude:number}|null,startFilter:KaraokeStartFilter='any'){
  const term=query.trim().toLowerCase();const f=filter.toLowerCase();
  const matches=marketSearch('san-diego',term);
  let visible=rows.filter(row=>matches(row.venue.city,row.search));
  if(mode==='tonight')visible=visible.filter(row=>row.tonight||row.venue.venueType==='private_room');
  if(mode==='week')visible=visible.filter(row=>row.events.length||row.venue.venueType==='private_room');
  if(startFilter!=='any')visible=visible.filter(row=>(mode==='tonight'?row.tonight?[row.tonight]:[]:row.events).some(event=>matchesKaraokeStart(event.startTime,startFilter)));
  if(f==='private rooms')visible=visible.filter(row=>row.venue.venueType==='private_room');
  if(f==='seven nights')visible=visible.filter(row=>row.nightCount===7);
  if(f==='near me'&&position)visible=visible.filter(row=>row.venue.latitude!==null&&row.venue.longitude!==null).sort((a,b)=>getDistanceInMiles(position,{latitude:a.venue.latitude!,longitude:a.venue.longitude!})-getDistanceInMiles(position,{latitude:b.venue.latitude!,longitude:b.venue.longitude!}));
  return visible;
}
export function selectHotelStandouts<T extends Pick<HotelRowData,'standoutReason'|'venueType'>>(rows:T[]){
  let privateRooms=0;
  return rows.filter(row=>row.standoutReason&&!/^Karaoke (tonight|this week)$/i.test(row.standoutReason)).filter(row=>row.venueType!=='private_room'||++privateRooms<=1).slice(0,3);
}
