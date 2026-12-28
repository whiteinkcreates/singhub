/* Literal port of authoritative Site v37. Preserve markup and CSS relationships. */
/* eslint-disable @next/next/no-img-element */
"use client";
import {PositionedImage} from '@/components/media/PositionedImage';
import {SingHereMark} from '@/components/brand/SingHereMark';
import {singHereForHostNight} from '@/lib/singHereHostNight';
import Link from "next/link";
import {TourStopCheckIn} from './TourStopCheckIn';
import {TipAChair} from './TipAChair';
import {VenueQuickActions} from './VenueQuickActions';
import './tipChair.css';
import {VenueMonthlyCalendar} from '@/components/venue/VenueMonthlyCalendar';
import {getMarketConfig} from '@/lib/markets';
import { eventRunsOnNight, scheduleQualification } from '@/lib/eventOccurrence';
import { useRef,useState } from 'react';
import { useV2Actions,useViewerInitials } from './actions';
import { goBackToList } from './listReturn';
import { makeVenueRow,usable,publicEventTimeLabel } from '@/lib/v2/presentation';
import {scheduledExtrasOnDay,venueAmenities} from '@/lib/karaokePlusOverlap';
import { VenueFeedback } from './VenueModules';
import type { VenueTemplateProps } from './VenueModules';

import "./styles/basic.css";
export function BasicVenueTemplate({venue,events,kjHosts=[],enhancement,weekday,singersSay,posts=[]}:VenueTemplateProps) {
const root=useRef<HTMLDivElement>(null);const viewerInitials=useViewerInitials();void viewerInitials;
const row=makeVenueRow(venue,events,weekday,enhancement);const actions=useV2Actions(root,{venue,events,singerSignupUrl:enhancement?.singerSignupUrl,singHere:singHereForHostNight(venue.slug,events,weekday,enhancement?.singHere,kjHosts)});
const details=[['Address',venue.address],['Room type',row.kind],['Age policy',venue.agePolicy],['Parking',venue.parkingInfo],['Accessibility',venue.accessibilityNotes],['Cover',venue.coverCharge],['About the room',venue.description],['Phone',enhancement?.phone]].filter((item):item is [string,string]=>Boolean(item[1]));
const isEnhanced=Boolean(enhancement?.enabled);
const isConfirmedPartner=isEnhanced&&enhancement?.partnerConfirmed===true;
const activeOffer=isConfirmedPartner&&enhancement?.singhubOffer?.enabled&&(!enhancement.singhubOffer.days?.length||enhancement.singhubOffer.days.some(day=>day.toLowerCase()===weekday.toLowerCase()))?enhancement.singhubOffer:undefined;
const heroUrl=enhancement?.heroImageUrl||venue.bannerImageUrl||'/images/og/singhub-og.png';
const photos=[{url:heroUrl,alt:enhancement?.heroImageAlt||venue.bannerImageAlt||(enhancement?.heroImageUrl||venue.bannerImageUrl?venue.venueName+' venue':'SingHUB karaoke guide'),placement:enhancement?.heroPlacement||venue.bannerImagePlacement},...(isEnhanced?(enhancement?.gallery||[]).filter(item=>item.url!==heroUrl):[])];
const [photoIndex,setPhotoIndex]=useState(0);
const photo=photos[Math.min(photoIndex,Math.max(0,photos.length-1))];
const partnerSpecials=isEnhanced?[...(enhancement?.weeklySpecials||[]),...(enhancement?.dailyDeals||[])]:[];
const todayParts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
const todayMap=Object.fromEntries(todayParts.map(part=>[part.type,part.value]));
const localToday=`${todayMap.year}-${todayMap.month}-${todayMap.day}`;
const venueEvents=(enhancement?.venueEvents||[]).filter(event=>event.date>=localToday).sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title));
const businessHours=(enhancement?.businessHours||[]).filter(item=>item.day&&item.hours?.trim()).sort((a,b)=>['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].indexOf(a.day)-['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].indexOf(b.day));

