import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {test} from 'node:test';
import ts from 'typescript';

function load(file, overrides={}) {
 const exports={};
 vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{
  exports,require:id=>id in overrides?overrides[id]:id.startsWith('@/')?load('src/'+id.slice(2)+'.ts',overrides):{},Intl,Date,Set,Map,console,
 });
 return exports;
}
const presentation=load('src/lib/v2/presentation.ts');
test('start-time buckets are exclusive across midnight and boundary times',()=>{
 const windows=['before-8','8-to-9','9-to-10','10-plus'];
 for(const [time,expected] of [['12 AM','10-plus'],['3:59 AM','10-plus'],['4 AM','before-8'],['7:59 PM','before-8'],['8 PM','8-to-9'],['9 PM','9-to-10'],['10 PM','10-plus'],['23:59','10-plus']]) {
  assert.deepEqual(windows.filter(window=>presentation.matchesKaraokeStart(time,window)),[expected],time);
 }
 assert.equal(presentation.matchesKaraokeStart('Unknown','before-8'),false);
});
const plus=load('src/lib/karaokePlusOverlap.ts');
const event=day=>({karaokeDay:day,recurring:true,recurrencePattern:'weekly'});
test('Karaoke+ requires karaoke on selected day; Backyard amenities stay independent',()=>{
 const events=[event('Thursday'),event('Saturday')];
 assert.equal(plus.plusNight('camels-bar-grill',events,'Thursday').eligible,true);
 assert.equal(plus.plusNight('camels-bar-grill',events,'Wednesday').eligible,false);
 assert.equal(plus.venueAmenities('camels-bar-grill').includes('Cornhole'),false,'unverified cornhole must not be advertised');
 assert.equal(plus.scheduledExtrasOnDay('camels-bar-grill','Wednesday').length,0);
 assert.equal(plus.scheduledExtrasOnDay('camels-bar-grill','Thursday').length,0,'unconfirmed football cannot create a day badge');
 assert.equal(plus.scheduledExtrasOnDay('camels-bar-grill','Saturday')[0].status,'venue_published');
});
test('programmed extras do not leak days or turn amenities into schedule badges',()=>{
 const events=['Tuesday','Wednesday','Thursday'].map(event);
 assert.match(plus.plusNight('hearth-house',events,'Tuesday').scheduled[0].title,/Trivia/);
 assert.equal(plus.plusNight('hearth-house',events,'Wednesday').scheduled.length,0);
 assert.ok(plus.plusNight('hearth-house',events,'Wednesday').eligible);
 assert.match(plus.plusNight('hearth-house',events,'Thursday').scheduled[0].title,/Steak/);
 assert.equal(plus.plusNight('unlisted',events,'Tuesday').eligible,false);
});

