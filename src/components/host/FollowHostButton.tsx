'use client';
import {PickButton} from '@/components/night/Picks';

type Props={hostId:string;hostSlug:string;hostName:string};
export function FollowHostButton({hostId,hostSlug,hostName}:Props){
 return <span className="host-follow-control">
  <PickButton item={{kind:'host',id:hostId,slug:hostSlug,name:hostName}}/>
 </span>;
}
