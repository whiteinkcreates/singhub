import { chromium } from "playwright";
import assert from "node:assert/strict";
import {mkdirSync} from "node:fs";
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
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"),"https://singhub.app/oregon");
    assert.match(await page.locator('meta[name="robots"]').getAttribute("content"),/index, follow/);
    assert.equal(await page.locator("#christmas").count(),1);
    assert.equal(await page.locator("#regular").count(),1);
    assert.equal(await page.locator("#regular article").count(),14);
    assert.ok(await page.locator("#christmas").innerText().then(s=>s.includes("Holiday beta.")));
    assert.ok(await page.locator("#regular").innerText().then(s=>s.includes("Corey's Bar & Grill")&&s.includes("The Astro Lounge")));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"horizontal overflow");
    await page.screenshot({path:"/tmp/oregon-beta-qa/"+label+".png",fullPage:true});
    await page.locator('a[href="#regular"]').first().click();
    assert.equal(new URL(page.url()).hash,"#regular");
    await page.goto(base+"/oregon/venues/coreys");
    await page.getByRole("heading",{name:"Corey\u0027s Bar & Grill"}).waitFor();
    assert.equal(await page.locator("#pin-form select").first().inputValue(),"coreys");
    assert.ok(await page.locator("#singboard").innerText().then(s=>s.includes("No reviewed pins yet")));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await page.screenshot({path:"/tmp/oregon-beta-qa/"+label+"-venue.png",fullPage:true});
    await page.close();
  }
  const context=await browser.newContext();
  const response=await context.request.get(base+"/sitemap.xml");
  assert.ok(response.ok());
  assert.ok((await response.text()).includes("https://singhub.app/oregon"));
} finally {await browser.close();}