function routeFixture({webhookOk=true, emailOk=true,recipientSetting="owner@example.test"}={}) {
 const exports={},calls=[];
 const env={SINGHUB_SUBMISSIONS_WEBHOOK_URL:'https://inbox.example.test',SINGHUB_SUBMISSIONS_WEBHOOK_SECRET:'fixture',RESEND_API_KEY:'fixture',SINGHUB_SUBMISSIONS_TO:recipientSetting,SINGHUB_SUBMISSIONS_FROM:'SingHUB <notify@example.test>'};
 const mockFetch=async(url,init)=>{calls.push({url,body:JSON.parse(init.body)});return url===env.SINGHUB_SUBMISSIONS_WEBHOOK_URL?new Response(JSON.stringify({ok:webhookOk}),{status:webhookOk?200:500}):new Response('{}',{status:emailOk?200:500});};
 const alerts={};
 vm.runInNewContext(ts.transpileModule(readFileSync('src/lib/operationalAlerts.server.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{
  exports:alerts,require:()=>({}),process:{env},fetch:mockFetch,AbortSignal,console:{error(){}},
 });
 vm.runInNewContext(ts.transpileModule(readFileSync('src/app/api/submit-listing/route.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{
  exports,process:{env},console:{error(){}},require:id=>{
   if(id==='@/lib/operationalAlerts.server')return alerts;
   if(id==='@/lib/listingReviewEvidence')return load('src/lib/listingReviewEvidence.ts');
   if(id==='next/server')return {NextResponse:{json:Response.json}};
   throw new Error('Unexpected submit-listing dependency: '+id);
  },
  fetch:mockFetch,URL,
 });
 const submit=contact=>exports.POST(new Request('https://singhub.example.test/api/submit-listing',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({submissionType:'activity_search_request',notes:'Please find bowling in La Mesa this weekend.',submitterContact:contact,sourceLink:'/backyard'})}));
 const submitPayload=payload=>exports.POST(new Request('https://singhub.example.test/api/submit-listing',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)}));
 return {calls,submit,submitPayload};
}
test('normal optional email passes and request reaches inbox plus owner notification',async()=>{
 for(const contact of ['you@example.com','singer@example.com','']){
  const {calls,submit}=routeFixture();assert.equal((await submit(contact)).status,200);
  assert.equal(calls.length,2);assert.equal(calls[0].body.payload.submitterContact,contact);
  assert.equal(calls[1].url,'https://api.resend.com/emails');
  assert.deepEqual(Array.from(calls[1].body.to),['owner@example.test','hello@singhub.app']);
  assert.match(calls[1].body.text,/bowling in La Mesa/);
 }
});
test('invalid contact is rejected before external writes; inbox failure is not success',async()=>{
 const bad=routeFixture();assert.equal((await bad.submit('bad email')).status,400);assert.equal(bad.calls.length,0);
 const failed=routeFixture({webhookOk:false});assert.equal((await failed.submit('you@example.com')).status,502);assert.equal(failed.calls.length,1);
});
test('saved request remains successful if optional email transport fails',async()=>{
 const {calls,submit}=routeFixture({emailOk:false});assert.equal((await submit('you@example.com')).status,200);assert.equal(calls.length,2);
});
test('support reports are saved and notify the operator, without requiring sign-in',async()=>{
 const {calls,submitPayload}=routeFixture();
 const result=await submitPayload({submissionType:'support_request',venueName:'SingHUB support',supportCategory:'sign_in',notes:'The email code expired when I returned to the account page.',sourceLink:'/account'});
 assert.equal(result.status,200);
 assert.equal(calls.length,2);
 assert.equal(calls[0].body.payload.submissionType,'support_request');
 assert.match(calls[1].body.subject,/support.*sign-in/);
});
test('venue claim and Partner review submissions are independent of paid activation',async()=>{
 for(const submissionType of ['venue_claim_request','venue_partner_inquiry']){
  const {calls,submitPayload}=routeFixture();
  const result=await submitPayload({submissionType,venueName:'Example Bar',notes:'Owner requests personal review of the karaoke schedule and venue profile.',submitterContact:'owner@example.com'});
  assert.equal(result.status,200);
  assert.equal(calls.length,2);
  assert.match(calls[1].body.subject,submissionType==='venue_claim_request'?/claim requires verification/:/Partner inquiry/);
 }
});
test('invalid category and claim without contact are rejected before any external submission',async()=>{
 const {calls,submitPayload}=routeFixture();
 const invalid=await submitPayload({submissionType:'support_request',supportCategory:'magic-token',notes:'Cannot sign into the application after verification.'});
 assert.equal(invalid.status,400);
 const anonymous=await submitPayload({submissionType:'venue_claim_request',venueName:'Example Bar',notes:'I own this venue and would like to claim the listing.'});
 assert.equal(anonymous.status,400);
 assert.equal(calls.length,0);
});
test('all independent hero keys survive V2 integration',()=>{
 const {SITE_HERO_KEYS}=load('src/lib/hostMedia.ts');
 for(const key of ['singhub-backyard-hero','singhub-radar-hero','singhub-neighborhoods-hero','singhub-san-diego-karaoke-hero','singhub-partner-offers-hero'])assert.ok(SITE_HERO_KEYS.includes(key),key);
});

