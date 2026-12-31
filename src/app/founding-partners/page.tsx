import type { Metadata } from "next";
import { FoundingRecord } from "./FoundingRecord";
import styles from "./founding.module.css";

export const metadata: Metadata = {
  title: "2026 Founding Venue Partners | SingHUB",
  description: "Meet the seven founding venue partners who believed in SingHUB and helped bring San Diego’s karaoke community together.",
  alternates: { canonical: "/founding-partners" },
};

export default function FoundingPartnersPage() {
  return (
    <main className={styles.page}>
      <div className={styles.frame}>
        <header className={styles.intro}>
          <p className={styles.year}>San Diego County · 2026</p>
          <h1>Founding Venue Partners</h1>
          <p>Thank you to the venues that went on record believing in SingHUB during our founding year.</p>
        </header>
        <FoundingRecord />
        <p className={styles.closing}>Here’s to the karaoke community we’re building together.</p>
      </div>
    </main>
  );
}
