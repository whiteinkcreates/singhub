import { chromium } from "playwright";
import assert from "node:assert/strict";
import {mkdirSync,readFileSync} from "node:fs";
const schedule=JSON.parse(readFileSync(new URL("../src/app/oregon/schedule.json",import.meta.url),"utf8"));
const coordinates=JSON.parse(readFileSync(new URL("../src/app/oregon/coordinates.json",import.meta.url),"utf8"));
assert.ok(schedule.venues.every(v=>typeof v.description==="string"&&v.description.trim().length>30),"Every public Oregon venue needs a meaningful description");
const mapped=(date,includeChanges=false)=>schedule.venues.filter(v=>coordinates[v.id]?.address===v.address&&(!date||schedule.holiday.some(h=>h.venueId===v.id&&h.date===date&&(includeChanges||["confirmed","advertised"].includes(h.status))))).length;
const browser=await chromium.launch({headless:true});
const base="http://127.0.0.1:3100";
mkdirSync("/tmp/oregon-beta-qa",{recursive:true});
try{
  for(const [label,width,height] of [["mobile",390,844],["desktop",1280,900]]){
    const page=await browser.newPage({viewport:{width,height}});
    const response=await page.goto(base+"/oregon",{waitUntil:"domcontentloaded"});
    assert.equal(response.status(),200);
    await page.getByRole("heading",{name:/Find karaoke in Bend/}).waitFor();
    assert.match(await page.title(),/Karaoke in Bend/);
    assert.equal(await page.locator("#oregon-hero img").count(),1);
    assert.ok((await page.locator("#oregon-hero").boundingBox()).height>=350);
    await page.locator("#oregon-hero img").evaluate(img=>img.decode());
    const hero = page.locator("#oregon-hero");
    if(await hero.getAttribute("data-oregon-default-art")!==null){
      const source=await hero.locator("img").evaluate(img=>img.currentSrc);
      assert.ok(source.endsWith("karaoke-alley-mic.webp"),source);
    }
    const santa = page.locator('#christmas img[alt*="Santa"]');
    assert.equal(await santa.count(),1);
    assert.equal(await page.locator("#christmas > #christmas-hero img").count(),1);
    assert.ok(await page.locator("#christmas").evaluate(section=>section.firstElementChild?.id==="christmas-hero"),"Santa is the first element of Christmas Week");
    await santa.scrollIntoViewIfNeeded();
    await santa.evaluate(img=>img.decode());
    assert.ok((await santa.boundingBox()).width >= (await page.locator("#christmas").boundingBox()).width*0.95,"Santa hero spans the guide width");
    await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
    await page.waitForFunction(()=>window.scrollY===0);
    assert.ok((await santa.getAttribute("src")).includes("christmas-santa-flyover.webp"));
    const before=await hero.boundingBox();
    const sheetBefore=await page.locator("#oregon-sheet").boundingBox();
    await page.evaluate(()=>window.scrollTo(0,220));
    await page.waitForFunction(()=>window.scrollY>=200);
    const after=await hero.boundingBox();
    const sheetAfter=await page.locator("#oregon-sheet").boundingBox();
    assert.ok(Math.abs(after.y-before.y)<=2,"sticky hero must remain still while scrolling");
    assert.ok(sheetAfter.y<sheetBefore.y-150,"content sheet must rise over hero");
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.waitForFunction(()=>window.scrollY===0);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"),"https://singhub.app/oregon");
    assert.match(await page.locator('meta[name="robots"]').getAttribute("content"),/index, follow/);
    assert.equal(await page.locator("#christmas").count(),1);
    assert.equal(await page.locator("#regular").count(),1);
    assert.equal(await page.locator("#regular article").count(),schedule.venues.length);
    // Every visible holiday performer card is a show, never a cancellation or unresolved event.
    for(const event of schedule.holiday){
      const venue=schedule.venues.find(v=>v.id===event.venueId);
      const card=page.locator("#day-"+event.date+" article").filter({hasText:venue.name});
      if(["confirmed","advertised"].includes(event.status)){
        assert.equal(await card.count(),1,venue.name);
        assert.ok((await card.textContent()).includes(event.time));
      }else{
        assert.equal(await card.count(),0,venue.name+" must not be in the show lineup");
      }
    }
    const changes=page.locator("#holiday-changes");
    assert.equal(await changes.getAttribute("open"),null);
    assert.ok((await changes.textContent()).includes("The Commonwealth Pub"));
    assert.ok((await changes.textContent()).includes("Cancelled / closed"));
    await changes.locator("summary").click();
    assert.ok(await changes.getByText("The Commonwealth Pub",{exact:true}).isVisible());
    await changes.locator("summary").click();
    const commonSat=page.locator("#day-2026-12-26 article").filter({hasText:"The Commonwealth Pub"});
    assert.ok((await commonSat.textContent()).includes("Will Walsh"));
    assert.ok((await page.locator("#day-2026-12-24").textContent()).includes("No dated karaoke announcement yet"));
    assert.equal(await page.locator("#day-2026-12-24 article").count(),0);
    assert.ok(await page.locator("#regular").innerText().then(s=>s.includes("Corey's Bar & Grill")&&s.includes("The Astro Lounge")));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"horizontal overflow");
    await page.screenshot({path:"/tmp/oregon-beta-qa/"+label+".png",fullPage:true});
    const day=page.locator("#day-2026-12-25");
    const earlier=page.locator("details").filter({has:page.getByText("Earlier this week",{exact:true})});
    if(await day.isHidden() && await earlier.count()) await earlier.locator("summary").first().click();
    await day.getByText("Share this lineup",{exact:true}).click();
    await day.getByRole("button",{name:"Save Story image"}).waitFor();
    const downloadPromise=page.waitForEvent("download");
    await day.getByRole("button",{name:"Save Story image"}).click();
    const download=await downloadPromise;
    assert.equal(download.suggestedFilename(),"SingHUB-Oregon-2026-12-25.png");
    // The sticky hero is deliberately covered by the sheet after scrolling.
    // Return to the top before testing its visible navigation CTA.
    await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
    await page.waitForFunction(()=>window.scrollY===0);
    await page.locator('#oregon-hero a[href="#regular"]').click();
    assert.equal(new URL(page.url()).hash,"#regular");
    await page.getByRole("button",{name:"Map view"}).click();
    await page.locator(".leaflet-marker-icon").first().waitFor({timeout:30000});
    assert.equal(await page.locator(".leaflet-marker-icon").count(),mapped());
    assert.equal(await page.getByRole("list",{name:"Matching venue links"}).locator("li").count(),schedule.venues.length);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"map horizontal overflow");
    await page.screenshot({path:"/tmp/oregon-beta-qa/"+label+"-map.png",fullPage:true});
    await page.getByLabel("Holiday date").selectOption("2026-12-24");
    await page.getByText(/No dated karaoke shows found/).waitFor();
    assert.equal(await page.locator(".leaflet-marker-icon").count(),0);
    await page.getByLabel("Holiday date").selectOption("2026-12-25");
    await page.waitForFunction(n=>document.querySelectorAll(".leaflet-marker-icon").length===n,mapped("2026-12-25"));
    const showLinks=page.getByRole("list",{name:"Matching venue links"});
    assert.match(await showLinks.innerText(),/Bunk\+Brew/);
    assert.doesNotMatch(await showLinks.innerText(),/Cancelled \/ closed|Conflicting information/);
    await page.getByLabel("Include cancellations and unresolved schedules").check();
    await page.waitForFunction(n=>document.querySelectorAll(".leaflet-marker-icon").length===n,mapped("2026-12-25",true));
    assert.match(await showLinks.innerText(),/Cancelled \/ closed/);
    await page.getByLabel("Include cancellations and unresolved schedules").uncheck();
    await page.getByRole("combobox",{name:/Town/}).selectOption("La Pine");
    await page.getByText(/No dated karaoke shows found/).waitFor();
    assert.equal(await page.locator(".leaflet-marker-icon").count(),0);
    await page.getByRole("button",{name:"List view"}).click();
    await page.locator("#regular article").first().waitFor();
    await page.goto(base+"/oregon/venues/commonwealth");
    await page.getByRole("heading",{name:"The Commonwealth Pub"}).waitFor();
    await page.getByText(schedule.venues.find(v=>v.id==="commonwealth").description,{exact:true}).waitFor();
    await page.goto(base+"/oregon/venues/coreys");
    await page.getByRole("heading",{name:"Corey\u0027s Bar & Grill"}).waitFor();
    assert.equal(await page.locator("#pin-form select").first().inputValue(),"coreys");
    assert.ok(await page.locator("#singboard").innerText().then(s=>s.includes("No reviewed pins yet")));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    const form=page.locator("#pin-form");
    assert.equal(await form.locator("details").getAttribute("open"),null);
    assert.equal(await form.locator('[name="name"]').getAttribute("required"),null);
    let submitted;
    await page.route("**/api/submit-listing",async route=>{
      submitted=route.request().postDataJSON();
      await route.fulfill({status:200,contentType:"application/json",body:JSON.stringify({ok:true})});
    });
    await form.getByLabel("Update type").selectOption("Cancellation / closure");
    await form.getByLabel("Event date (if applicable)").fill("2026-12-25");
    await form.getByLabel("What should singers know?").fill("ISOLATED BROWSER TEST ONLY: hypothetical cancellation");
    await form.getByRole("button",{name:"Submit pin"}).click();
    await form.getByText("Pin submitted for review.",{exact:false}).waitFor();
    assert.equal(submitted.submissionType,"support_request");
    assert.equal(submitted.supportCategory,"listing");
    assert.equal(submitted.venueName,"Corey's Bar & Grill");
    assert.equal(submitted.submitterContact,"");
    assert.match(submitted.notes,/2026-12-25/);
    assert.equal(await page.locator("#singboard article").count(),0,"No mock submission published");
    await page.screenshot({path:"/tmp/oregon-beta-qa/"+label+"-venue.png",fullPage:true});
    await page.close();
  }
  const context=await browser.newContext();
  const response=await context.request.get(base+"/sitemap.xml");
  assert.ok(response.ok());
  assert.ok((await response.text()).includes("https://singhub.app/oregon"));
} finally {await browser.close();}
