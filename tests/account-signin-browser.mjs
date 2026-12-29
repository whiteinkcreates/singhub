import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';

const base=process.env.ACCOUNT_QA_BASE_URL||'http://127.0.0.1:3118';
const out='.account-signin-qa';
const server=process.env.ACCOUNT_QA_BASE_URL?null:spawn(process.execPath,['node_modules/next/dist/bin/next','start','--port','3118'],{stdio:'ignore'});
let browser;
try{
 await mkdir(out,{recursive:true});
 for(let i=0;i<60;i++){try{if((await fetch(base+'/account')).ok)break;}catch{}if(i===59)throw Error('Account QA server never started');await new Promise(resolve=>setTimeout(resolve,1000));}
 browser=await chromium.launch({args:['--no-sandbox']});
 for(const width of [360,390,768,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});
  page.setDefaultTimeout(15_000);page.setDefaultNavigationTimeout(20_000);
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  const response=await page.goto(base+'/account',{waitUntil:'domcontentloaded'});
  assert.equal(response.status(),200,'account route at '+width);
  const dialog=page.locator('.email-entry');
  assert.equal(await page.getByRole('heading',{name:'My SingHUB',exact:true}).count(),1);
  await page.getByRole('navigation',{name:'My SingHUB sections'}).waitFor();

  await dialog.getByRole('heading',{name:'Sign in or join'}).waitFor();
  assert.equal(await dialog.locator('input').count(),1);
  assert.ok(await page.locator('#plans').evaluate(node=>!!(node.compareDocumentPosition(document.getElementById('account-signin')) & Node.DOCUMENT_POSITION_FOLLOWING)),'dashboard precedes guest sign-in');
  assert.ok(await page.getByRole('button',{name:'Sign in / Join',exact:true}).isVisible());
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'account horizontal overflow at '+width);
  assert.equal(await page.locator('.v2-account > .toast[role="status"][aria-live="polite"]').count(),1);
  const authLink=page.locator(width<=950?'nav[aria-label="Mobile navigation"] > a[href="/account"]':'header[data-app-navigation] a[aria-label="Sign in to My SingHUB"]');
  assert.ok(await authLink.isVisible(),'signed-out nav at '+width);
  await page.screenshot({path:out+'/account-signed-out-'+width+'.png'});
  if(width<=950){
    const bar=page.locator('nav[aria-label="Mobile navigation"]');
    assert.equal(await bar.count(),1);
    assert.deepEqual(await bar.evaluate(node=>Array.from(node.querySelectorAll(':scope > a > span, :scope > details > summary > span'),span=>span.textContent)),['Discover','SingBOARD','KJs','My SingHUB','More']);
    assert.equal(await bar.locator('a[aria-current="page"]').innerText(),'My SingHUB');
    await bar.getByText('More',{exact:true}).click();
    await bar.getByText('Join SingHUB',{exact:true}).waitFor();
    await bar.getByText('More',{exact:true}).click();
  }
  const views=page.getByRole('navigation',{name:'My SingHUB sections'});
  for(const name of ['Favorites','Songs','Backstage','Plans']){
    await views.getByText(name,{exact:true}).click();
    await page.locator('#'+name.toLowerCase()).waitFor();
    assert.equal(await page.locator('.account-view:visible').count(),1);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow '+width);
    if(name==='Songs'){
      await page.getByRole('button',{name:'Performance links'}).click();
      await page.getByLabel('Video link',{exact:true}).waitFor();
      await page.getByRole('button',{name:'Songs to sing'}).click();
      await page.getByRole('button',{name:/See which Singer Tools/}).click();
      await page.getByText('Permanent Songbook',{exact:true}).waitFor();
      await page.getByRole('button',{name:/Hide upcoming Singer Tools/}).click();
    }
  }
  await page.goBack();
  await page.locator('#backstage').waitFor();
  await page.goto(base+'/account?from=qa#singlist');
  await page.locator('#singlist').waitFor();
  if(width===390){
    await page.getByRole('combobox',{name:'Where did you sing?'}).selectOption({index:1});
    await page.getByRole('button',{name:'Log a performance'}).click();
    const song=page.getByRole('dialog',{name:'What did you sing?'});
    await song.getByLabel('Song title',{exact:true}).fill('Account test song');
    await song.getByRole('button',{name:'Save on this device'}).click();
    await page.getByRole('button',{name:'See my songs'}).click();
    await page.locator('#guest-songs').getByText('Account test song').waitFor();
  }
  await page.goto(base+'/account');
  await dialog.getByRole('heading',{name:'Sign in or join'}).waitFor();
  assert.ok(await dialog.getByRole('textbox',{name:'Email address'}).isVisible());
  if(width===390){
   // Stub only the outbound request; no real email is delivered or user created.
   const headers={
    'Access-Control-Allow-Origin':'*',
    'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods':'POST, OPTIONS',
    'Content-Type':'application/json',
   };
   await page.route('**/auth/v1/otp*',async route=>{
    await route.fulfill({status:route.request().method()==='OPTIONS'?204:200,headers,body:route.request().method()==='OPTIONS'?'':'{}'});
   });
   await dialog.getByRole('textbox',{name:'Email address'}).fill('qa@example.invalid');
   await dialog.getByRole('button',{name:'Email my sign-in link'}).click();
   await dialog.getByRole('heading',{name:'Check your email'}).waitFor();
   assert.match(await dialog.innerText(),/tap.*Sign in to SingHUB/i,'button-only email guidance');
   assert.equal(await dialog.locator('#singhub-email-otp').count(),0,'no manual code field');
   assert.equal(await dialog.getByRole('button',{name:'Verify code & sign in'}).count(),0,'no code verification button');
   assert.ok(await dialog.getByRole('button',{name:'Send a new link or change email'}).isVisible(),'link recovery available');
  }
  for(const path of ['/account?signup=1','/account?signin=1&next=%2Fvenues%2Fredwing-bar-grill','/account?perform=redwing-bar-grill']){
   await page.goto(base+path,{waitUntil:'domcontentloaded'});
   await dialog.getByRole('textbox',{name:'Email address'}).waitFor();
  }
  await page.goto(base+'/auth/callback?next=%2Faccount',{waitUntil:'domcontentloaded'});
  assert.equal(new URL(page.url()).pathname,'/account');
  assert.equal(new URL(page.url()).searchParams.get('authError'),'missing_code');
  await dialog.getByText(/expired or did not open correctly/i).waitFor();
  assert.match(await dialog.innerText(),/expired or did not open correctly/i);
  await page.goto(base+'/auth/callback?next=https%3A%2F%2Funtrusted.example',{waitUntil:'domcontentloaded'});
  assert.ok(['localhost','127.0.0.1'].includes(new URL(page.url()).hostname),'external redirect is rejected');
  assert.equal(new URL(page.url()).pathname,'/account','unsafe redirect rejected');
  assert.deepEqual(errors,[],'browser runtime errors at '+width);
  console.log('Account entry and callback checks passed at '+width+'px');
  await page.close();
 }
 console.log('4 responsive account sign-in/signup, nav, expired callback and open-redirect checks passed.');
}finally{await browser?.close();server?.kill();}
