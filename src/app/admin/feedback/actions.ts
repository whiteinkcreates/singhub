"use server";
import {requireAdminAuthorization} from "@/lib/adminAuthorization";
import {createAdminClient} from "@/lib/supabase/admin";
import {revalidatePath} from "next/cache";

export async function setSiteQuoteApproval(formData:FormData){
 await requireAdminAuthorization();
 const id=String(formData.get("id")||"");
 const action=String(formData.get("action")||"");
 if(!/^[0-9a-f-]{36}$/i.test(id)||!["approve","revoke"].includes(action))
  throw new Error("Invalid feedback action.");
 const db=createAdminClient();
 if(action==="revoke"){
  const {error}=await db.from("site_experience_feedback").update({approved_at:null}).eq("id",id);
  if(error)throw error;
 }else{
  const {data,error}=await db.from("site_experience_feedback").select("outcome,comment,quote_permission,public_name").eq("id",id).single();
  if(error)throw error;
  if(!data.quote_permission||!["yes","partly"].includes(data.outcome)||String(data.comment||"").trim().length<15||!data.public_name)
   throw new Error("This submission cannot be published without permission and a valid quote.");
  const {error:updateError}=await db.from("site_experience_feedback").update({approved_at:new Date().toISOString()})
   .eq("id",id).eq("quote_permission",true).is("approved_at",null);
  if(updateError)throw updateError;
 }
 revalidatePath("/admin/feedback");
 revalidatePath("/");
}
