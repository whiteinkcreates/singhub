import type { Metadata } from "next";
import Link from "next/link";
import styles from "./profile.module.css";

const title = "Steve Conwai | Artist & DJ | SingHUB";
const description = "Meet San Diego artist and DJ Steve Conwai. Hear his original music and find him at Gaslamplighter.";
const path = "/artists/steve-conwai";
const music = "https://music.apple.com/us";
const tracks = [
  ["Futon", "futon-single/1726048731"],
  ["Rage Room", "rage-room-single/1718434198"],
  ["I Wanted to Write a Love Song", "i-wanted-to-write-a-love-song-single/1773024831"],
];

export const metadata: Metadata = {
  title, description,
  alternates: {canonical: path},
  robots: {index: false, follow: false},
  openGraph: {title, description, url: path, siteName: "SingHUB", images: ["/images/og/singhub-og.png"]},
  twitter: {card: "summary", title, description, images: ["/images/og/singhub-og.png"]},
};

export default function SteveConwaiProfile() {
  return (
    <main className={styles.profile}>
      <article>
        <header className={styles.cover}>
          <div className={styles.record} aria-hidden="true" />
          <p className={styles.label}>Artist / DJ <span>San Diego, CA</span></p>
          <h1>Steve<br />Conwai</h1>
          <p className={styles.intro}>You might know Steve Conwai from Gaslamplighter. On the ride home, give him the next three songs.</p>
        </header>
        <section aria-labelledby="music-title">
          <h2 id="music-title">Beyond the Mic</h2>
          <p>Steve joined the Real Friends lineup at Gaslamplighter. Here are three of his original singles.</p>
          <ol className={styles.tracks}>
            {tracks.map(([name, slug], index) => (
              <li key={slug}>
                <a href={music + "/album/" + slug} aria-label={"Listen to " + name + " on Apple Music"}>
                  <span>0{index+1}</span><strong>{name}</strong><span aria-hidden="true">Play ↗</span>
                </a>
              </li>
            ))}
          </ol>
          <a className={styles.listen} href={music + "/artist/steve-conwai/1689509073"}>Steve Conwai on Apple Music ↗</a>
        </section>
        <section className={styles.venue} aria-labelledby="venue-title">
          <p className={styles.label}>Where to find me</p>
          <h2 id="venue-title">Gaslamplighter</h2>
          <p>536 Market St · Gaslamp Quarter, San Diego</p>
          <p>Ask Steve what he loves about the room and he’ll tell you about the sound system and the cocktails.</p>
          <div className={styles.hours}>
            <strong>Venue karaoke hours</strong>
            <p>Tuesday through Sunday · 9 PM to last call</p>
            <p>Steve works five nights a week. His individual nights are still to be confirmed.</p>
          </div>
          <Link href="/venues/gaslamplighter">See the venue schedule →</Link>
        </section>
      </article>
    </main>
  );
}
