import type { Spotlight } from "@/lib/profileLinks";

export function BeyondTheMic({ items }: { items?: Spotlight[] }) {
  if (!items?.length) return null;
  return (
    <section aria-labelledby="beyond-heading" className="mt-8">
      <h2 id="beyond-heading">Beyond the Mic</h2>
      {items.map(({role, description, action, href}, index) => (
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
