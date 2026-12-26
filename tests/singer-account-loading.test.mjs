import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {test} from 'node:test';

const tick=()=>new Promise(resolve=>setTimeout(resolve,5));
function fixture(){
 const slots=[];let cursor=0,setup,listener;const reads=[];const exports={};
 const react={
  useState(value){const index=cursor++;if(!(index in slots))slots[index]=value;return [slots[index],value=>{slots[index]=value;}];},
  useRef(value){const index=cursor++;return slots[index]??(slots[index]={current:value});},
  useCallback(fn){return fn;},useEffect(fn){setup=fn;},
 };
 const client={auth:{getUser:async()=>({data:{user:{id:'member-a'}},error:null}),onAuthStateChange(fn){listener=fn;return {data:{subscription:{unsubscribe(){}}}};}}};
 const loadSingerAccount=id=>new Promise((resolve,reject)=>reads.push({id,resolve,reject}));
 const source=ts.transpileModule(readFileSync('src/components/v2/useSingerAccount.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 vm.runInNewContext(source,{exports,require:id=>id==='react'?react:{accountClient:()=>client,loadSingerAccount},queueMicrotask,setTimeout,clearTimeout,Error});
 const render=()=>{cursor=0;return exports.useSingerAccount();};
 render();const cleanup=setup();
 return {render,reads,event:(user)=>listener('SIGNED_OUT',user?{user}:null),cleanup,client};
}
test('account exports remain unavailable until the entire account has loaded',async()=>{
 const f=fixture();await tick();assert.equal(f.render().ready,false);assert.equal(f.render().account,null);
 f.reads[0].resolve({alias:'A',achievements:[]});await tick();
 assert.equal(f.render().ready,true);assert.equal(f.render().account.alias,'A');f.cleanup();
});
test('sign-out invalidates in-flight data from the previous member',async()=>{
 const f=fixture();await tick();
 f.client.auth.getUser=async()=>({data:{user:null},error:null});
 f.event(null);assert.equal(f.render().account,null);assert.equal(f.render().ready,false);
 f.reads[0].resolve({alias:'Previous member',achievements:[{id:'private'}]});await tick();
 assert.equal(f.render().user,null);assert.equal(f.render().account,null);assert.equal(f.render().ready,true);f.cleanup();
});
test('a slower refresh cannot replace a newer member and failed reads clear old awards',async()=>{
 const f=fixture();await tick();
 f.client.auth.getUser=async()=>({data:{user:{id:'member-b'}},error:null});
 f.event({id:'member-b'});await tick();
 f.reads[1].resolve({alias:'B',achievements:[]});await tick();
 f.reads[0].resolve({alias:'A',achievements:[{id:'old'}]});await tick();
 assert.equal(f.render().account.alias,'B');assert.equal(f.render().user.id,'member-b');
 const refreshing=f.render().refresh();await tick();assert.equal(f.render().account,null);
 f.reads[2].reject(new Error('Temporary lookup failure'));await refreshing;
 assert.equal(f.render().ready,true);assert.equal(f.render().account,null);assert.match(f.render().error,/Temporary lookup/);f.cleanup();
});

function picksFixture() {
 const exports={},storage=new Map(),events=new EventTarget(),writes=[];
 const source=ts.transpileModule(readFileSync('src/lib/v2/guestPicks.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const localStorage={getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)};
 vm.runInNewContext(source,{exports,localStorage,window:events,Event,Error});
 const db={
  auth:{getUser:async()=>({data:{user:{id:'me'}}})},
  from:table=>({upsert:async(rows,options)=>{writes.push({table,rows,options});return {error:null};}})
 };
 const venue={id:'v1',name:'Test Room',slug:'test-room',kind:'save',neighborhood:'Sample'};
 const items=[venue,{...venue,kind:'venue'},{kind:'host',id:'h1',slug:'test-host',name:'Test Host'}];
 return {...exports,localStorage,db,items,writes,events};
}
test('device saves and both follows are distinct, deduplicated and removable across reloads',()=>{
 const f=picksFixture();
 let changes=0;const unsubscribe=f.subscribe(()=>changes++);
 f.editDevice([...f.items,f.items[0]],true);
 assert.equal(f.decodePicks(f.snapshot()).length,3);
 f.editDevice([f.items[0]],false);
 assert.deepEqual(Array.from(f.decodePicks(f.snapshot()),f.pickKey),['venue:v1','host:h1']);
 assert.equal(f.pickHref(f.items[2]),'/hosts/test-host');
 assert.equal(changes,2);unsubscribe();
 f.editDevice(f.items,false);
 assert.equal(f.snapshot(),null);assert.equal(changes,2);
});
test('invalid browser data never constructs links, storage failures never signal success',()=>{
 const f=picksFixture();
 for(const bad of ['invalid','null','[null]',JSON.stringify([{...f.items[0],slug:'../account'}]),JSON.stringify([{...f.items[0],kind:'admin'}])]){
  assert.equal(f.decodePicks(bad).length,0);
 }
 let changes=0;const unsubscribe=f.subscribe(()=>changes++);
 f.localStorage.setItem=()=>{throw new Error('quota');};
 assert.throws(()=>f.editDevice(f.items,true),/quota/);
 assert.equal(changes,0);unsubscribe();
});
test('an explicit import verifies identity and ignores existing rows, preserving notification opt-ins',async()=>{
 const f=picksFixture();
 await assert.rejects(f.addToAccount(f.db,'someone-else',f.items));
 assert.equal(f.writes.length,0);
 await f.addToAccount(f.db,'me',f.items);
 assert.equal(f.writes.length,2);
 const [saved,follows]=f.writes;
 assert.equal(saved.options.onConflict,'user_id,venue_slug');
 assert.equal(saved.rows[0].neighborhood,'Sample');
 assert.equal(follows.options.onConflict,'user_id,target_type,target_id');
 assert.ok(f.writes.every(w=>w.options.ignoreDuplicates===true));
 assert.ok(follows.rows.every(row=>row.user_id==='me'&&row.notifications_enabled===false));
});
test('failed partial import leaves device data intact and a completed import keeps unrelated newer picks',async()=>{
 const f=picksFixture();
 f.editDevice(f.items,true);
 const broken={...f.db,from:table=>({upsert:async()=>({error:table==='singer_follows'?new Error('offline'):null})})};
 await assert.rejects(f.addToAccount(broken,'me',f.items),/offline/);
 assert.equal(f.decodePicks(f.snapshot()).length,3);
 await f.addToAccount(f.db,'me',f.items);
 f.editDevice([{...f.items[0],id:'v2',slug:'another-room'}],true);
 f.editDevice(f.items,false);
 assert.equal(f.decodePicks(f.snapshot())[0].slug,'another-room');
});
