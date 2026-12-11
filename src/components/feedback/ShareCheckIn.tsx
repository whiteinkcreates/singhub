"use client";
import {useState} from "react";
import {venueShareMessage} from "@/lib/venueShareMessage";
export function ShareCheckIn({venueName,venueSlug}:{venueName:string;venueSlug:string}){
 const [message,setMessage]=useState("");
 const payload=venueShareMessage(venueName,venueSlug,"checked_in");
 async function share(){
  setMessage("");
  try{
   if(navigator.share){await navigator.share({title:"SingHUB",text:payload.text,url:payload.url});return;}
   await copy();
  }catch(e){
   if(e instanceof Error&&e.name==="AbortError")return;
   setMessage("You can copy this caption: "+payload.fullText);
  }
 }
 async function copy(){
  try{await navigator.clipboard.writeText(payload.fullText);setMessage("Caption and link copied!");}
  catch{setMessage("Select this caption to copy: "+payload.fullText);}
 }
 return <div className="mt-3 rounded-lg border border-cyan-300/25 bg-cyan-300/10 p-3" aria-label="Share your SingHUB check-in">
  <p className="text-sm font-bold text-white">Tell your friends where you checked in 🎤</p>
  <p className="mt-1 text-xs text-slate-300">Optional, and nothing is posted automatically.</p>
  <div className="mt-2 flex flex-wrap gap-2">
   <button type="button" onClick={()=>void share()} className="min-h-10 rounded-lg bg-fuchsia-500 px-4 py-2 text-xs font-black text-white">Share</button>
   <button type="button" onClick={()=>void copy()} className="min-h-10 rounded-lg border border-cyan-300/50 px-4 py-2 text-xs font-black text-cyan-100">Copy caption</button>
  </div>
  {message&&<p role="status" className="mt-2 break-words text-xs text-cyan-100">{message}</p>}
 </div>;
}