return <div className="v2-basic" data-responsive-basic="" ref={root}>
<article className="app-view active">
<header className="app-header">
<button className="icon-button" aria-label="Go back" onClick={goBackToList}>{"‹"}</button>
<img src="/images/singhub-v2/singhub-wordmark.png" alt="SingHUB" />
<button className="icon-button" aria-label="Share venue" data-toast="Share options opened">{"↗"}</button>
</header>
<nav className="basic-browse-nav" aria-label="Primary"><Link href="/">Discover</Link><Link href="/find-karaoke">Venues</Link><Link href="/hosts">Hosts</Link><Link href="/hotel">Hotels</Link><Link href="/account">My SingHUB</Link></nav><div className="content">
<section className="section">
<div className="venue-hero"><PositionedImage placement={photo?.placement} position={photo?.url===heroUrl?enhancement?.heroPosition||venue.bannerImagePosition||'center':undefined} src={photo?.url||heroUrl} alt={photo?.alt||venue.venueName} className="venue-hero-photo" style={{objectPosition:photo?.url===heroUrl?enhancement?.heroPosition||venue.bannerImagePosition||'center':undefined}} /></div>
{isEnhanced&&photos.length>1?<div className="gallery-strip" aria-label={venue.venueName+' photo gallery'}>{photos.slice(0,4).map((item,index)=><button type="button" className="gallery-thumb" key={item.url} aria-pressed={index===photoIndex} onClick={()=>setPhotoIndex(index)}><PositionedImage placement={item.placement} src={item.url} alt={item.alt} /></button>)}</div>:null}
<h1>{venue.venueName}</h1>
<div className="verified" title={row.verification}><span className="verified-dot">{venue.listingStatus==='verified'?'✓':'·'}</span>{' '+row.trust.replace(/^✓\s*/, '')}</div>
{isConfirmedPartner?<div className="venue-partner-badge"><img src="/images/singhub-v2/singhub-wordmark.png" alt="SingHUB" /><span>Partner</span></div>:null}
<p className="subline" style={{"marginTop": "10px"}}>{venue.neighborhood+' · '+venue.address}</p>
<div className="chips">{row.tags.map(tag=><span className="chip" key={tag}>{tag}</span>)}</div>
<VenueQuickActions venueId={venue.id} venueSlug={venue.slug} venueName={venue.venueName} neighborhood={venue.neighborhood} canFollow={getMarketConfig(venue.metro)?.status==='live'}/>
</section>
{isEnhanced&&(enhancement?.tagline||enhancement?.about)?<section className="section"><div className="section-heading"><h2>Why here</h2></div>{enhancement?.tagline?<strong className="partner-editorial-tagline">{enhancement.tagline}</strong>:null}{enhancement?.about?<p className="partner-editorial-about">{enhancement.about}</p>:null}</section>:null}
<section className="section">
<div className="card tonight-card">
<div className="tonight-label"><span className="live-dot"></span>{venue.venueType==='private_room'?' PRIVATE ROOMS':row.tonightChange?' '+row.tonightChange:row.tonightCancellation?' NOT TONIGHT':row.tonight?' TONIGHT':' KARAOKE SCHEDULE'}</div>
<div className="event-row"><div><strong>{venue.venueType==='private_room'?'Reserve a room':'Karaoke'}</strong><div className="host">{usable(row.tonight?.hostName) ? 'Hosted by '+row.tonight?.hostName : row.tonight ? 'Host details pending' : venue.venueType==='private_room'?'Contact the venue for room availability.':'No confirmed karaoke tonight'}</div></div><time className="event-time">{row.tonight ? publicEventTimeLabel(row.tonight) : row.tonightTime}</time></div>
<button className="primary-action singhere-brand-action" aria-label={venue.venueType==='private_room'?'SingHERE private rooms':row.tonight?'SingHERE tonight':'SingHERE signup information'} data-toast="SingHERE flow would open here"><SingHereMark alt="" className="singhere-wordmark" /></button>
</div>
{getMarketConfig(venue.metro)?.status==='live'&&events.length>0?<TipAChair venueSlug={venue.slug}/>:null}
{getMarketConfig(venue.metro)?.status==='live'&&<TourStopCheckIn venueSlug={venue.slug} venueName={venue.venueName} offer={activeOffer} />}
</section>
<section className="section">
<div className="section-heading"><h2>{"Regular schedule"}</h2></div>
<div className="schedule-list">{!events.length&&<p className="subline">{venue.venueType==='private_room'?'Private-room sessions are booked directly with the venue.':'Regular karaoke nights are being confirmed. Contact the venue before heading out.'}</p>}{events.map(event=>{
 const scheduled=scheduledExtrasOnDay(venue.slug,event.karaokeDay,venueEvents);
 return <div className={"schedule-row"+(eventRunsOnNight(event,weekday)?" tonight-row":"")} key={event.eventId}>
 <div className="schedule-night-head"><strong>{event.karaokeDay}</strong>{scheduled.length>0&&<span className="karaoke-plus-day-tag">KARAOKE+</span>}</div>
 <div className="schedule-host"><span>{[usable(event.hostName)||"Host pending",scheduleQualification(event)].filter(Boolean).join(" · ")}</span>{scheduled.length>0&&<span className="schedule-extra-copy">{scheduled.map(extra=>extra.title+(extra.status==='needs_confirmation'?' · confirm screening':'')).join(' · ')}</span>}</div>
 <time title={[usable(event.startTime),usable(event.endTime)].filter(Boolean).join(" to ")}>{publicEventTimeLabel(event)}</time>
 </div>})}</div>
