import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read = path => readFileSync(new URL("../"+path, import.meta.url),"utf8");
const data=JSON.parse(read("src/app/oregon/schedule.json"));
const page=read("src/app/oregon/page.tsx");
const existsHolidaySplit=()=>page.includes("event.date === date && isShow(event)") && page.includes("!isShow(event)") && page.includes("Holiday archived={false} today={today}/><Regular/><OregonSingBoard/>");
test("Oregon holiday and regular evidence remain separate and identifiable",()=>{
  const ids=new Set();
  for(const v of data.venues){
    assert.ok(!ids.has(v.id)); ids.add(v.id);
    assert.ok(v.name&&v.address&&v.city&&v.schedule);
    assert.ok(["venue","organizer","reported","conflict"].includes(v.evidence));
    assert.equal(new URL(v.source).protocol,"https:");
    assert.equal(new URL(v.contact).protocol,"https:");
  }
  const eventIds=new Set();
  for(const e of data.holiday){
    assert.ok(!eventIds.has(e.id)); eventIds.add(e.id);
    assert.ok(ids.has(e.venueId));
    assert.ok(e.date>=data.holidayStart&&e.date<=data.holidayEnd);
    assert.ok(["confirmed","advertised","cancelled","conflict"].includes(e.status));
    assert.equal(new URL(e.source).protocol,"https:");
    assert.ok(e.note&&e.time);
    if(e.status==="confirmed"||e.status==="cancelled") assert.ok(e.confirmedOn&&e.confirmation,"direct dated holiday evidence required");
  }
  assert.ok(!page.includes("scout_leads"));
  assert.ok(page.includes("data.holiday.filter"));
  assert.ok(page.includes("Normal weekly hours do not guarantee Christmas week karaoke"));
});
test("Oregon is crawlable with a canonical standalone route",()=>{
  assert.match(page,/canonical: "\/oregon"/);
  assert.match(page,/robots: \{ index: true, follow: true \}/);
  assert.ok(page.includes("application/ld+json"));
  assert.ok(read("src/app/sitemap.ts").includes('"/oregon"'));
  assert.ok(read("src/components/layout/ProductionChrome.tsx").includes("path==='/oregon'"));
});

test("Oregon SingBOARD only displays reviewed public allowlist and submits privately",()=>{
 const board=read("src/app/oregon/OregonSingBoard.tsx");
 const pins=JSON.parse(read("src/app/oregon/pins.json"));
 const form=read("src/app/oregon/OregonPinForm.tsx");
 for(const p of pins){assert.ok(p.reviewedOn&&p.source&&p.venueId);assert.ok(!p.contact&&!p.email);}
 assert.ok(board.includes("pins.filter"));
 assert.ok(form.includes('submissionType:"support_request"'));
 assert.ok(form.includes('supportCategory:"listing"'));
 assert.ok(form.includes("Pin submitted for review"));
 assert.ok(!form.includes("/api/singboard/publish"));
 assert.ok(page.includes("OregonSingBoard"));
 assert.ok(read("src/app/oregon/venues/[slug]/page.tsx").includes("venueId={v.id}"));
});

test("Oregon hero is independently editable and retains SEO copy",()=>{
 assert.ok(page.includes('id="oregon-hero"'));
 assert.ok(page.includes('getHostMediaSettings(SITE_OREGON_HERO_KEY)'));
 assert.ok(page.includes('hero?.heroPlacement'));
 const heroSection=page.slice(page.indexOf('id="oregon-hero"'),page.indexOf('id="oregon-sheet"'));
 const holidaySection=page.slice(page.indexOf('function Holiday('),page.indexOf('function Regular('));
 assert.ok(heroSection.includes("karaoke-alley-mic.webp"));
 assert.ok(!heroSection.includes("christmas-santa-flyover"));
 assert.ok(holidaySection.includes("christmas-santa-flyover.webp"));
 assert.ok(holidaySection.indexOf('id="christmas-hero"') < holidaySection.indexOf('id="christmas-heading"'));
 assert.ok(holidaySection.indexOf('christmas-santa-flyover.webp') < holidaySection.indexOf('aria-label="Christmas week dates"'));
 assert.ok(page.includes('event.status==="confirmed" || event.status==="advertised"'));
 assert.ok(page.includes('id="holiday-changes"'));
 assert.ok(existsHolidaySplit());
 assert.ok(page.includes('data-scroll-page="oregon"')&&page.includes("data-page-hero")&&page.includes("data-page-surface"));
 assert.equal(readFileSync(new URL("../public/images/oregon/karaoke-alley-mic.webp",import.meta.url)).subarray(8,12).toString(),"WEBP");
 const style=read("src/components/layout/mainPageHero.css");
 assert.ok(style.includes('[data-scroll-page="oregon"]')&&style.includes("100svh")&&style.includes("position:sticky"));
 assert.equal(readFileSync(new URL("../public/images/oregon/christmas-santa-flyover.webp",import.meta.url)).subarray(8,12).toString(),"WEBP");
 assert.ok(read("src/components/admin/MainHeroEditor.tsx").includes("karaoke-alley-mic.webp"));
 assert.ok(read("src/lib/hostMedia.ts").includes("SITE_OREGON_HERO_KEY] as const"));
 assert.ok(read("src/components/admin/MainHeroEditor.tsx").includes('path:"/oregon"'));
 assert.ok(read("src/app/api/admin/host-profiles/route.ts").includes("revalidatePath('/oregon')"));
});