test('legacy venue listings still notify the operator when optional recipients are empty',async()=>{
 const {calls,submitPayload}=routeFixture({recipientSetting:''});
 const r=await submitPayload({submissionType:'venue_listing',venueName:'Example Venue',notes:'Verified details for review',submitterContact:'owner@example.com'});
 assert.equal(r.status,200);assert.equal(calls.length,2);assert.deepEqual(Array.from(calls[1].body.to),['hello@singhub.app']);assert.match(calls[1].body.subject,/Venue listing/);
});

test('non-object submissions are rejected without persistence or notifications',async()=>{
 for(const value of [null,[],7,'text']){const {calls,submitPayload}=routeFixture();assert.equal((await submitPayload(value)).status,400);assert.equal(calls.length,0);}
});

test('source-backed listing reports reach the existing inbox and operator with original page and evidence separate',async()=>{
 const shared={listingEvidenceVersion:1,notes:'Wednesday karaoke time needs correction.',evidenceSource:'The KJ confirmed the change in person.',sourceLink:'/hosts/example',listingEntityType:'host'};
 for(const type of ['support_request','claim_update','venue_claim_request']){
  const {calls,submitPayload}=routeFixture();
  const payload={...shared,submissionType:type,supportCategory:'listing',venueName:'Example Bar',submitterContact:type==='support_request'?'':'owner@example.com'};
  assert.equal((await submitPayload(payload)).status,200,type);
  assert.equal(calls.length,2);
  const saved=calls[0].body.payload;
  assert.equal(saved.sourceLink,shared.sourceLink);
  assert.equal(saved.evidenceSource,shared.evidenceSource);
  assert.match(saved.notes,/Wednesday karaoke time needs correction/);
  assert.match(saved.notes,/Reported information source \(unverified\): The KJ confirmed the change in person\./);
  assert.match(saved.notes,/Evidence received \(UTC\): \d{4}-\d{2}-\d{2}T/);
  assert.match(calls[1].body.text,/The KJ confirmed the change in person/);
 }
});
test('versioned listing reports with missing or invalid evidence fail before external writes',async()=>{
 const base={submissionType:'support_request',supportCategory:'listing',venueName:'Example Bar',notes:'Wednesday karaoke time needs correction.',sourceLink:'/venues/example',listingEvidenceVersion:1,listingEntityType:'venue'};
 for(const changes of [{evidenceSource:''},{evidenceSource:'x'.repeat(351)},{evidenceSource:'Flyer',listingEntityType:'invalid'},{evidenceSource:'Flyer',listingEvidenceVersion:2}]){
  const {calls,submitPayload}=routeFixture();
  assert.equal((await submitPayload({...base,...changes})).status,400);
  assert.equal(calls.length,0);
 }
});

test('community area tips need a place and independent lead with a source',async()=>{
 const payload={submissionType:'support_request',supportCategory:'listing',listingEvidenceVersion:1,sourceLink:'/',evidenceSource:'Saw a flyer outside the room.',areaTip:{city:'Exampleville',state:'ca',clue:'Example Room'}};
 const {calls,submitPayload}=routeFixture();
 for(const change of [
  {areaTip:{...payload.areaTip,clue:''}}, {areaTip:{...payload.areaTip,clue:'exampleville'}},
  {areaTip:{...payload.areaTip,state:''}}, {areaTip:{...payload.areaTip,city:' '}},
  {listingEvidenceVersion:undefined}, {evidenceSource:''}, {supportCategory:'other'}
 ])assert.equal((await submitPayload({...payload,...change})).status,400);
 assert.equal(calls.length,0);
 assert.equal((await submitPayload(payload)).status,200);
 assert.equal(calls.length,2);
 const review=calls[0].body.payload;
 assert.equal(review.neighborhood,'Exampleville, CA');
 assert.match(review.notes,/Local lead: Example Room/);
 assert.match(review.notes,/unverified.*Saw a flyer/);
 assert.match(review.notes,/Evidence received \(UTC\)/);
});
