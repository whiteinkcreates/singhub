/* Literal port of authoritative Site v37. Preserve markup and CSS relationships. */
"use client";
import '@/components/night/shortcuts.css';
import Link from "next/link";
import {trackEvent} from "@/lib/analytics";
import {GuestSongs} from '@/components/night/GuestSongs';
import {SingList} from '@/components/night/SingList';
import {EmailEntry} from '@/components/night/EmailEntry';
import {usePicks} from '@/components/night/Picks';
import {DevicePicks} from '@/components/night/DevicePicks';

import {PositionedImage} from "@/components/media/PositionedImage";
import type {ResponsiveImagePlacement} from "@/lib/imagePlacement";
import { useEffect,useRef,useState,type CSSProperties } from 'react';
import { useV2Actions,useViewerName } from './actions';
import { MyJacket } from './MyJacket';
import {PatchCase} from './PatchCase';
import {PATCH_RULES,achievementLevelLabel} from '@/lib/v2/patchCatalog';
import {JacketShareStudio} from './JacketShareStudio';
import {AchievementCelebrations} from './AchievementCelebrations';
import {MySingerQR} from './MySingerQR';
import {TourStopCollection} from './TourStopCollection';
import {MyOffers} from './MyOffers';
import {MyUpcomingGigs} from './MyUpcomingGigs';
import {FollowedVenueUpdates} from './FollowedVenueUpdates';
import './styles/upcomingGigs.css';

