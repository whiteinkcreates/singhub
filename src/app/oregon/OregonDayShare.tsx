"use client";
import {useState} from "react";
import {trackEvent} from "@/lib/analytics";

export type ShareRow={venue:string;city:string;time:string;status:string;note:string};
const statusText:Record<string,string>={confirmed:"Holiday confirmed",advertised:"Dated announcement • check with venue",conflict:"Conflicting information • check with venue",cancelled:"Cancelled / closed"};
const format=(date:string)=>new Intl.DateTimeFormat("en-US",{timeZone:"UTC",weekday:"long",month:"long",day:"numeric",year:"numeric"}).format(new Date(date+"T12:00:00Z"));
const dayUrl=(date:string)=>"https://singhub.app/oregon?utm_source=venue&utm_medium=referral&utm_campaign=oregon_christmas_2026&utm_content=day-"+date+"#day-"+date;
export function OregonDayShare({date,rows}:{date:string;rows:ShareRow[]}){
 const [message,setMessage]=useState("");
 const [showText,setShowText]=useState(false);
 const [busy,setBusy]=useState(false);
 const url=dayUrl(date);
 const summary=["Central Oregon karaoke • "+format(date),...rows.map(r=>r.venue+" ("+r.city+") · "+r.time+" | "+(statusText[r.status]??"Unverified")),"Confirmed and advertised shows. Check with the venue before traveling.",url].join("\n");
 async function copy(){
  try{await navigator.clipboard.writeText(summary);setMessage("Lineup copied. Ready to paste into a post or message.");trackEvent("oregon_day_share",{holiday_date:date,share_method:"copy"});}
  catch{setShowText(true);setMessage("Select and copy the lineup below.");}
 }
 async function share(){
  if(!navigator.share){await copy();return;}
  try{await navigator.share({title:"Central Oregon karaoke",text:summary.slice(0,summary.lastIndexOf(url)).trim(),url});setMessage("Share completed.");trackEvent("oregon_day_share",{holiday_date:date,share_method:"native"});}
  catch(error){if(!(error instanceof Error&&error.name==="AbortError"))await copy();}
 }
 async function story(){
  setBusy(true);
  try{
   const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=1920;
   const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Image not available");
   const bg=ctx.createLinearGradient(0,0,1080,1920);bg.addColorStop(0,"#071226");bg.addColorStop(0.55,"#100b20");bg.addColorStop(1,"#061421");ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1920);
   ctx.fillStyle="#67e8f9";ctx.fillRect(72,74,936,5);
   const wordmark=new Image();wordmark.src="/images/singhub-v2/singhub-wordmark.png";await wordmark.decode();
   const w=330;ctx.drawImage(wordmark,72,100,w,w*wordmark.height/wordmark.width);
   ctx.textBaseline="top";ctx.textAlign="left";
   const write=(str:string,x:number,y:number,size:number,color:string,weight=700)=>{ctx.font=weight+" "+size+"px Arial, sans-serif";ctx.fillStyle=color;ctx.fillText(str,x,y);};
   const wrap=(str:string,x:number,y:number,size:number,color:string,weight=700,maxWidth=850)=>{
    ctx.font=weight+" "+size+"px Arial, sans-serif";const lines:string[]=[];let line="";
    for(const word of str.split(/\s+/)){const next=line?line+" "+word:word;if(line&&ctx.measureText(next).width>maxWidth){lines.push(line);line=word;}else line=next;}
    if(line)lines.push(line);
    for(const [i,l] of lines.entries())write(l,x,y+i*(size+8),size,color,weight);
    return y+lines.length*(size+8);
   };
   write("CENTRAL OREGON • CHRISTMAS WEEK",72,260,38,"#67e8f9");
   const day=new Intl.DateTimeFormat("en-US",{timeZone:"UTC",weekday:"long",month:"short",day:"numeric"}).format(new Date(date+"T12:00:00Z"));
   let y=wrap(day,72,330,84,"#ffffff",800,936)+30;
   write("2026  |  Holiday karaoke lineup",72,y,38,"#cbd5e1",600);y+=84;
   const shown=rows.slice(0,3);
   for(const r of shown){
    ctx.fillStyle="#1e293b";ctx.fillRect(72,y,936,2);y+=24;
    y=wrap(r.venue,72,y,54,"#ffffff",800,936)+8;
    y=wrap(r.city+" • "+r.time,72,y,36,"#e2e8f0",600,936)+5;
    y=wrap(statusText[r.status]??"Unverified",72,y,32,r.status==="confirmed"?"#6ee7b7":r.status==="cancelled"?"#fda4af":r.status==="conflict"?"#fcd34d":"#67e8f9",700,936)+24;
   }
   if(rows.length>shown.length)write("More shows in the live guide",72,y,36,"#cbd5e1");
   ctx.fillStyle="#071226";ctx.fillRect(0,1580,1080,340);
   wrap("Check directly before traveling. Regular schedules are not holiday confirmations.",72,1610,36,"#cbd5e1",600,936);
   write("singhub.app/oregon",72,1770,56,"#67e8f9",800);
   const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/png"));if(!blob)throw new Error("Image not available");
   const objectUrl=URL.createObjectURL(blob);const a=document.createElement("a");a.href=objectUrl;a.download="SingHUB-Oregon-"+date+".png";a.click();setTimeout(()=>URL.revokeObjectURL(objectUrl),30000);
   setMessage("Story image saved. Add the live guide link when posting.");trackEvent("oregon_day_share",{holiday_date:date,share_method:"story_png"});
  }catch{setMessage("Could not save an image. You can still copy or share the lineup.");}
  finally{setBusy(false);}
 }
 const style="min-h-11 rounded-xl border border-slate-700 px-3 py-2 text-sm font-semibold text-cyan-200 hover:border-cyan-300 focus-visible:outline-2 focus-visible:outline-cyan-300";
 return <div className="mt-3 space-y-2">
  <div className="flex flex-wrap gap-2" role="group" aria-label={"Share "+format(date)}>
   <button type="button" className={style} onClick={share}>Share day</button>
   <button type="button" className={style} onClick={copy}>Copy lineup</button>
   <button type="button" className={style} disabled={busy} onClick={story}>{busy?"Preparing…":"Save Story image"}</button>
  </div>
  {message&&<p role="status" className="text-sm text-slate-300">{message}</p>}
  {showText&&<textarea aria-label="Copyable daily lineup" className="w-full rounded-lg border border-slate-600 bg-slate-950 p-2 text-sm text-white" readOnly value={summary} rows={6} onFocus={e=>e.currentTarget.select()}/>}
 </div>;
}
