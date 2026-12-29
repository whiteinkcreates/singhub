import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Venue Partnership Terms & FAQ | SingHUB",
  description: "Read the SingHUB venue partnership terms, pricing, onboarding, billing, cancellation and common questions before accepting a partnership.",
  alternates: { canonical: "/venue-partner-terms" },
};

// Keep this version in sync with the December 16, 2026 owner agreement packet.
// Existing agreements remain unchanged. A page visit is not acceptance.
const sections = [
  {
    "title": "1. Agreement & service",
    "body": "SingHUB, represented by Corey White, and the authorized legal entity operating the venue agree to the plan selected on the agreement page. SingHUB makes reasonable efforts to provide the listed services and confirmed venue-specific deliverables. Features may change as the platform develops; core agreed benefits will be retained or reasonably substituted. Specific placement, ranking, publication times, uninterrupted availability and customer outcomes are not guaranteed."
  },
  {
    "title": "2. Payment, activation & continuation",
    "body": "The selected fee is due before activation. The initial term starts on the activation date confirmed by SingHUB in writing after payment and receipt of the required onboarding information. Standard monthly participation costs $59 for each month chosen. Founding participation is $149 for the initial 90 days, with optional continuation at $49/month while active and current. Neither plan renews or bills automatically. No further payment is due unless you opt in to continuation. If participation lapses, confirm any future rate with SingHUB before restarting."
  },
  {
    "title": "3. Cancellation & refunds",
    "body": "You may withdraw in writing to hello@singhub.app. After activation, fees for the activated term are nonrefundable except as required by law or stated here. If activation has not occurred within 15 business days after payment and receipt of requested information, you may cancel for a full refund. If SingHUB ends a paid term early without venue breach, it refunds unused fees pro rata. At term end, paid benefits end unless you elect to continue; an accurate basic public listing may remain."
  },
  {
    "title": "4. Venue content, approvals & ownership",
    "body": "You retain ownership of your photos, artwork, trademarks and venue materials and confirm you have permission to supply them. You grant SingHUB nonexclusive permission during participation to display, resize and format approved materials for your profile and relevant SingHUB promotion. No ownership transfers. Notify us of corrections or removal requests; we will reasonably address them. Previously distributed promotional materials may not be retractable. We will ask separately before publishing an attributed testimonial."
  },
  {
    "title": "5. Accuracy, perks & reporting",
    "body": "You identify an approval contact, review your profile, and tell us about schedule, offer and event changes. Perks are optional and require your approval of the offer, eligibility, dates and redemption process. Your venue remains responsible for its operations, service, staff, pricing and applicable laws. Reporting reflects available recorded engagement or actions; a profile view, direction request, offer unlock or presentation is not proof of a visit, sale or redemption."
  },
  {
    "title": "6. Questions, changes & acceptance",
    "body": "Contact hello@singhub.app with questions. If either party proposes material changes to the agreed arrangement, those changes require mutual written acceptance; this version does not change earlier agreements. By signing the agreement page or replying with your name, venue, selected plan and explicit acceptance of these terms, you confirm authority and acceptance. Keep a copy of the complete packet."
  }
];

const faqs = [
  {
    "question": "Do I manage another marketing portal?",
    "answer": "No. Send your calendar, artwork or changes to hello@singhub.app. We will handle the SingHUB updates and seek your approval when needed."
  },
  {
    "question": "What if karaoke is on a rotating schedule?",
    "answer": "Send the actual dates, times, host, room, cover and ticket details. We’ll represent confirmed dates individually rather than assuming the same weekly schedule."
  },
  {
    "question": "Can we promote more than karaoke?",
    "answer": "Yes. Relevant approved events, specials, photos and venue amenities can help people explore what else you offer. SingBOARD can feature qualifying event pages."
  },
  {
    "question": "Do I have to offer discounts or perks?",
    "answer": "No. Perks are optional, venue-controlled and only configured after approval and where supported. You decide what works for your business."
  },
  {
    "question": "How do you measure results?",
    "answer": "We share available engagement data and measurable actions monthly. We distinguish recorded activity from verified visits, sales or redemptions and welcome your own observations."
  },
  {
    "question": "What happens when the term ends?",
    "answer": "We discuss whether it makes sense to continue. Standard monthly is $59/month, and Founding partners may continue at $49/month while active and current. No automatic billing or renewal. See your selected agreement."
  },
  {
    "question": "Who owns my photos, flyers and content?",
    "answer": "You keep ownership of your materials. We use approved content to represent and promote your venue during your participation, as described in the full terms."
  }
];

export default function VenuePartnerTermsPage() {
  return (
    <main className="min-h-screen bg-[#090e19] px-5 py-14 text-white print:bg-white print:text-black">
      <div className="mx-auto max-w-3xl">
        <Link href="/venues/premium" className="text-sm font-semibold text-cyan-300 hover:underline print:hidden">Back to SingHUB for venues</Link>
        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300 print:text-slate-700">Venue partnership</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">Partnership Terms &amp; FAQ</h1>
        <p className="mt-3 text-sm text-slate-400 print:text-slate-700">Version 1.0 | December 16, 2026</p>
        <p className="mt-6 text-base leading-7 text-slate-200 print:text-slate-800">Read the terms alongside your selected plan and agreement page. A visit to this page does not enroll your venue or start billing. The free karaoke listing remains available, and Founding offers apply only where agreed in writing.</p>
        <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-4 border-y border-white/15 py-4 print:hidden">
          <a className="font-semibold text-cyan-300 underline" href="#terms">Partnership terms</a>
          <a className="font-semibold text-cyan-300 underline" href="#faq">Frequently asked questions</a>
          <a className="font-semibold text-cyan-300 underline" href="#contact">Contact</a>
        </nav>
        <section id="terms" aria-labelledby="terms-heading" className="mt-10 scroll-mt-24">
          <h2 id="terms-heading" className="text-2xl font-extrabold">Partnership terms</h2>
          <div className="mt-7 space-y-8">{sections.map((section) => (
            <section key={section.title} className="break-inside-avoid">
              <h3 className="text-xl font-bold">{section.title}</h3>
              <p className="mt-2 leading-7 text-slate-300 print:text-slate-800">{section.body}</p>
            </section>
          ))}</div>
        </section>
        <section id="faq" aria-labelledby="faq-heading" className="mt-12 scroll-mt-24 border-t border-white/15 pt-9">
          <h2 id="faq-heading" className="text-2xl font-extrabold">Frequently asked questions</h2>
          <div className="mt-6 space-y-4">{faqs.map((faq) => (
            <article key={faq.question} className="break-inside-avoid rounded-xl border border-white/15 bg-white/5 p-5 print:border-slate-300 print:bg-white">
              <h3 className="text-lg font-bold">{faq.question}</h3>
              <p className="mt-2 leading-7 text-slate-300 print:text-slate-800">{faq.answer}</p>
            </article>
          ))}</div>
        </section>
        <section id="contact" className="mt-10 scroll-mt-24 rounded-xl border border-white/15 bg-white/5 p-5 print:border-slate-300 print:bg-white">
          <h2 className="text-xl font-bold">Questions before you accept?</h2>
          <p className="mt-2 leading-7 text-slate-300 print:text-slate-800">Contact <a className="font-semibold text-cyan-300 underline print:text-blue-800" href="mailto:hello@singhub.app">hello@singhub.app</a>. Keep a copy of your complete agreement and the version of these terms you accept.</p>
        </section>
      </div>
    </main>
  );
}