import {accountClient,countSavedPicks} from '@/lib/v2/singerAccount';
import {useSingerAccount} from './useSingerAccount';
import {performanceCaption} from './SingHereDialog';
import {AccountServiceDialog} from './AccountServiceDialog';
import type {VenueListing} from '@/types';
import "./styles/account.css";
const views = ["Plans","Favorites","Songs","Backstage"] as const;
type View = typeof views[number];
function currentView(): View {
  const url = new URL(location.href);
  const target = url.hash.slice(1);
  if (["songs","recent","guest-songs","share","singlist","premium"].includes(target)) return "Songs";
  if (["favorites","device-picks","venues","following","followed-venue-updates"].includes(target)) return "Favorites";
  if (["backstage","jacket","achievements","tour-stops","merch"].includes(target)) return "Backstage";
  if (target==="plans") return "Plans";
  if (url.searchParams.has("perform")) return "Songs";
  if (url.searchParams.has("save") || url.searchParams.has("followHost")) return "Favorites";
  return "Plans";
}
const readableAwardDate=(value:string)=>new Date(value).toLocaleDateString("en-US",{year:"numeric",month:"short",day:"numeric"});
export function MySingHubTemplate({venues,heroUrl,heroAlt,heroPosition,heroPlacement}:{venues:VenueListing[];heroUrl?:string;heroAlt?:string;heroPosition?:string;heroPlacement?:ResponsiveImagePlacement}) {
const root=useRef<HTMLDivElement>(null);const viewerName=useViewerName();const actions=useV2Actions(root);
const {device}=usePicks();
const state=useSingerAccount();const account=state.account;const [request,setRequest]=useState<'alias'|'signin'|'signup'|'performance'|null>(null);
const [view,setView] = useState<View>("Plans");
useEffect(()=>{
  let frame = 0;
  function syncView(){
    const next = currentView();
    setView(next);
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(()=>{
      const target = location.hash.slice(1);
      const params = new URLSearchParams(location.search);
      if (state.ready && !state.user && ["signin","signup","authError","next","save","followHost","perform"].some(key=>params.has(key))) {
        document.getElementById("account-signin")?.scrollIntoView({block:"start"});
        return;
      }
      if (!target) return;
      const panel = document.getElementById(target);
      if (panel?.getClientRects().length) panel.scrollIntoView({block:"start"});
      else document.getElementById(next.toLowerCase())?.scrollIntoView({block:"start"});
    });
  }
  queueMicrotask(syncView);
  window.addEventListener("hashchange",syncView);
  window.addEventListener("popstate",syncView);
  return ()=>{ cancelAnimationFrame(frame); window.removeEventListener("hashchange",syncView); window.removeEventListener("popstate",syncView); };
},[state.ready,state.user]);
const [signoutBusy,setSignoutBusy]=useState(false);
const [exportStatus,setExportStatus]=useState({busy:false,error:""});
const exportReady=Boolean(state.ready&&state.user&&account&&!state.error);
async function signOut(){setSignoutBusy(true);try{const {error}=await accountClient().auth.signOut();if(error)throw error;await state.refresh();setRequest(null);actions.toast('Signed out of My SingHUB.');}catch(error){actions.toast(error instanceof Error?error.message:'Could not sign out.');}finally{setSignoutBusy(false);}}
useEffect(()=>{if(!state.ready)return;const params=new URLSearchParams(location.search);
 if(state.user && params.get('perform'))queueMicrotask(()=>setRequest('performance'));
 else if(!state.user)queueMicrotask(()=>setRequest(null));
},[state.ready,state.user]);
const patches=(account?.achievements||[]).map((award,index)=>({name:award.badge_name,className:'p'+(index%6+1)}));
const [allRecent,setAllRecent]=useState(false);const [shareVenueSlug,setShareVenueSlug]=useState('');
const shareVenue=venues.find(venue=>venue.slug===(shareVenueSlug||account?.performances[0]?.venue_slug));
const [skin,setSkin]=useState<'denim'|'neon'>('denim');const [zoom,setZoom]=useState(1);const [patch,setPatch]=useState<{name:string;className:string}|null>(null);
const openPatch=(value:{name:string;className:string})=>{setPatch(value);root.current?.querySelector<HTMLDialogElement>('#jacket-modal')?.showModal();};
 const selectedAward=account?.achievements.find(award=>award.badge_name===patch?.name);
 const selectedRule=PATCH_RULES.find(rule=>rule.key===selectedAward?.badge_key);

return <div data-scroll-page="account" className="v2-account" ref={root}>

<section data-page-hero="" className="hero" aria-labelledby="page-title" >{heroUrl?<PositionedImage className="main-hero-override" placement={heroPlacement} position={heroPosition} src={heroUrl} alt={heroAlt||""} aria-hidden="true" />:null}<div data-hero-copy="" className="hero-inner"><div className="account-heading"><div><h1 id="page-title">My SingHUB</h1><p>{state.user ? "Your karaoke nights, music and progress." : "Your next night starts here."}</p></div>{state.ready&&!state.user?<button type="button" className="account-entry-link" onClick={()=>document.getElementById("account-signin")?.scrollIntoView({block:"start",behavior:"auto"})}>Sign in / Join</button>:null}</div>
{state.user?<div className="account-settings" aria-label="Account settings"><div className="alias"><span>Karaoke alias</span><strong>{account?.alias||'Not set yet'}</strong><button data-account-action="alias" onClick={()=>setRequest('alias')}>{account?.alias?'Edit alias':'Set alias'}</button></div><button type="button" className="account-signout" disabled={signoutBusy} onClick={()=>void signOut()}>{signoutBusy?'Signing out…':'Sign out'}</button></div>:null}
</div></section>
<main data-page-surface="" className="surface">
<nav className="account-views" aria-label="My SingHUB sections">
  {views.map(name=><a key={name} href={"#"+name.toLowerCase()}
    aria-current={name===view?"page":undefined}
    onClick={event=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      const hash="#"+name.toLowerCase();
      if(location.hash!==hash) history.pushState(null,"",hash);
      setView(name);
      document.querySelector(".v2-account .surface")?.scrollIntoView({block:"start"});
      try { trackEvent("mysinghub_view",{view_name:name.toLowerCase()}); } catch {}
    }}>{name}{name==="Favorites"&&device.length>0?<span className="pick-dot" aria-label="Device picks available" />:null}</a>)}
