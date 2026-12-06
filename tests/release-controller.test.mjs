import assert from "node:assert/strict";
import {test} from "node:test";
import {checkApproval,latestRun,runState,checkLiveVersion,requiresAudit,requiresDryRun} from "../scripts/release-controller-rules.mjs";
const sha="a".repeat(40),other="b".repeat(40),repo="whiteinkcreates/singhub";
const pr={number:1,state:"open",draft:false,mergeable:true,base:{ref:"main"},head:{sha,repo:{full_name:repo}}};
test("approval rejects changed head, draft, fork and wrong branch",()=>{
 assert.doesNotThrow(()=>checkApproval(pr,"1",sha,repo));
 for(const p of [{...pr,draft:true},{...pr,mergeable:false},{...pr,head:{...pr.head,sha:other}},{...pr,head:{...pr.head,repo:{full_name:"other/repo"}}},{...pr,base:{ref:"dev"}}])assert.throws(()=>checkApproval(p,"1",sha,repo));
 assert.throws(()=>checkApproval(pr,"1","main",repo));
});
test("only exact current workflow evidence counts",()=>{
 const run={id:1,head_sha:sha,event:"pull_request",created_at:"2026-12-06T00:00:00Z",status:"completed",conclusion:"success"};
 const newer={...run,id:2,created_at:"2026-12-06T01:00:00Z",conclusion:"failure"};
 assert.equal(runState(latestRun([run,{...newer,head_sha:other}],sha,["pull_request"])),"passed");
 assert.equal(runState(latestRun([run,newer],sha,["pull_request"])),"blocked");
 assert.equal(runState(latestRun([run],other,["pull_request"])),"pending");
 assert.equal(runState({...run,conclusion:"action_required"}),"blocked");
});
test("a healthy preview or older production commit is not proof of live release",()=>{
 assert.equal(checkLiveVersion({commit:sha,environment:"production"},sha),true);
 assert.equal(checkLiveVersion({commit:sha,environment:"preview"},sha),false);
 assert.equal(checkLiveVersion({commit:other,environment:"production"},sha),false);
 assert.equal(checkLiveVersion({commit:null,environment:"production"},sha),false);
});
test("data releases require applicable canonical checks",()=>{
 assert.equal(requiresAudit(["public/data/venues.tsv"]),true);
 assert.equal(requiresAudit(["src/app/account/page.tsx"]),false);
 assert.equal(requiresDryRun(["scripts/sync-public-data.mjs"]),true);
 assert.equal(requiresDryRun(["src/app/account/page.tsx"]),false);
});
