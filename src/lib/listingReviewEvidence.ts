// A report's affected SingHUB page is not the evidence for a claim.
// Keep evidence in notes for the existing submissions inbox; retain legacy clients.
export function buildListingReviewEvidence(payload: Record<string,unknown>, listingReview: boolean, recordedAt: string):
  {ok:true;reviewNotes:string|null}|{ok:false;error:string} {
  if(!listingReview || payload.listingEvidenceVersion === undefined) return {ok:true,reviewNotes:null};
  if(payload.listingEvidenceVersion!==1) return {ok:false,error:"Please refresh the listing form and try again."};
  const source=typeof payload.evidenceSource==="string"?payload.evidenceSource.trim():"";
  if(source.length<3||source.length>350) return {ok:false,error:"Tell us how you know the listing information (a firsthand observation, conversation, flyer or link)."};
  const entity=typeof payload.listingEntityType==="string"?payload.listingEntityType:"unspecified";
  if(!["venue","host","unspecified"].includes(entity)) return {ok:false,error:"Choose the listing you are reporting."};
  const notes=typeof payload.notes==="string"?payload.notes.trim():"";
  if(notes.length<15) return {ok:false,error:"Tell us what needs to change."};
  // Review notes are persisted in the existing inbox, not published automatically.
  const reviewNotes=[notes,"Reported information source (unverified): "+source,"Listing type: "+entity,"Evidence received (UTC): "+recordedAt].join("\n");
  if(reviewNotes.length>2500) return {ok:false,error:"Please shorten your report and source details before sending."};
  return {ok:true,reviewNotes};
}