</nav>
<div className="account-view" id="plans" hidden={view!=="Plans"}>
  {state.user ? <MyUpcomingGigs userId={state.user?.id||null} /> : <section className="plan-start">
    <h2>Where are you singing tonight?</h2>
    <p>Find a karaoke night. Tip a chair when you are planning to go.</p>
  </section>}
  <div className="night-links account-plan-actions">
    <Link href="/discover#lineup">Find karaoke tonight ↗</Link>
    <Link href="/singboard">Browse SingBOARD ↗</Link>
  </div>
  <div className="account-shortcuts" aria-label="Pick up where you left off">
    <a href="#songs"><strong>Songs to sing</strong><span>Open your SingLIST</span></a>
    <a href="#favorites"><strong>Saved places &amp; KJs</strong><span>{account ? `${account.venues.length} saved venues · ${account.follows.length} following` : device.length ? `${device.length} saved on this device` : "Keep your favorites handy"}</span></a>
  </div>
  <MyOffers key={"offers:"+(state.user?.id||"signed-out")} userId={state.user?.id||null} venues={venues} />
</div>
<div className="account-view" id="favorites" hidden={view!=="Favorites"}>
  <div className="night-links"><Link href="/find-karaoke">Find venues ↗</Link><Link href="/hosts">Find KJs ↗</Link></div>
  <DevicePicks ready={state.ready && Boolean(account)} accountId={state.user?.id} refresh={state.refresh}/>
  {(state.user || !device.length) && <div className="account-pair"><section className="panel" id="venues"><header className="panel-head"><div><h2>{"Saved Picks"}</h2><p>{"Your favorite venues, saved hotels and trip plans stay one tap away."}</p></div></header><div className="venue-list">{account?.venues.length||account?.hotels.length||account?.plans.length?<>{account.venues.map(venue=><div className="venue-row" key={venue.venue_slug}><div><strong>{venue.venue_name}</strong><span>{venue.neighborhood}</span></div><button onClick={()=>location.assign('/venues/'+venue.venue_slug)}>Open</button></div>)}{account.hotels.map(hotel=><div className="venue-row" key={hotel.hotel_slug}><div><strong>{hotel.hotel_name}</strong><span>Saved hotel</span></div><button onClick={()=>location.assign('/hotel/'+hotel.hotel_slug)}>Open</button></div>)}{account.plans.map(plan=><div className="venue-row" key={plan.hotel_slug+plan.venue_slug}><div><strong>{plan.venue_name}</strong><span>{plan.hotel_name+' trip plan'}</span></div><button onClick={()=>location.assign('/venues/'+plan.venue_slug)}>Open</button></div>)}</>:<div className="venue-row"><div><strong>No saved picks</strong><span>{state.error||(!state.user?'Save a venue from Discover. Sign in for your account picks.':'Tap Save on a venue to keep it here.')}</span></div></div>}</div></section><section className="panel" id="following"><header className="panel-head"><div><h2>Following</h2><p>Karaoke hosts and venues you follow.</p></div></header><div className="venue-list">{account?.follows.length?account.follows.map(item=><div className="venue-row" key={item.target_type+item.target_id}><div><strong>{item.target_name}</strong><span>{item.target_type==="host"?"Karaoke host":"Venue"}</span></div><button onClick={()=>location.assign((item.target_type==="host"?"/hosts/":"/venues/")+item.target_slug)}>Open</button></div>):<div className="venue-row"><div><strong>No follows yet</strong><span>{state.user?"Follow a KJ to keep their schedule handy.":"Follow a host from their profile."}</span></div></div>}</div></section></div>}
  <FollowedVenueUpdates userId={state.user?.id||null} />