test("Oregon map coordinates are separate, sourced and address-bound",()=>{
 const coordinates=JSON.parse(read("src/app/oregon/coordinates.json"));
 const explorer=read("src/app/oregon/OregonVenueExplorer.tsx");
 const map=read("src/app/oregon/OregonMapClient.tsx");
 assert.equal(Object.keys(coordinates).length,data.venues.length);
 for(const v of data.venues){
   const point=coordinates[v.id];
   assert.equal(point.address,v.address);
   assert.ok(point.latitude>43&&point.latitude<45);
   assert.ok(point.longitude>-122&&point.longitude<-120);
   assert.equal(new URL(point.source).protocol,"https:");
   assert.ok(point.method&&point.reviewedOn);
 }
 assert.ok(explorer.includes('useState<"list"|"map">("list")'));
 assert.ok(explorer.includes("loc.address===entry.venue.address"));
 assert.ok(explorer.includes("h.date===date"));
 assert.ok(explorer.includes('useState(false)') && explorer.includes('includeChanges || h.status==="confirmed" || h.status==="advertised"'));
 assert.ok(explorer.includes("This does not mean venues are closed."));
 assert.ok(map.includes("SingHubBasemap")&&map.includes("createVenueMapPin"));
});

test("Oregon rollout keeps moderation, sharing, attribution and season transition scoped",()=>{
 const form=read("src/app/oregon/OregonPinForm.tsx");
 const share=read("src/app/oregon/OregonDayShare.tsx");
 const analytics=read("src/lib/analytics.ts");
 const provider=read("src/components/analytics/AnalyticsProvider.tsx");
 assert.ok(form.includes("<details")&&form.includes("Missing venue / feedback"));
 assert.ok(!form.includes('name="name" required'));
 assert.ok(form.includes('trackEvent("oregon_pin_submit",{venue_slug:v?.id,update_type:val("type")})'));
 assert.ok(share.includes("canvas.width=1080;canvas.height=1920")&&share.includes("utm_campaign=oregon_christmas_2026"));
 assert.ok(share.includes("Conflicting information")&&share.includes("Cancelled / closed")&&share.includes("Regular schedules are not holiday confirmations."));
 assert.ok(page.includes("OregonDayShare date={date}")&&page.includes("generateMetadata()"));
 assert.ok(page.includes("archived ? regularTitle : seasonalTitle")&&page.includes("Direct evidence reviewed"));
 assert.ok(provider.includes("oregon_guide_view")&&provider.includes("oregon_venue_view")&&provider.includes("oregon_venue_open"));
 assert.ok(analytics.includes('market:"central-oregon"'));
});


test("Capitol holiday hours and host links reflect direct December 21 confirmation",()=>{
 const venue=data.venues.find(v=>v.id==="capitol");
 assert.ok(venue.schedule.includes("8 PM to close"));
 assert.equal(venue.hostInstagram,"https://www.instagram.com/lorinatzen/");
 assert.equal(venue.hostSoundCloud,"https://soundcloud.com/lorinatzen/");
 for(const date of ["2026-12-22","2026-12-23"]){
  const event=data.holiday.find(e=>e.venueId==="capitol"&&e.date===date);
  assert.equal(event.status,"confirmed");assert.equal(event.time,"8 PM to close");
 }
 const eve=data.holiday.find(e=>e.venueId==="capitol"&&e.date==="2026-12-24");
 assert.equal(eve.status,"cancelled");assert.equal(eve.time,"No karaoke");
 const profile=read("src/app/oregon/venues/[slug]/page.tsx");
 assert.ok(profile.includes("KJ Instagram")&&profile.includes("KJ SoundCloud"));
});
