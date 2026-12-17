import "server-only";
import {createAdminClient} from "@/lib/supabase/admin";
export async function PublicFeedbackQuotes(){
 let entries:{id:string;comment:string;public_name:string}[]=[];
 try{
  const {data,error}=await createAdminClient().from("site_experience_feedback")
   .select("id,comment,public_name").eq("quote_permission",true)
   .not("approved_at","is",null).order("approved_at",{ascending:false}).limit(3);
  if(error)throw error;
  entries=(data||[]).filter(x=>x.comment&&x.public_name);
 }catch(error){
  console.warn("Approved public quotes unavailable",error instanceof Error?error.message:"Unknown");
  return null;
 }
 if(!entries.length)return null;
 return <section className="mx-auto my-12 max-w-6xl rounded-3xl border border-cyan-300/25 bg-slate-950/70 px-5 py-8 sm:px-8" aria-labelledby="site-quotes-heading">
  <p className="text-xs font-black uppercase tracking-[.16em] text-fuchsia-300">From the SingHUB community</p>
  <h2 id="site-quotes-heading" className="mt-2 text-2xl font-black text-white">You found your mic. We heard you.</h2>
  <p className="mt-2 text-sm text-slate-400">Feedback from visitors, shared with permission.</p>
  <div className="mt-6 grid gap-4 md:grid-cols-3">{entries.map(item=><figure key={item.id} className="rounded-xl border border-white/15 bg-white/5 p-5">
   <blockquote className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-100">“{item.comment}”</blockquote>
   <figcaption className="mt-4 text-xs font-bold uppercase tracking-wider text-cyan-200">{item.public_name}</figcaption>
  </figure>)}</div>
 </section>;
}
