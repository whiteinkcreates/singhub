'use client';
import {PickButton} from '@/components/night/Picks';

export function FollowVenue({venueId,venueSlug,venueName}:{venueId:string;venueSlug:string;venueName:string}){
 return <div className="venue-follow-control" aria-label="Follow this venue">
  <PickButton item={{kind:'venue',id:venueId,slug:venueSlug,name:venueName}}>
   {(enabled,toggle,pending)=><details><summary>Update settings</summary>
    <div className="venue-follow-preferences"><label>
     <input type="checkbox" disabled={pending} checked={enabled} onChange={toggle}/>Show updates in My SingHUB
    </label><small>In-app activity only. No push or email alerts.</small></div>
   </details>}
  </PickButton>
 </div>;
}
