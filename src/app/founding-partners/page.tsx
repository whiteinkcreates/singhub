import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "./founding.module.css";

export const metadata: Metadata = {
  title: "2026 Founding Venue Partners | SingHUB",
  description: "Meet the six founding venue partners who believed in SingHUB and helped bring San Diego’s karaoke community together.",
  alternates: { canonical: "/founding-partners" },
};

const partners = [
  { slug: "cheers-bar-san-diego", name: "Cheers Bar", logo: "cheers", position: "northWest" },
  { slug: "redwing-bar-grill", name: "Redwing Bar & Grill", logo: "redwing", position: "northEast" },
  { slug: "full-circle-saloon", name: "Full Circle Saloon", logo: "full-circle", position: "west" },
  { slug: "regal", name: "The Regal Bar", logo: "regal", position: "east" },
  { slug: "richs-san-diego", name: "Rich’s San Diego", logo: "richs", position: "southWest" },
  { slug: "junkyard-sports-bar-grill-oceanside", name: "Junkyard Sports Bar & Grill", logo: "junkyard", position: "southEast" },
] as const;

export default function FoundingPartnersPage() {
  return (
    <main className={styles.page}>
      <div className={styles.frame}>
        <p className={styles.year}>San Diego County · 2026</p>
        <section className={styles.ring} aria-labelledby="founding-title">
          <div className={styles.message}>
            <Image src="/images/founding-partners/singhub.webp" alt="SingHUB" width={900} height={300} priority className={styles.brand} />
            <p className={styles.kicker}>Thank you to our</p>
            <h1 id="founding-title">Founding Venue<br />Partners</h1>
            <p className={styles.copy}>Thank you for believing in what we’re building and helping bring San Diego’s karaoke community together.</p>
          </div>
          {partners.map((venue) => (
            <Link key={venue.slug} href={`/venues/${venue.slug}`} className={`${styles.partner} ${styles[venue.position]}`}>
              <span className={styles.art}><Image src={`/images/founding-partners/${venue.logo}.webp`} alt="" width={240} height={180} className={venue.logo === "redwing" ? styles.round : undefined} /></span>
              <span className={styles.name}>{venue.name}</span>
            </Link>
          ))}
        </section>
        <p className={styles.closing}>The venues that believed in us first.</p>
      </div>
    </main>
  );
}
