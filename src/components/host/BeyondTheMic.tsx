import type { Spotlight } from "@/lib/profileLinks";

export type ArtistMusic = {
  intro: string;
  artistUrl: string;
  tracks: {name:string; href:string}[];
};

export function BeyondTheMic({ items, music }: { items?: Spotlight[]; music?: ArtistMusic }) {
  if (!items?.length && !music) return null;
  return (
    <section aria-labelledby="beyond-heading" className="mt-8">
      <h2 id="beyond-heading">Beyond the Mic</h2>
      {music && <div className="mt-4 rounded-2xl border border-slate-600 bg-slate-900 p-5 text-white">
        <h3 className="text-xl font-bold text-pink-300">Original music</h3>
        <p className="mt-2 text-slate-200">{music.intro}</p>
        <ol className="my-4 divide-y divide-slate-600">
          {music.tracks.map((track,i)=><li key={track.href}>
            <a href={track.href} className="flex min-h-14 items-center gap-3 py-3 hover:underline">
              <span className="text-sm text-pink-300">{String(i+1).padStart(2,"0")}</span>
              <strong className="flex-1">{track.name}</strong>
              <span className="text-cyan-200">Play ↗</span>
            </a>
          </li>)}
        </ol>
        <a href={music.artistUrl} className="host-button cyan">Listen on Apple Music ↗</a>
      </div>}
      {items?.map(({role, description, action, href}, index) => (
        <article key={index} className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-600 bg-slate-900 p-4 [overflow-wrap:anywhere]">
          <div className="min-w-0 flex-[1_1_15rem]">
            <h3 className="text-xl font-bold text-pink-300">{role}</h3>
            <p className="mt-1 text-slate-200">{description}</p>
          </div>
          <a href={href} target="_blank" rel="noopener noreferrer ugc" className="inline-flex min-h-11 items-center rounded-full border border-cyan-300 px-4 font-bold text-cyan-200 hover:underline focus-visible:outline-2">
            {action} <span aria-hidden="true">↗</span><span className="sr-only"> for {role} (new tab)</span>
          </a>
        </article>
      ))}
    </section>
  );
}
