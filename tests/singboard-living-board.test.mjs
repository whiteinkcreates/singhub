import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

const source = readFileSync(new URL("../src/lib/singboard/flyerExtraction.ts", import.meta.url), "utf8");
const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const fixtureModule = { exports: {} };
new Function("module", "exports", output)(fixtureModule, fixtureModule.exports);
const { normalizeFlyerFields, uniqueIdentityMatch } = fixtureModule.exports;

test("flyer extraction never guesses dates and rejects invalid calendar days", () => {
  const fields=normalizeFlyerFields({
    title: "Halloween Karaoke", eventDates:["2026-10-31","2026-02-30","October 23","2026-10-31"],
    venueName:"Handlery Hotel Ballroom", hostName:"Jen Sing",
  });
  assert.deepEqual(fields.eventDates, ["2026-10-31"]);
  assert.equal(fields.hostName, "Jen Sing");
  assert.equal(fields.linkUrl, "");
  assert.equal(fields.neighborhood, "");
});

test("untrusted flyer output cannot inject script, data or unsafe links", () => {
  for(const link of ["javascript:alert(1)","data:text/html,bad","file:///etc/passwd","/not-fully-qualified"]) {
    assert.equal(normalizeFlyerFields({ linkUrl:link }).linkUrl, "");
  }
  assert.equal(normalizeFlyerFields({ linkUrl:"https://singhub.app/events" }).linkUrl,"https://singhub.app/events");
});

test("canonical profile matching requires one unambiguous exact identity", () => {
  const venues=[{name:"The Mesa Bar & Grill",id:"mesa"},{name:"The Mesa Bar & Grill",id:"different"}];
  assert.equal(uniqueIdentityMatch("The Mesa Bar and Grill",venues,venue=>[venue.name]),undefined);
  assert.deepEqual(uniqueIdentityMatch("The Mesa Bar & Grill",venues.slice(0,1),venue=>[venue.name]),venues[0]);
  assert.equal(uniqueIdentityMatch("Mesa",venues.slice(0,1),venue=>[venue.name]),undefined);
});

test("publishing requires authenticated contributor and server-side canonical ownership", () => {
  const route=readFileSync(new URL("../src/app/api/singboard/publish/route.ts",import.meta.url),"utf8");
  assert.match(route,/getAuthorizedSingBoardPoster/);
  assert.match(route,/Your posting access is not linked to a public venue/);
  assert.match(route,/You cannot post as another KJ/);
  assert.match(route,/reviewStatus: poster.poster_type === "admin" \? "verified" : "pending"/);
  assert.match(route,/safeLink\(linkUrl\)/);
});

test("AI extraction is contributor gated and keeps API key server-side", () => {
  const route=readFileSync(new URL("../src/app/api/singboard/extract/route.ts",import.meta.url),"utf8");
  assert.match(route,/getAuthorizedSingBoardPoster\(accessCode\)/);
  assert.match(route,/process.env.OPENAI_API_KEY/);
  assert.match(route,/store: false/);
  assert.match(route,/normalizeFlyerFields/);
});

test("SingBOARD uses the shared stationary hero and sliding content surface", () => {
  const page=readFileSync(new URL("../src/app/singboard/page.tsx",import.meta.url),"utf8");
  const css=readFileSync(new URL("../src/components/singboard/living-board.css",import.meta.url),"utf8");
  assert.match(page,/data-scroll-page="singboard"/);
  assert.match(page,/data-page-hero=""/);
  assert.match(page,/data-page-surface=""/);
  assert.match(page,/SINGBOARD_STICKER_ART/);
  assert.match(page,/SITE_SINGBOARD_HERO_KEY/);
  assert.match(page,/<HeroScrollCue\s*\/>/);
  assert.doesNotMatch(page,/sb-paper|sb-masthead/);
  assert.match(css,/position:sticky/);
  assert.match(css,/background:transparent/);
  assert.match(css,/\.sb-page \.sb-shell/);
});

