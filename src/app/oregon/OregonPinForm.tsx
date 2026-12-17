"use client";
import {useState,type FormEvent} from "react";
const types=["Holiday schedule / confirmation","Cancellation / closure","New karaoke night","Host / time change","Themed karaoke / special event","Singer-focused event","Regular schedule correction"];
const field="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-white focus:border-cyan-300 focus:outline-none";
export function OregonPinForm({venueId,venues}:{venueId?:string;venues:{id:string;name:string;city:string}[]}) {
 const [selected,setSelected]=useState(venueId||"");
 const [busy,setBusy]=useState(false);
 const [result,setResult]=useState<{ok:boolean;message:string}|null>(null);
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const form=event.currentTarget;const f=new FormData(form);
  const val=(key:string)=>String(f.get(key)||"").trim();const v=venues.find(item=>item.id===selected);
  const name=v?.name||val("venue");const city=v?.city||val("city");
  if(!name||!city){setResult({ok:false,message:"Add the venue and town."});return;}
  const notes=["Central Oregon SingBOARD pin request (review before publication)","Venue: "+name,"City: "+city,"Type: "+val("type"),"Date: "+(val("date")||"Regular schedule / date not supplied"),"Time: "+val("time"),"Host: "+val("host"),"Details: "+val("details"),"Flyer / source: "+val("source"),"Instagram/contact: "+val("instagram")].join("\n");
  setBusy(true);setResult(null);
  try {
   const response=await fetch("/api/submit-listing",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({submissionType:"support_request",supportCategory:"listing",venueName:name,neighborhood:city,submitterName:val("name"),submitterContact:val("email"),hostName:val("host"),sourceLink:val("source"),notes,companyWebsite:val("company-website")})});
   const payload=await response.json();
   if(!response.ok||payload.ok!==true)throw new Error(payload.error||"Could not save the pin.");
   setResult({ok:true,message:"Pin submitted for review. Thanks! It will appear after SingHUB verifies it."});form.reset();setSelected(venueId||"");
  }catch(error){setResult({ok:false,message:error instanceof Error?error.message:"Could not send your pin. Email hello@singhub.app instead."});}
  finally{setBusy(false);}
 }
 return <form id="pin-form" onSubmit={submit} className="mt-6 scroll-mt-6 border-t border-slate-700 pt-5" aria-label="Submit an Oregon SingBOARD pin">
  <h3 className="text-xl font-bold text-white">Send a pin for review</h3>
  <div hidden aria-hidden="true"><label>Company website<input name="company-website" tabIndex={-1} autoComplete="off"/></label></div>
  <div className="mt-4 grid gap-4 sm:grid-cols-2">
   <label className="text-sm font-bold text-slate-200">Venue<select required className={field} value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Choose a venue</option>{venues.map(v=><option key={v.id} value={v.id}>{v.name} · {v.city}</option>)}<option value="other">Other / new venue</option></select></label>
   <label className="text-sm font-bold text-slate-200">Update type<select required name="type" className={field}>{types.map(t=><option key={t}>{t}</option>)}</select></label>
   {selected==="other"&&<><label className="text-sm font-bold text-slate-200">Venue name<input required name="venue" maxLength={140} className={field}/></label><label className="text-sm font-bold text-slate-200">Town<input required name="city" maxLength={80} className={field}/></label></>}
   <label className="text-sm font-bold text-slate-200">Event date (if applicable)<input name="date" type="date" className={field}/></label>
   <label className="text-sm font-bold text-slate-200">Time<input name="time" maxLength={80} placeholder="8 PM–midnight" className={field}/></label>
   <label className="text-sm font-bold text-slate-200">KJ / host<input name="host" maxLength={120} className={field}/></label>
   <label className="text-sm font-bold text-slate-200">Flyer or event URL<input name="source" type="url" maxLength={350} placeholder="https://" className={field}/></label>
   <label className="sm:col-span-2 text-sm font-bold text-slate-200">What should singers know?<textarea name="details" required maxLength={750} rows={3} className={field}/></label>
   <label className="text-sm font-bold text-slate-200">Your name<input name="name" required maxLength={100} className={field}/></label>
   <label className="text-sm font-bold text-slate-200">Email for verification<input type="email" name="email" maxLength={160} className={field}/></label>
   <label className="sm:col-span-2 text-sm font-bold text-slate-200">Instagram or other contact (optional)<input name="instagram" maxLength={120} className={field}/></label>
  </div>
  <p className="mt-3 text-xs text-slate-400">Your contact details stay in the review inbox. Only approved event details appear publicly. No account needed.</p>
  {result&&<p role={result.ok?"status":"alert"} className="mt-3 text-sm text-slate-100">{result.message}</p>}
  <button disabled={busy} type="submit" className="mt-4 rounded-xl bg-fuchsia-300 px-5 py-3 font-bold text-slate-950 disabled:opacity-50">{busy?"Sending…":"Submit pin"}</button>
 </form>;
}