</div>
<div className="account-view" id="songs" hidden={view!=="Songs"}>
  {state.ready&&<SingList key={state.user?.id??"guest"} owner={state.user?.id}/> }
  <form action="/account#songs" method="get" className="song-venue">
    <label>Where did you sing?
      <select name="perform" required defaultValue="">
        <option value="" disabled>Choose a venue</option>
        {[...venues].sort((a,b)=>a.venueName.localeCompare(b.venueName)).map(venue=>
          <option value={venue.slug} key={venue.slug}>{venue.venueName}</option>)}
      </select>
    </label>
    <button type="submit" className="button primary">Log a performance</button>
  </form>
  {state.ready&&!state.user?<GuestSongs venues={venues}/>:null}
  {state.user && <section className="panel" id="recent"><header className="panel-head"><div><h2>{"Recent Setlist"}</h2><p>{"Your 10 most recently recorded performances appear here."}</p></div><button className="text-button" aria-expanded={allRecent} onClick={()=>{setAllRecent(true);if(!account?.performances.length)actions.toast('No recorded performances yet.');}}>{"View all 10"}</button></header><div className="song-list">{account?.performances.length?account.performances.slice(0,allRecent?10:4).map(song=><article className="song-row" key={song.id}><span className="song-star" title="SR · Singer-reported song">★<abbr title="Self-reported performance">SR</abbr></span><div><strong>{song.song_title}</strong><p>{[song.artist,song.venue_name].filter(Boolean).join(' · ')}</p></div><time dateTime={song.performed_on}>{new Date(song.performed_on+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})}</time></article>):<article className="song-row"><span className="song-star">★</span><div><strong>No recorded performances</strong><p>{state.error||(!state.user?'Sign in to view your recent songs.':'Record a performance through SingHERE at a venue.')}</p></div></article>}</div><p className="free-rule">{"Your last 10 songs are free. A permanent songbook is planned for Singer Tools."}</p></section>}
  <section className="panel panel-bevel share-panel" id="share"><p className="eyebrow">{"PERFORMANCE SHARE"}</p><h2>{"Share your performance."}</h2><p>{"SingHUB gets the venue, caption and link ready. Review it, then share wherever you want."}</p><label className="performance-venue">Venue<select aria-label="Performance venue" value={shareVenueSlug||account?.performances[0]?.venue_slug||""} onChange={event=>setShareVenueSlug(event.target.value)}><option value="">Choose where you sang</option>{venues.map(venue=><option key={venue.slug} value={venue.slug}>{venue.venueName}</option>)}</select></label><div className="caption" data-share-url={shareVenue?"/venues/"+shareVenue.slug:undefined}>{performanceCaption(shareVenue?.venueName||"[venue name]")}</div><div className="share-actions"><button className="button primary" id="share-button" disabled={!shareVenue}>{"Share performance"}</button><button className="button" id="copy-button" disabled={!shareVenue}>{"Copy caption"}</button></div><p className="share-note">{"You choose the app and confirm the post before it goes live."}</p></section>
  <UpcomingSingerTools signedIn={Boolean(state.user)} />
