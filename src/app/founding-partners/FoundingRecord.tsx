"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./founding.module.css";

const partners = [
  { slug: "cheers-bar-san-diego", name: "Cheers Bar", logo: "cheers", neighborhood: "University Heights", width: 472, height: 480 },
  { slug: "redwing-bar-grill", name: "Redwing Bar & Grill", logo: "redwing", neighborhood: "North Park", width: 350, height: 350 },
  { slug: "full-circle-saloon", name: "Full Circle Saloon", logo: "full-circle", neighborhood: "Santee", width: 462, height: 372 },
  { slug: "regal", name: "The Regal Bar", logo: "regal", neighborhood: "La Mesa", width: 236, height: 131 },
  { slug: "richs-san-diego", name: "Rich’s San Diego", logo: "richs", neighborhood: "Hillcrest", width: 480, height: 260 },
  { slug: "junkyard-sports-bar-grill-oceanside", name: "Junkyard Sports Bar & Grill", logo: "junkyard", neighborhood: "Oceanside", width: 640, height: 166 },
  { slug: "jts-tavern", name: "JT’s Tavern", logo: "jts", neighborhood: "Grantville", width: 225, height: 225 },
] as const;

export function FoundingRecord() {
  const [paused, setPaused] = useState(false);

  return (
    <section aria-label="2026 founding venue record" className={styles.recordSection}>
      <div className={styles.platter}>
        <div className={styles.disc} data-paused={paused}>
          <div className={styles.center}>
            <Image src="/images/founding-partners/singhub.webp" alt="SingHUB" width={900} height={300} priority />
          </div>
          {partners.map((venue, index) => (
            <div key={venue.slug} className={styles.slot} style={{ "--angle": `${index * (360 / partners.length)}deg` } as CSSProperties}>
              <Link href={`/venues/${venue.slug}`} className={styles.partner} aria-label={`${venue.name}, ${venue.neighborhood}`}>
                <Image src={venue.logo === "jts" ? "https://res.cloudinary.com/dy3lyejkk/image/upload/v1791347096/singhub/venues/jts-tavern/wsiz3tahc9leftozt9os.jpg" : `/images/founding-partners/${venue.logo}.webp`} alt="" width={venue.width} height={venue.height} unoptimized={venue.logo === "jts"} className={venue.logo === "jts" ? styles.jtsLogo : undefined} />
                <span>{venue.neighborhood}</span>
              </Link>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.controls}>
        <button type="button" className={styles.motionButton} onClick={() => setPaused(value => !value)}
          aria-label={paused ? "Resume record rotation" : "Pause record rotation"} aria-pressed={paused}>
          <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span> {paused ? "Spin record" : "Pause record"}
        </button>
      </div>
      <nav aria-label="Founding venue profiles" className={styles.roster}>
        {partners.map(venue => (
          <Link key={venue.slug} href={`/venues/${venue.slug}`}>
            <strong>{venue.name}</strong>
            <span>{venue.neighborhood}</span>
          </Link>
        ))}
      </nav>
    </section>
  );
}
