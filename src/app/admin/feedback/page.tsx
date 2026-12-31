import Link from "next/link";
import {requireAdminAuthorization} from "@/lib/adminAuthorization";
import {createAdminClient} from "@/lib/supabase/admin";
import {setSiteQuoteApproval} from "./actions";
export const dynamic="force-dynamic";
export const metadata={title:"Site Feedback | SingHUB Admin",robots:{index:false,follow:false}};
const labels:Record<string,string>={
 easy_to_use:"Ease of use",schedule:"Schedules & times",venue_details:"Venue detail",hosts:"KJs & hosts",
 missing_venues:"Missing venues",outdated_info:"Incorrect details",new_spot:"Discovered new venue",hard_to_navigate:"Hard to navigate",other:"Other"
};
export default async function SiteFeedbackAdmin(){
 await requireAdminAuthorization();
 const {data,error}=await createAdminClient().from("site_experience_feedback")
  .select("id,rating,outcome,standouts,comment,source_path,quote_permission,public_name,approved_at,created_at")
  .order("created_at",{ascending:false}).limit(200);
 const rows=data||[];
 const counts={yes:rows.filter(x=>x.outcome==="yes").length,partly:rows.filter(x=>x.outcome==="partly").length,no:rows.filter(x=>x.outcome==="no").length};
 const average=rows.length?(rows.reduce((sum,row)=>sum+row.rating,0)/rows.length).toFixed(1):"—";
 const tags=Object.entries(rows.flatMap(row=>row.standouts||[]).reduce((counts:Record<string,number>,tag)=>{counts[tag]=(counts[tag]||0)+1;return counts;},{})).sort((a,b)=>b[1]-a[1]).slice(0,5);
 return <main className="mx-auto max-w-6xl px-4 py-9 text-white">
  <Link href="/admin" className="text-cyan-300">← Admin</Link>
  <h1 className="mt-5 text-3xl font-black">SingHUB experience feedback</h1>
  <p className="mt-2 text-sm text-slate-300">Private responses. A selected button is feedback, not a public testimonial. Only an explicitly permissioned written quote can be approved for public use.</p>
  {error?<p role="alert" className="mt-7 text-rose-300">Feedback unavailable. Check the site-experience database migration.</p>:<>
   <p className="mt-5 text-lg font-bold text-amber-200">Average SingHUB rating: {average} / 5</p>
   {tags.length>0&&<p className="mt-2 text-xs text-slate-300">Most selected: {tags.map(([tag,count])=>(labels[tag]||tag)+" ("+count+")").join(" · ")}</p>}
   <div className="mt-6 grid grid-cols-3 gap-3">{[["Found it",counts.yes],["Almost",counts.partly],["Not yet",counts.no]].map(([label,count])=><div key={String(label)} className="rounded-xl border border-white/20 bg-white/5 p-4"><strong className="text-3xl text-cyan-100">{count}</strong><p className="mt-1 text-xs font-bold text-slate-300">{label}</p></div>)}</div>
   <p className="mt-2 text-xs text-slate-400">Counts reflect the latest {rows.length} submissions, not all-time totals.</p>
   {!rows.length?<p className="mt-8 text-slate-300">No site feedback yet.</p>:
   <div className="mt-6 space-y-4">{rows.map(row=><article key={row.id} className="rounded-xl border border-white/20 bg-slate-900/70 p-4">
    <header className="flex flex-wrap items-center justify-between gap-2">
     <strong className="text-lg">{"★".repeat(row.rating)} {"☆".repeat(5-row.rating)} · {row.outcome==="yes"?"Found it":row.outcome==="partly"?"Almost":"Not yet"}</strong>
     <time className="text-xs text-slate-400">{new Date(row.created_at).toLocaleString("en-US",{timeZone:"America/Los_Angeles",dateStyle:"medium",timeStyle:"short"})}</time>
    </header>
    <p className="mt-2 text-xs text-slate-400">From: {row.source_path}</p>
    {row.standouts?.length?<p className="mt-2 text-xs text-cyan-200">{row.standouts.map((tag:string)=>labels[tag]||tag).join(" · ")}</p>:null}
    {row.comment?<p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-white">{row.comment}</p>:<p className="mt-3 text-sm text-slate-400">Button feedback only</p>}
    {row.quote_permission?<div className="mt-4 rounded-lg border border-cyan-400/25 p-3">
     <p className="text-sm text-cyan-200">Public quote consent given · Name: {row.public_name}</p>
     <p className="mt-1 text-xs text-slate-400">{row.approved_at?"Approved to appear publicly":"Private until reviewed and approved"}</p>
     <form action={setSiteQuoteApproval} className="mt-3">
      <input type="hidden" name="id" value={row.id}/>
      <input type="hidden" name="action" value={row.approved_at?"revoke":"approve"}/>
      <button type="submit" className="rounded-lg border border-cyan-300/50 px-4 py-2 text-sm font-bold text-cyan-200">{row.approved_at?"Remove public approval":"Approve this quote"}</button>
     </form>
    </div>:<p className="mt-3 text-xs text-slate-500">Private feedback only, no public quote permission.</p>}
   </article>)}</div>}
  </>}
 </main>;
}