</section>
{venueAmenities(venue.slug).length>0?<section className="section"><div className="section-heading"><h2>More at this venue</h2></div><div className="chips partner-amenities">{venueAmenities(venue.slug).map(item=><span className="chip" key={item}>{item}</span>)}</div><p className="subline">These are venue amenities, not additional scheduled events.</p></section>:null}
{isEnhanced&&partnerSpecials.length?<section className="section"><div className="section-heading"><h2>Specials</h2></div><div className="enhanced-grid">{partnerSpecials.map((special,index)=><div className="enhanced-card" key={index}><span>★</span><strong>{'title' in special?special.title:'Special'}</strong><p>{['day' in special&&special.day,'price' in special&&special.price,'detail' in special&&special.detail].filter(Boolean).join(' · ')}</p></div>)}</div></section>:null}
{venueEvents.length?<VenueMonthlyCalendar events={venueEvents} venueName={venue.venueName} sourceUrl={enhancement?.eventCalendarUrl} partial={enhancement?.venueEventsPartial!==false}/>:null}
{isEnhanced&&posts.length?<section className="section"><div className="section-heading"><h2>From the venue</h2></div><div className="detail-list">{posts.map(post=><button type="button" className="partner-post" key={post.id} onClick={()=>location.assign('/events/'+post.id)}><strong>{post.title}</strong><p>{post.detail}</p></button>)}</div></section>:null}
<section className="section" aria-label="Business hours"><div className="section-heading"><h2>Business hours</h2></div>{businessHours.length?<div className="detail-list">{businessHours.map(item=><div className="detail" key={item.day}><span>◷</span><div><strong>{item.day}</strong><p>{item.hours}</p></div></div>)}</div>:<p className="subline">Business hours not yet verified. Check with the venue before visiting.</p>}</section>
<section className="section"><div className="section-heading"><h2>{"Good to know"}</h2></div>{isEnhanced&&enhancement?.amenities?.length?<div className="chips partner-amenities">{enhancement.amenities.map(item=><span className="chip" key={item}>{item}</span>)}</div>:null}<div className="detail-list">{details.map(([label,value])=><div className="detail" key={label}><span>⌖</span><div><strong>{label}</strong><p>{value}</p></div></div>)}</div></section>
<section className="section"><div className="section-heading"><h2>Singers Say</h2></div><VenueFeedback venue={venue} events={events} summary={singersSay} /></section></div>
</article>
<div className="toast" role="status" aria-live="polite"></div>
{actions.overlay}
</div>;
}