</div>
<div className="account-view" id="backstage" hidden={view!=="Backstage"}>
  <section className="career-strip" aria-label="Singer progress"><div className="career-name"><strong>{viewerName}</strong><span>{'My SingHUB · San Diego'}</span></div><div className="metric star"><strong>{account?account.performanceCount:'—'}</strong><span>{"Performance stars"}</span></div><div className="metric"><strong>{account?account.achievements.length:'—'}</strong><span>{"Patches earned"}</span></div><div className="metric"><strong>{account?account.performances.length:'—'}</strong><span>{"Recent songs"}</span></div><div className="metric"><strong>{account?countSavedPicks(account):'—'}</strong><span>{"Saved picks"}</span></div></section>
  <section className="panel panel-bevel jacket-console" id="jacket" aria-labelledby="jacket-title"><div className="jacket-view"><div className="jacket-view-copy"><p className="eyebrow">{"THE FREE BASE JACKET"}</p><h2 id="jacket-title">{"My Jacket"}</h2><p>{"Your jacket has 24 fixed patch spaces across the back. Performance stars collect separately on the sleeves. Switch materials without moving either."}</p><p className="star-source-note"><abbr title="Self-reported">SR</abbr> = singer-reported song. Not independently verified.</p><button className="button primary" data-open-jacket="" onClick={()=>root.current?.querySelector<HTMLDialogElement>('#jacket-modal')?.showModal()}>{"Open and zoom"}</button></div><div className="jacket-thumb"><MyJacket skin={skin} patches={patches} performanceStars={account?.performanceCount||0} onPatch={openPatch} /></div></div><div className="patch-board"><div className="patch-top"><strong>{"Patch case"}</strong><div className="skin-switch" aria-label="Jacket material"><button data-skin="denim" className={skin === 'denim' ? 'active' : ''} onClick={()=>setSkin('denim')}>{"Denim · Free"}</button><button data-skin="neon" className={skin === 'neon' ? 'active' : ''} onClick={()=>setSkin('neon')}>{"Black Neon · Preview"}</button></div></div><PatchCase awards={account?.achievements||[]} /><JacketShareStudio key={state.user?.id||"signed-out"} ready={exportReady} unavailableMessage={!state.ready?"Loading your jacket…":state.error||"Sign in to export your jacket and earned patches."} onStatusChange={setExportStatus} alias={account?.alias||"Singer"} awards={account?.achievements||[]} patches={patches} performanceStars={account?.performanceCount||0} skin={skin}/></div></section>
  <TourStopCollection venues={venues} refreshKey={account?.performanceCount||0} />
  <section className="panel panel-bevel merch-panel" id="merch"><div><p className="eyebrow">{"MERCH TABLE"}</p><h2>{"Take the night with you."}</h2><p>{"Shirts, hats and SingHUB gear for your next night at the mic."}</p></div><a className="button" target="_self" href="https://whiteinkcreates.com/pages/singhub-merch-table?entry=account&utm_source=singhub&utm_medium=app&utm_campaign=merch_table">{"Visit Merch Table"}<span aria-hidden="true">{" ↗"}</span></a></section>
</div>
<div className="account-awards" data-active={view==="Backstage"}>
  <AchievementCelebrations key={state.user?.id||"signed-out"} userId={state.user?.id||null} alias={account?.alias||"Singer"} refreshKey={account}/>
</div>
{state.ready&&!state.user?<section id="account-signin" className="account-entry" aria-label="Sign in or join SingHUB"><EmailEntry picks={device.length>0} action={new URLSearchParams(location.search).has("perform")?"Sign in to log the song you sang at this venue.":undefined}/></section>:null}
</main>
<div className="toast" role="status" aria-live="polite"></div>
<dialog id="jacket-modal" aria-labelledby="jacket-modal-title" onClick={event=>{if(event.target===event.currentTarget)event.currentTarget.close();}} onClose={()=>setPatch(null)}><div className="modal-shell"><header className="modal-head"><strong id="jacket-modal-title">{"My Jacket"}</strong><div className="skin-switch" aria-label="Jacket material"><button data-skin="denim" className={skin === 'denim' ? 'active' : ''} onClick={()=>setSkin('denim')}>{"Denim · Free"}</button><button data-skin="neon" className={skin === 'neon' ? 'active' : ''} onClick={()=>setSkin('neon')}>{"Black Neon · Premium"}</button></div><button className="icon-button" id="close-jacket" aria-label="Close jacket" onClick={()=>{setPatch(null);root.current?.querySelector<HTMLDialogElement>('#jacket-modal')?.close();}}>{"×"}</button></header><div className="jacket-viewport"><aside className="patch-detail" id="patch-detail" hidden={patch === null}><div className="patch-detail-top"><span className="eyebrow">{"ACHIEVEMENT PATCH"}</span><button className="icon-button" id="close-patch" aria-label="Close patch details" onClick={()=>setPatch(null)}>{"×"}</button></div><div id="patch-detail-art" className={'patch-detail-art '+(patch?.className||'p1')}></div><h3 id="patch-detail-name">{patch?.name || 'Achievement patch'}</h3><p>{selectedAward?achievementLevelLabel(selectedAward.level)+" · "+(selectedRule?.howToEarn||"Previously awarded SingHUB patch."):"Tap an earned patch to see its award details."}</p>{selectedAward&&<p>{selectedAward.level>1?"First awarded "+readableAwardDate(selectedAward.awarded_at)+". Upgraded to "+achievementLevelLabel(selectedAward.level)+" on "+readableAwardDate(selectedAward.updated_at||selectedAward.awarded_at)+".":"Awarded "+readableAwardDate(selectedAward.awarded_at)+"."}{" Activity is singer-reported and not independently verified."}</p>}</aside><div className="jacket-zoom" id="jacket-zoom" style={{'--zoom':zoom} as CSSProperties}><MyJacket skin={skin} patches={patches} performanceStars={account?.performanceCount||0} onPatch={openPatch} /></div></div><footer className="modal-foot"><label htmlFor="zoom-range">{"Zoom"}</label><input id="zoom-range" type="range" min="1" max="2.4" defaultValue="1" step="0.1" onChange={event=>setZoom(Number(event.target.value))} /><span>{"Drag the slider, then scroll around the jacket."}</span><button className="button" type="button" data-account-action="export" disabled={!exportReady||exportStatus.busy} onClick={()=>root.current?.querySelector<HTMLButtonElement>("#jacket-export-portrait")?.click()}>{exportStatus.busy?"Preparing portrait…":"Export portrait"}</button>{exportStatus.error&&<p className="jacket-share-error" role="alert">{exportStatus.error}</p>}</footer></div></dialog>


