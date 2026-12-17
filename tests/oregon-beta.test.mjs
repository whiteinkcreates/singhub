import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read = path => readFileSync(new URL("../"+path, import.meta.url),"utf8");
const data=JSON.parse(read("src/app/oregon/schedule.json"));
const page=read("src/app/oregon/page.tsx");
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
