export const revalidate = 300;
import { steveReview, steveMusic, steveVenue } from "./steveConwai";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getActiveSingBoardFlyers } from "@/lib/singboard/repository";
import { HostProfileTemplate } from "@/components/host/HostProfileTemplate";
import { HostSingerTestimonials } from "@/components/host/HostSingerTestimonials";
import { getActiveHosts, getHostBySlug } from "@/lib/hostData";
import { getKaraokeEventListings } from "@/lib/eventData";

type HostProfilePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const hosts = await getActiveHosts();
  return hosts.map((host) => ({ slug: host.slug }));
}

export async function generateMetadata({ params }: HostProfilePageProps): Promise<Metadata> {
  const { slug } = await params;
  const listed = await getHostBySlug(slug);
  const host = listed ?? (slug === steveReview.slug ? steveReview : undefined);

  if (!host) return { title: "Karaoke Host | SingHUB" };

  const title = slug === steveReview.slug ? "Steve Conwai | Artist & DJ | SingHUB" : `${host.publicDisplayName} Karaoke Schedule | SingHUB`;
  const description = host.bio || `See where ${host.publicDisplayName} is hosting karaoke this week in San Diego on SingHUB.`;
  const image = host.profileImageUrl || host.heroImageUrl || host.directoryHeroImageUrl || host.logoUrl || "/images/og/singhub-og.png";

  return {
    title,
    description,
    ...(!listed ? {robots:{index:false,follow:false}} : {}),
    alternates: { canonical: `/hosts/${host.slug}` },
    openGraph: {
      type: "website",
      url: `/hosts/${host.slug}`,
      siteName: "SingHUB",
      title,
      description,
      images: [{ url: image, alt: `${host.publicDisplayName} on SingHUB` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function HostProfilePage({ params }: HostProfilePageProps) {
  const { slug } = await params;
  const listed = await getHostBySlug(slug);
  const host = listed ?? (slug === steveReview.slug ? steveReview : undefined);
  if (!host) notFound();
  if (!listed) return <HostProfileTemplate host={host} music={steveMusic} reviewVenue={steveVenue} />;
  const now = new Intl.DateTimeFormat("en-CA", {timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const upcomingGigs = (await getKaraokeEventListings()).filter(event => event.hostId === host.hostId)
    .flatMap(event => {
      const date = event.recurrencePattern?.match(/^date:(20\d{2}-\d{2}-\d{2})$/i)?.[1];
      return date && date >= now ? [{event,date}] : [];
    })
    .sort((a,b) => a.date.localeCompare(b.date))
    .map(({event,date}) => ({date, venueName:event.venueName,venueSlug:event.venueSlug,time:[event.startTime,event.endTime].filter(Boolean).join(" - ")}));
  const posts = await getActiveSingBoardFlyers().catch(() => []);
  const related = posts.filter(post => post.reviewStatus === "verified" && post.hostId === host.hostId);
  return <>
    <HostProfileTemplate host={host} music={slug === steveReview.slug ? steveMusic : undefined} upcomingGigs={upcomingGigs} />
    <HostSingerTestimonials slug={host.slug} />
    <div className="mx-auto max-w-6xl px-4 py-3 text-sm"><Link className="inline-flex min-h-11 items-center text-slate-300 underline underline-offset-4 hover:text-cyan-200" href={`/support?topic=listing&source=${encodeURIComponent(`/hosts/${host.slug}`)}`}>Suggest a correction</Link></div>
    {related.length>0&&<section className="mx-auto max-w-6xl px-4 py-8 text-white" aria-labelledby="kj-singboard-heading">
      <div className="mb-4 flex items-center justify-between gap-3"><h2 id="kj-singboard-heading" className="text-2xl font-black">On SingBOARD</h2><Link href="/singboard" className="text-sm font-bold text-cyan-300">Browse SingBOARD →</Link></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{related.map(post=><Link key={post.id} href={`/events/${post.id}`} className="flex gap-3 rounded-2xl border border-white/15 bg-[#111827] p-3 hover:border-cyan-300/50">
        {post.imageUrl?<img src={post.imageUrl} alt="" className="h-20 w-16 shrink-0 rounded-lg object-cover"/>:<div className="flex h-20 w-16 shrink-0 items-center justify-center rounded-lg bg-fuchsia-500/20 text-2xl">🎤</div>}
        <div><strong className="line-clamp-2">{post.title}</strong><p className="mt-1 text-xs text-slate-300">{post.venue} · {post.eventDate}</p></div>
      </Link>)}</div>
    </section>}
  </>;
}