{state.user?<MySingerQR alias={account?.alias||'Singer'}/>:null}
<AccountServiceDialog state={state} venues={venues} request={request} onClose={()=>setRequest(null)} onMessage={actions.toast} />
{actions.overlay}
</div>;
}

function UpcomingSingerTools({signedIn}: {signedIn: boolean}) {
  const [open, setOpen] = useState(false);
  function toggle() {
    setOpen(!open);
    if (!open) {
      try {
        trackEvent("singer_tools_open", {
          source: "mysinghub",
          account_state: signedIn ? "member" : "guest",
        });
      } catch {
        // Storage or analytics can be blocked. Keep the preview usable.
      }
    }
  }

  return (
    <section className="panel panel-bevel singer-tools-preview" id="premium" aria-labelledby="premium-title">
      <h2 id="premium-title">
        <button className="singer-tools-toggle" type="button" aria-expanded={open}
          aria-controls="singer-tools-details" onClick={toggle}>
          <span>{open ? "Hide upcoming Singer Tools" : "See which Singer Tools are coming soon"}</span>
          <span aria-hidden="true">{open ? "−" : "+"}</span>
        </button>
      </h2>
      <div id="singer-tools-details" hidden={!open}>
        <div className="premium-features"><article className="premium-feature"><i>{"∞"}</i><strong>{"Permanent Songbook"}</strong><p>{"Keep your songs, preferred keys, notes and tags beyond your 10 most recent performances."}</p></article><article className="premium-feature"><i>{"✓"}</i><strong>{"Who Has My Song?"}</strong><p>{"Match saved songs against connected venue catalogs before you go."}</p></article><article className="premium-feature"><i>{"♬"}</i><strong>{"Song Picker"}</strong><p>{"Narrow down your SingLIST when you can’t decide what to sing."}</p></article><article className="premium-feature"><i>{"✦"}</i><strong>{"Magic Mic"}</strong><p>{"Let SingHUB pick a song for you."}</p></article><article className="premium-feature"><i aria-hidden="true"><svg viewBox="0 0 32 32" width="1.1em" height="1.1em" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 6 7 8 4 14l4 3v9h16v-9l4-3-3-6-4-2-2 4h-6l-2-4Z"/><path d="M13 10v16M19 10v16M8 17l3-2M24 17l-3-2"/></svg></i><strong>{"Custom Jackets"}</strong><p>{"Unlock alternate materials, colors, layouts and personal nameplates."}</p></article><p className="free-forever"><b>{"Always free:"}</b>{" the denim My Jacket, performance stars, achievement patches, exports, saved venues and your 10 most recent songs."}</p></div>
      </div>
    </section>
  );
}
