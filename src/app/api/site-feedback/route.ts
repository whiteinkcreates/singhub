import {NextResponse} from "next/server";
import {createHmac} from "node:crypto";
import {createAdminClient} from "@/lib/supabase/admin";
export const runtime="nodejs";
const noStore={"Cache-Control":"private, no-store"};
const outcomes=new Set(["yes","partly","no"]);
const standoutsAllowed=new Set(["easy_to_use","schedule","venue_details","hosts","new_spot","hard_to_navigate","missing_venues","outdated_info","other"]);
export async function POST(request:Request){
 const origin=request.headers.get("origin");
 if(origin&&origin!==new URL(request.url).origin)
  return NextResponse.json({error:"Invalid origin."},{status:403,headers:noStore});
 if(Number(request.headers.get("content-length")||0)>4096)
  return NextResponse.json({error:"Feedback too large."},{status:413,headers:noStore});
 let body:Record<string,unknown>;
 try{
  const raw=await request.text();
  if(raw.length>4096)throw new Error("Large request");
  const value:unknown=JSON.parse(raw);
  if(!value||typeof value!=="object"||Array.isArray(value))throw new Error("Invalid body");
  body=value as Record<string,unknown>;
 }catch{return NextResponse.json({error:"Invalid feedback request."},{status:400,headers:noStore});}
 if(body.website)return NextResponse.json({ok:true},{headers:noStore}); // Honeypot
 const outcome=body.outcome;
 const rating=body.rating;
 const standouts=body.standouts;
 const comment=typeof body.comment==="string"?body.comment.trim():"";
 const sourcePath=typeof body.sourcePath==="string"?body.sourcePath.trim():"";
 const permission=body.quotePermission===true;
 const name=permission&&typeof body.publicName==="string"?body.publicName.trim():null;
 if(typeof outcome!=="string"||!outcomes.has(outcome)
   || typeof rating!=="number"||!Number.isInteger(rating)||rating<1||rating>5
   || !Array.isArray(standouts)||standouts.length>4||new Set(standouts).size!==standouts.length
   || standouts.some(item=>typeof item!=="string"||!standoutsAllowed.has(item))
   || typeof body.quotePermission!=="boolean"
   || comment.length>600
   || !/^\/(?:[a-z0-9-]+\/?){0,5}$/.test(sourcePath)||sourcePath.length>160
   || (permission&&(comment.length<15||!name||name.length<2||name.length>50))
   || (!permission&&body.publicName!==undefined&&Boolean(body.publicName)))
  return NextResponse.json({error:"Please check your answers and sharing permission."},{status:400,headers:noStore});
 try{
  const secret=process.env.SUPABASE_SERVICE_ROLE_KEY||process.env.SINGHUB_ADMIN_PASSWORD;
  if(!secret)throw new Error("Anti-spam secret not configured");
  const ip=(request.headers.get("x-vercel-forwarded-for")||request.headers.get("x-forwarded-for")||request.headers.get("x-real-ip")||"unknown").split(",")[0].trim().slice(0,80);
  const agent=(request.headers.get("user-agent")||"unknown").slice(0,160);
  const hash=createHmac("sha256",secret).update(ip+"|"+agent).digest("hex");
  const db=createAdminClient();
  const since=new Date(Date.now()-86400000).toISOString();
  const {count,error:countError}=await db.from("site_experience_feedback")
    .select("id",{count:"exact",head:true}).eq("ip_hash",hash).gte("created_at",since);
  if(countError)throw countError;
  if((count||0)>=12)return NextResponse.json({error:"Thanks for helping! You've reached today's feedback limit."},{status:429,headers:noStore});
  const {error}=await db.from("site_experience_feedback").insert({
   rating,outcome,standouts,comment,source_path:sourcePath,
   quote_permission:permission,public_name:name,ip_hash:hash
  });
  if(error)throw error;
  return NextResponse.json({ok:true},{headers:noStore});
 }catch(error){
  console.error("Site experience feedback failure",error instanceof Error?error.message:"Unknown");
  return NextResponse.json({error:"Could not save your feedback. Please try again."},{status:503,headers:noStore});
 }
}
