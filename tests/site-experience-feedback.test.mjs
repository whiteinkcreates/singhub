import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import {runInNewContext} from "node:vm";
import ts from "typescript";
import crypto from "node:crypto";

function harness(){
 const rows=[];
 const db={
  from(table){
   assert.equal(table,"site_experience_feedback");
   return {
    select(){
     const query={
      eq(){return query;},gte(){return Promise.resolve({count:rows.length,error:null});}
     };
     return query;
    },
    insert(row){rows.push(row);return Promise.resolve({error:null});}
   };
  }
 };
 const exports={};
 const source=readFileSync("src/app/api/site-feedback/route.ts","utf8");
 const transpiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
 runInNewContext(transpiled,{
  exports,require:(name)=>{
   if(name==="next/server")return {NextResponse:{json:(body,opts={})=>({body,status:opts.status||200})}};
   if(name==="node:crypto")return crypto;
   if(name==="@/lib/supabase/admin")return {createAdminClient:()=>db};
   throw Error("Unexpected dependency "+name);
  },
  process:{env:{SUPABASE_SERVICE_ROLE_KEY:"fixture-only-not-real"}},
  console,Date,JSON,Number,String,Set,Error,RegExp,URL
 });
 const send=(body,origin="https://singhub.app")=>exports.POST(new Request("https://singhub.app/api/site-feedback",{
  method:"POST",headers:{origin,"Content-Type":"application/json","user-agent":"test suite"},
  body:JSON.stringify(body)
 }));
 return {send,rows};
}
const base={rating:5,outcome:"yes",standouts:["schedule"],comment:"",sourcePath:"/venues/deanos-pub",quotePermission:false,website:""};
test("quick button feedback stays private and never turns into a quote",async()=>{
 const {send,rows}=harness();
 const result=await send(base);
 assert.equal(result.status,200);
 assert.equal(rows.length,1);
 assert.equal(rows[0].quote_permission,false);
 assert.equal(rows[0].public_name,null);
 assert.equal(rows[0].approved_at,undefined);
});
test("explicit consent plus words and alias is eligible for review, not auto-published",async()=>{
 const {send,rows}=harness();
 const result=await send({...base,comment:"This made finding karaoke a breeze!",quotePermission:true,publicName:"Alex"});
 assert.equal(result.status,200);
 assert.equal(rows[0].quote_permission,true);
 assert.equal(rows[0].public_name,"Alex");
 assert.equal(rows[0].approved_at,undefined);
});
test("rejects misleading or incomplete quote permissions",async()=>{
 const {send,rows}=harness();
 const attempt=await send({...base,quotePermission:true,publicName:"X",comment:"Nice"});
 assert.equal(attempt.status,400);
 const candid=await send({...base,rating:1,outcome:"no",quotePermission:true,publicName:"Alex",comment:"Couldn't find what I needed at all."});
 assert.equal(candid.status,200);
 const covert=await send({...base,publicName:"Alex"});
 assert.equal(covert.status,400);
 assert.equal(rows.length,1);
});
test("rejects cross-origin submissions and caps repeat submissions",async()=>{
 const {send,rows}=harness();
 const wrong=await send(base,"https://another-site.example");
 assert.equal(wrong.status,403);
 for(let i=0;i<12;i++)assert.equal((await send(base)).status,200);
 assert.equal((await send(base)).status,429);
 assert.equal(rows.length,12);
});
test("rejects invalid star values and too many standout chips",async()=>{
 const {send}=harness();
 assert.equal((await send({...base,rating:0})).status,400);
 assert.equal((await send({...base,rating:6})).status,400);
 assert.equal((await send({...base,standouts:["schedule","schedule"]})).status,400);
 assert.equal((await send({...base,standouts:["schedule","hosts","new_spot","other","easy_to_use"]})).status,400);
});
test("never accepts arbitrarily long comments",async()=>{
 const {send}=harness();
 assert.equal((await send({...base,comment:"a".repeat(601)})).status,400);
});
