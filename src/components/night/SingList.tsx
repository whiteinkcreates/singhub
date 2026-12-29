"use client";

import { useEffect, useState, type FormEvent } from "react";
import { clipUrl } from "../../lib/profileLinks";
import "./singList.css";

type Entry = { title: string; artist: string; link: string };

function read(key: string): Entry[] {
  const data: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
  if (!Array.isArray(data) || !data.every(row => row && typeof row.title === "string" &&
      typeof row.artist === "string" && typeof row.link === "string" &&
      (!row.link || clipUrl(row.link) === row.link))) throw Error("Unreadable list");
  return data;
}

export function SingList({ owner }: { owner?: string }) {
  const key = "singhub:singlist:v1:" + (owner || "guest");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [clips, setClips] = useState(false);
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    function sync() {
      try {
        setEntries(read(key));
        setReady(true);
        setMessage("");
      } catch {
        setReady(false);
        setEntries([]);
        setMessage("Can’t read this list. Check browser storage and reload.");
      }
    }
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [key]);

  function update(entry: Entry, remove = false) {
    try {
      const current = read(key);
      const match = (item: Entry) => entry.link ? item.link === entry.link :
        !item.link && item.title.toLowerCase() === entry.title.toLowerCase() &&
        item.artist.toLowerCase() === entry.artist.toLowerCase();
      if (!remove && current.some(match)) {
        setMessage("Already saved.");
        return false;
      }
      const next = remove ? current.filter(item => !match(item)) : [entry, ...current];
      localStorage.setItem(key, JSON.stringify(next));
      setEntries(next);
      setMessage((remove ? "Removed " : "Saved ") + entry.title + ".");
      return true;
    } catch {
      setMessage("Couldn’t update the list. Check browser storage.");
      return false;
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const title = String(fields.get("title") || "").trim();
    const artist = String(fields.get("artist") || "").trim();
    const link = clips ? clipUrl(String(fields.get("link") || "")) : "";
    if (!title) return setMessage("Enter a title.");
    if (link === undefined) return setMessage("Use a direct Instagram reel or post, YouTube video or TikTok video link.");
    if (update({ title, artist, link })) form.reset();
  }

  const visible = entries.filter(row => Boolean(row.link) === clips);
  return <section id="singlist" className="sing-list" aria-labelledby="singlist-heading">
    <h2 id="singlist-heading">My SingLIST</h2>
    <p>Saved in this browser only. {owner ? "Links stay on this device after sign-out." : "Guest saves stay separate after sign-in."} Clearing site data removes them.</p>
    <div role="group" aria-label="Show saved items">
      {["Songs to sing", "Performance links"].map((label, i) =>
        <button key={label} type="button" aria-pressed={clips === Boolean(i)}
          onClick={() => { setClips(Boolean(i)); if (ready) setMessage(""); }}>{label}</button>)}
    </div>
    {clips && <p>Save a link from Instagram, YouTube or TikTok. No video is uploaded. The original must stay available.</p>}
    <form key={String(clips)} onSubmit={save}>
      <label>{clips ? "Performance title" : "Song to try"}<input required name="title" maxLength={100}/></label>
      {clips ? <label>Video link<input required type="url" name="link" maxLength={2048} placeholder="https://…"/></label>
        : <label>Original artist (optional)<input name="artist" maxLength={80}/></label>}
      <button type="submit" disabled={!ready}>{clips ? "Save link" : "Add to SingLIST"}</button>
    </form>
    <p role="status">{message}</p>
    {visible.length > 0 && <ul>{visible.map(row =>
      <li key={JSON.stringify(row)}>
        {row.link ? <a href={row.link} target="_blank" rel="noopener noreferrer">{row.title} ↗</a>
          : <span>{row.title}{row.artist && " · " + row.artist}</span>}
        <button type="button" aria-label={"Remove " + row.title} onClick={() => update(row, true)}>Remove</button>
      </li>)}</ul>}
  </section>;
}
