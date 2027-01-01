"use client";

import {useEffect, useState} from "react";
import "./newYearsHolidayWarning.css";

// NYE nightlife window, San Diego local time. Automatically expires.
const START = Date.parse("2026-12-31T00:00:00-08:00");
const END = Date.parse("2027-01-01T06:00:00-08:00");
const DISMISSED_KEY = "singhub-nye-holiday-warning-2026-dismissed";

export function NewYearsHolidayWarning() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => {
      const now = Date.now();
      let dismissed = false;
      try { dismissed = sessionStorage.getItem(DISMISSED_KEY) === "yes"; } catch { /* private mode */ }
      setVisible(now >= START && now < END && !dismissed);
    };
    update();
    const interval = window.setInterval(update, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [visible]);

  if (!visible) return null;

  function dismiss() {
    try { sessionStorage.setItem(DISMISSED_KEY, "yes"); } catch { /* dismissal still works */ }
    setVisible(false);
  }

  return (
    <div className="singhub-nye-backdrop">
      <section className="singhub-nye-modal" role="dialog" aria-modal="true" aria-labelledby="singhub-nye-title" aria-describedby="singhub-nye-description">
        <div className="singhub-nye-discoball" aria-hidden="true">
          <div className="singhub-nye-chain" />
          <span className="singhub-nye-ball">🪩</span>
          <span className="singhub-nye-glint one">✦</span>
          <span className="singhub-nye-glint two">✧</span>
        </div>
        <div className="singhub-nye-sign">
          <div className="singhub-nye-hat" aria-hidden="true">🎉</div>
          <div className="singhub-nye-holly" aria-hidden="true">✨</div>
          <p className="singhub-nye-kicker">NEW YEAR&apos;S EVE NOTICE</p>
          <h2 id="singhub-nye-title">HOLIDAY HOURS<br/>MAY APPLY.<br/><strong>CALL AHEAD.</strong></h2>
          <p id="singhub-nye-description">Before you head out to sing tonight, confirm hours and karaoke with the venue.</p>
          <div className="singhub-nye-stars" aria-hidden="true">✦ ✧ ✦</div>
        </div>
        <button type="button" className="singhub-nye-dismiss" onClick={dismiss} autoFocus>
          GOT IT <span aria-hidden="true">✓</span>
        </button>
        <p className="singhub-nye-footer">ONE-NIGHT HEADS-UP · PARTY RESPONSIBLY 🎤</p>
      </section>
    </div>
  );
}
