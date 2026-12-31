export type VenueShareAction="discovered"|"checked_in";
export function venueShareMessage(name:string,slug:string,action:VenueShareAction,origin="https://singhub.app"){
 const url=origin.replace(/\/$/,"")+"/venues/"+encodeURIComponent(slug);
 const text=action==="checked_in"
  ? "I checked in at "+name+" using SingHUB 🎤 Check it out!"
  : "I just found "+name+" on SingHUB 🎤 Check it out!";
 return {text,url,fullText:text+" "+url};
}
