"use client";

import { trackEvent } from "@/lib/analytics";

const email = (topic: string) => "mailto:hello@singhub.app?subject=" + encodeURIComponent(topic);
const paths = [
  {
    id: "sing", title: "I want to sing", hint: "Find a night, a host or a new favorite spot.",
    links: [["Find karaoke", "/discover"], ["See events on SingBOARD", "/singboard"], ["Meet the KJs", "/hosts"], ["My SingHUB", "/account"]],
  },
  {
    id: "host", title: "I host or perform", hint: "KJs, DJs, artists and entertainment crews",
    links: [["Claim or update my KJ profile", "https://docs.google.com/forms/d/e/1FAIpQLSdC5G3JP5JSLrj5Za1S-ueRvSKVPr_l_OuBk0Ru6RZmXi5lOQ/viewform?usp=header"],
      ["Add my show or schedule", email("Add my karaoke show to SingHUB")],
      ["Share my music for Beyond the Mic", email("Beyond the Mic artist inquiry")]],
  },
  {
    id: "venue", title: "I work with a venue", hint: "From the bar staff to the ownership team",
    links: [["Claim or update our listing", "/claim-listing"], ["See Enhanced Profiles and promotion options", "/venues/premium"],
      ["Get group booking inquiries", "/group-venues"], ["Discuss a Founder’s Special", email("Host a Founder’s Special")]],
  },
  {
    id: "partner", title: "Let’s work together", hint: "Hotels, events, media and community partners",
    links: [["Plan a karaoke outing", "/plan-karaoke"], ["Get a guide for hotel guests", email("Hotel guest karaoke guide")],
      ["Talk press or partnerships", email("SingHUB collaboration")]],
  },
];

export default function CardActions() {
  return (
    <div className="grid gap-2.5" onClick={(event) => {
      const action = (event.target as Element).closest("a");
      if (action) trackEvent("card_action", { action_label: action.textContent?.trim() });
    }}>
      {paths.map(({ id, title, hint, links }) => (
        <details key={id} name="card-choice" className="group rounded-2xl border border-white/15 bg-white/5 open:border-cyan-300/60"
          onToggle={e => { if (e.currentTarget.open) trackEvent("card_audience", { audience: id }); }}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
            <span><strong className="block text-lg">{title}</strong>
              <span className="block text-sm text-slate-300">{hint}</span></span>
            <span aria-hidden="true" className="text-2xl text-cyan-300 group-open:rotate-45">+</span>
          </summary>
          <div className="grid px-4 pb-2">
            {links.map(([label, href]) => (
              <a key={href} href={href} className="border-t border-white/10 py-3 font-semibold text-cyan-200 hover:underline">{label}</a>
            ))}
          </div>
        </details>
      ))}
      <details className="group mt-2 rounded-2xl border border-dashed border-pink-400/80 bg-pink-500/10"
        onToggle={e => { if (e.currentTarget.open) trackEvent("card_special_open", { status: "upcoming" }); }}>
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-4 [&::-webkit-details-marker]:hidden">
          <span><strong className="block text-xl">Founder’s Special</strong>
            <span className="text-sm text-pink-200">Coming soon · How it works</span></span>
          <span aria-hidden="true" className="text-2xl text-pink-300 group-open:rotate-45">+</span>
        </summary>
        <p className="px-4 pb-4 leading-6 text-slate-200">Keep this card. When I team up with a venue, scan it again to see what’s on offer, where to go and how to claim it. There’s nothing to redeem today.</p>
      </details>
      <div className="mt-4 text-center">
        <p className="font-bold">Corey White · Founder</p>
        <div className="flex flex-wrap justify-center gap-x-6 font-semibold text-cyan-200">
          <a className="py-3 underline underline-offset-4" href="/card/contact.vcf" download="SingHUB-Corey-White.vcf">Save my contact</a>
          <a className="py-3 underline underline-offset-4" href={email("We met! SingHUB")}>Email me</a>
        </div>
      </div>
    </div>
  );
}
