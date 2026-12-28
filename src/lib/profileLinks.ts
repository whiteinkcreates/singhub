function secureUrl(raw: unknown) {
  if (typeof raw !== "string" || raw.length > 2048 || !/^https:\/\//i.test(raw)) return;
  try {
    const url = new URL(raw);
    if (!url.username && !url.password && !url.port && url.hostname.includes(".")) return url;
  } catch { return; }
}

// Bookmark only the public path, without referral IDs or sharing tokens.
export function clipUrl(raw: string) {
  const url = secureUrl(raw.trim());
  if (!url) return;
  const host = url.hostname.replace(/^www\./, "");
  const path = url.pathname;
  if (host === "instagram.com" && /^\/(reel|p)\/[\w-]+\/?$/.test(path)) return url.origin + path;
  if (host === "tiktok.com" && /^\/@[\w.-]+\/video\/\d+\/?$/.test(path)) return url.origin + path;
  const id = host === "youtu.be" ? path.slice(1)
    : ["youtube.com", "m.youtube.com"].includes(host)
      ? path === "/watch" ? url.searchParams.get("v") : path.match(/^\/shorts\/([\w-]+)\/?$/)?.[1]
      : null;
  if (id && /^[\w-]{11}$/.test(id)) return "https://youtu.be/" + id;
}

export type Spotlight = { role: string; description: string; action: string; href: string };
export function approvedWork(consent?: string, raw?: string): Spotlight[] {
  if (consent?.trim().toLowerCase() !== "yes" || !raw || raw.length > 10000) return [];
  try {
    const rows: unknown = JSON.parse(raw);
    if (!Array.isArray(rows)) return [];
    return rows.flatMap(row => {
      const url = secureUrl(row?.href);
      if (!url || ![row.role, row.description, row.action].every(
        (value, i) => typeof value === "string" && value.trim() && value.length <= [48,160,32][i]
      )) return [];
      return [{role: row.role.trim(), description: row.description.trim(), action: row.action.trim(), href: url.href}];
    }).slice(0, 3);
  } catch { return []; }
}
