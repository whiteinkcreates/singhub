/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type {PersistedSingBoardPost} from "@/lib/singboard/repository";

export function VenueFlyerLinks({posts}:{posts:PersistedSingBoardPost[]}) {
 const flyers=posts.filter(post=>post.reviewStatus==="verified"&&Boolean(post.imageUrl));
 if(!flyers.length)return null;
 return <section className="venue-flyer-links" aria-label="Upcoming event flyers">
  <p className="ve-overline">FROM SINGBOARD</p>
  <div className="mt-2 flex flex-wrap gap-3">
   {flyers.map(post=><Link key={post.id} href={"/events/"+encodeURIComponent(post.id)} className="block w-[132px] max-w-full overflow-hidden rounded-lg border border-white/15 bg-black/20 p-2 text-left" aria-label={"View full flyer: "+post.title}>
    <img src={post.imageUrl} alt={post.title+" flyer"} loading="lazy" className="block h-[150px] w-full object-contain"/>
    <strong className="mt-2 block break-words text-xs leading-snug">{post.title}</strong>
    <span className="mt-1 block text-xs text-cyan-200">View flyer ↗</span>
   </Link>)}
  </div>
 </section>;
}
