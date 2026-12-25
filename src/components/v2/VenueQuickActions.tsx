'use client';
import {PickButton} from '@/components/night/Picks';
import {FollowVenue} from './FollowVenue';
import './styles/venueEngagement.css';

type Props={venueId:string;venueSlug:string;venueName:string;neighborhood:string;canFollow:boolean};
export function VenueQuickActions({venueId,venueSlug,venueName,neighborhood,canFollow}:Props){
 return <div className="venue-quick-actions" role="group" aria-label="Venue quick actions">
  {canFollow?<FollowVenue venueId={venueId} venueSlug={venueSlug} venueName={venueName}/>:null}
  <PickButton successLabel="Venue saved" item={{kind:'save',id:venueId,slug:venueSlug,name:venueName,neighborhood}}/>
  <button type="button" data-toast="Share sheet opened"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"><path d="M5 11v10h14V11M12 15V3m-5 5 5-5 5 5"/></svg>Share</button>
  <button type="button" data-toast="Directions opened"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinejoin="round"><path d="m12 2 10 10-10 10L2 12Z M9 15v-4h7m-3-3 3 3-3 3"/></svg>Directions</button>
 </div>;
}
