// A historical or date-specific appearance must not become a standing host.
export function venueSummaryHost(events) {
  const standing = events.filter(event => !/^date:\d{4}-\d{2}-\d{2}$/i.test(String(event.recurring ?? "").trim()));
  const summary = standing.length ? standing : events;
  return [...new Set(summary.map(event => String(event.host_name ?? "").replace(/[\t\r\n]+/g, " ").trim()).filter(Boolean))].join(", ");
}
