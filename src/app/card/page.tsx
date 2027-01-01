import type { Metadata } from "next";
import CardActions from "./CardActions";

export const metadata: Metadata = {
  title: "Find Your Mic | SingHUB",
  description: "Find karaoke, meet local hosts, and connect with SingHUB in San Diego.",
  robots: { index: false, follow: true },
};

export default function SingHubCardPage() {
  return (
    <main className="min-h-dvh bg-[#090e19] px-4 py-7 text-white" style={{
      fontFamily: "Barlow, sans-serif",
      backgroundImage: "radial-gradient(ellipse at top left, #ed15951c, transparent 52%), radial-gradient(ellipse at bottom right, #00c8ff14, transparent 52%)",
    }}>
      <div className="mx-auto max-w-md">
        <div className="mb-6 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/singhub-v2/singhub-wordmark.png" alt="SingHUB" width={240} height={80} className="mx-auto h-auto w-44" />
          <h1 className="mt-4 text-[clamp(2rem,10vw,3rem)] font-extrabold uppercase leading-tight"
            style={{ fontFamily: '"Barlow Condensed", sans-serif' }}>Nice to meet you!</h1>
          <p className="mx-auto mt-2 max-w-xs text-base leading-6 text-slate-200">I’m Corey. I built SingHUB to help karaoke people find their place. What brings you here?</p>
        </div>
        <CardActions />
      </div>
    </main>
  );
}