test("mobile SingBOARD uses full-height stage with uncropped image fit", () => {
  const page=readFileSync(new URL("../src/app/singboard/page.tsx",import.meta.url),"utf8");
  const css=readFileSync(new URL("../src/components/singboard/living-board.css",import.meta.url),"utf8");
  const shared=readFileSync(new URL("../src/components/layout/mainPageHero.css",import.meta.url),"utf8");
  assert.match(page,/className="sb-hero__backdrop"/);
  assert.match(page,/className="sb-hero__image"/);
  assert.match(css,/\.sb-page \.sb-hero__image\s*\{\s*object-fit:contain/);
  assert.match(css,/\.sb-hero__backdrop\s*\{/);
  assert.match(shared,/--main-hero-height:calc\(100svh/);
  assert.doesNotMatch(css,/--main-hero-height:clamp\(/);
  assert.doesNotMatch(css,/\.sb-page \[data-page-hero\] \[data-hero-copy\]\.sb-hero__copy\s*\{\s*width:min\(390px/);
});

test("public venue reads never archive SingBOARD flyers as a side effect", () => {
  const repository=readFileSync(new URL("../src/lib/singboard/repository.ts",import.meta.url),"utf8");
  const publicReads=repository.slice(repository.indexOf("export async function getActiveSingBoardFlyers"),repository.indexOf("export async function getSingBoardEvent"));
  const venuePage=readFileSync(new URL("../src/app/venues/[slug]/page.tsx",import.meta.url),"utf8");
  assert.doesNotMatch(publicReads,/\.update\(/,"GET requests must not perform archive writes");
  assert.match(publicReads,/\.gte\("event_date",sanDiegoDate\(\)\)/,"expired flyers are excluded at read time");
  assert.match(publicReads,/getActiveVenueSingBoardFlyers/);
  assert.match(publicReads,/\.eq\("venue_slug",venueSlug\)/);
  assert.match(publicReads,/\.ilike\("venue_name",venueName\)/);
  assert.match(publicReads,/\.eq\("review_status","verified"\)/);
  assert.match(venuePage,/getActiveVenueSingBoardFlyers\(venue\.slug, venue\.venueName\)/);
  assert.doesNotMatch(venuePage,/getActiveSingBoardFlyers\(\)/);
});


test("uploaded artwork renders as a flyer and links from the venue calendar", () => {
 const board=readFileSync(new URL("../src/components/singboard/LivingSingBoard.tsx",import.meta.url),"utf8");
 const venue=readFileSync(new URL("../src/components/v2/EditorialVenueTemplate.tsx",import.meta.url),"utf8");
 const thumbs=readFileSync(new URL("../src/components/v2/VenueFlyerLinks.tsx",import.meta.url),"utf8");
 const event=readFileSync(new URL("../src/app/events/[id]/page.tsx",import.meta.url),"utf8");
 assert.ok(board.includes('const posterIsImage=Boolean(post.imageUrl)'));
 assert.ok(board.includes('Original flyer image'));
 assert.ok(board.includes('Post-it / community note'));
 assert.ok(venue.includes('<VenueFlyerLinks posts={flyerPosts}/>'));
 assert.ok(venue.indexOf('<VenueFlyerLinks posts={flyerPosts}/>')>venue.indexOf('<VenueMonthlyCalendar'));
 assert.ok(venue.includes('notePosts.map('));
 assert.ok(thumbs.includes('post.reviewStatus==="verified"'));
 assert.ok(thumbs.includes('object-contain'));
 assert.ok(thumbs.includes('"/events/"+encodeURIComponent(post.id)'));
 assert.ok(event.includes('event.imageUrl&&<img'));
});

test("SingBOARD preserves the featured-event fallback and text-only note styling", () => {
 const board=readFileSync(new URL("../src/components/singboard/LivingSingBoard.tsx",import.meta.url),"utf8");
 const css=readFileSync(new URL("../src/components/singboard/living-board.css",import.meta.url),"utf8");
 assert.ok(board.includes('filtered.find(post=>/monthly mic #001/i.test(post.title))||'));
 assert.ok(board.includes('const notes=rest.filter(post=>!post.imageUrl)'));
 assert.ok(css.includes('.sb-poster__media:not(.sb-poster__media--note)'));
});
