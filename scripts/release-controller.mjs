import {appendFileSync,writeFileSync} from "node:fs";
import {setTimeout as sleep} from "node:timers/promises";
import {isSha,checkApproval,latestRun,runState,checkLiveVersion,requiresAudit,requiresDryRun} from "./release-controller-rules.mjs";

const repo=process.env.GITHUB_REPOSITORY;
const token=process.env.GH_TOKEN;
const mode=process.env.RELEASE_MODE;
const runUrl="https://github.com/"+repo+"/actions/runs/"+process.env.GITHUB_RUN_ID;
const deadline=Date.now()+35*60_000;
const receipt={state:"in_progress",mode,runUrl,productionSha:null,gates:[]};
const save=()=>writeFileSync("release-receipt.json",JSON.stringify(receipt,null,2)+"\n");
function gate(name,evidence) {
  receipt.gates.push({name,status:"passed",evidence,at:new Date().toISOString()});
  save();
  console.log(name+": "+evidence);
}
async function api(path,method="GET",body) {
  const response=await fetch("https://api.github.com/repos/"+repo+path,{
    method,headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28", "Content-Type":"application/json"},
    body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(20_000)
  });
  if (!response.ok) throw Error("GitHub "+method+" "+path+" returned "+response.status);
  return response.status===204?null:response.json();
}
async function mainSha(){return (await api("/git/ref/heads/main")).object.sha;}
async function assertCurrent(sha){if(await mainSha()!==sha)throw Error("main advanced; do not certify or release a stale snapshot.");}
async function waitFor(name,probe){
  while(Date.now()<deadline){
    const result=await probe();
    if(result) {gate(name,result);return;}
    await sleep(20_000);
  }
  throw Error(name+" timed out. Inspect this run; no completion receipt issued.");
}
async function workflow(name,file,sha,events){
  await waitFor(name,async()=>{
    const data=await api("/actions/workflows/"+file+"/runs?head_sha="+sha+"&per_page=30");
    const run=latestRun(data.workflow_runs||[],sha,events);
    const state=runState(run);
    if(state==="blocked")throw Error(name+" "+run.conclusion+": "+run.html_url);
    return state==="passed"?run.html_url:null;
  });
}
async function preview(sha){
  await waitFor("Vercel preview for approved head",async()=>{
    const data=await api("/commits/"+sha+"/status");
    const status=data.statuses?.find(item=>item.context==="Vercel");
    if(["failure","error"].includes(status?.state))throw Error("Preview failed: "+status.target_url);
    return status?.state==="success"?status.target_url||sha:null;
  });
}
async function live(sha){
  await waitFor("Exact SHA live at SingHUB.app",async()=>{
    await assertCurrent(sha);
    try{
      const response=await fetch("https://singhub.app/api/release-health",{cache:"no-store",signal:AbortSignal.timeout(15_000)});
      if(!response.ok)return null;
      return checkLiveVersion(await response.json(),sha)?"https://singhub.app/api/release-health":null;
    }catch{return null;}
  });
  for(const path of ["/","/support"]){
    const response=await fetch("https://singhub.app"+path,{redirect:"follow",signal:AbortSignal.timeout(20_000)});
    if(!response.ok||new URL(response.url).hostname!=="singhub.app")throw Error("Production smoke failed for "+path+" ("+response.status+").");
    gate("Production route smoke "+path,response.url);
  }
  await assertCurrent(sha);
}
async function pathsForPr(pr){
  const paths=[];
  for(let page=1;page<=30;page++){
    const files=await api("/pulls/"+pr+"/files?per_page=100&page="+page);
    paths.push(...files.map(f=>f.filename));
    if(files.length<100)return paths;
  }
  throw Error("PR file list exceeded safe pagination limit.");
}
async function verifyProduction(sha,audit,dispatch){
  if(!isSha(sha))throw Error("Missing exact production commit SHA.");
  receipt.productionSha=sha;save();
  await assertCurrent(sha);
  if(dispatch){
    await api("/actions/workflows/validate.yml/dispatches","POST",{ref:"main"});
    if(audit)await api("/actions/workflows/data-integrity-audit.yml/dispatches","POST",{ref:"main"});
  }
  await workflow("Main validation","validate.yml",sha,["push","workflow_dispatch"]);
  if(audit)await workflow("Main canonical integrity audit","data-integrity-audit.yml",sha,["push","workflow_dispatch","schedule"]);
  await live(sha);
}
async function execute(){
  if(repo!=="whiteinkcreates/singhub"||!token||process.env.GITHUB_REF!=="refs/heads/main")throw Error("Controller requires trusted SingHUB main.");
  if(mode==="verify"){
    const sha=process.env.GITHUB_SHA;
    if(!isSha(sha))throw Error("Invalid main SHA.");
    const commit=await api("/commits/"+sha+"?per_page=100");
    if(commit.files?.length===100)throw Error("Large commit: verify audit scope manually.");
    await verifyProduction(sha,requiresAudit((commit.files||[]).map(f=>f.filename)),false);
    return;
  }
  if(mode!=="release"||process.env.GITHUB_EVENT_NAME!=="workflow_dispatch")throw Error("Production release requires explicit workflow dispatch.");
  const number=process.env.RELEASE_PR,head=process.env.APPROVED_HEAD;
  if(!/^\d+$/.test(number||"")||!isSha(head))throw Error("Invalid PR number or approved SHA.");
  const pr=await api("/pulls/"+number);
  checkApproval(pr,number,head,repo);
  const base=await mainSha();
  const compare=await api("/compare/"+base+"..."+head);
  if(compare.status!=="ahead"||compare.behind_by!==0)throw Error("PR does not include current main. Rebase, validate and approve the new head.");
  gate("Approval pinned to exact PR head",head);
  const paths=await pathsForPr(number);
  await workflow("Approved PR validation","validate.yml",head,["pull_request","workflow_dispatch"]);
  if(requiresDryRun(paths))await workflow("Canonical dry run","sync-public-data.yml",head,["pull_request"]);
  await preview(head);
  await assertCurrent(base);
  const fresh=await api("/pulls/"+number);
  checkApproval(fresh,number,head,repo);
  const merged=await api("/pulls/"+number+"/merge","PUT",{sha:head,merge_method:"squash"});
  if(!merged.merged||!isSha(merged.sha))throw Error("GitHub did not confirm merge.");
  gate("Exact approved head merged",merged.sha);
  await verifyProduction(merged.sha,requiresAudit(paths),true);
}
save();
try{
  await execute();
  receipt.state="verified_release";
}catch(error){
  receipt.state="blocked";
  receipt.blocker=error instanceof Error?error.message:"Unknown release error";
  console.error(receipt.blocker);
  process.exitCode=1;
}finally{
  save();
  if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,
    "## SingHUB release receipt\n\n**"+receipt.state+"**\n\n"+
    receipt.gates.map(g=>"- "+g.name+": "+g.evidence).join("\n")+
    (receipt.blocker?"\n\nBlocker: "+receipt.blocker:"")+
    "\n\nScope: exact live version and read-only route smoke tests. Feature-specific acceptance and external email delivery require their own evidence.\n");
}
