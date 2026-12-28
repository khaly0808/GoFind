// The visitor's zone is typed by them and kept on their own device. No GPS.
const KEY = "gofind-zone";
const tidy = (v) => (v || "").toLowerCase().replace(/\bstate\b/g, "").trim();

export function loadZone(fallbackCountry) {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved?.country) return saved;
  } catch {
    /* nothing saved */
  }
  return { city: "", state: "", country: fallbackCountry || "" };
}

export function saveZone(zone) {
  try {
    localStorage.setItem(KEY, JSON.stringify(zone));
  } catch {
    /* private browsing: the zone lasts for this visit */
  }
}

// Does a job's own field, or its older free-text location, mention the place?
const has = (job, field, value) => {
  if (job[field]) return tidy(job[field]) === tidy(value);
  return (job.location || "").toLowerCase().includes(tidy(value));
};

export function inScope(job, zone, scope) {
  if (scope === "world" || !zone.country || job.is_remote) return true;
  if (!has(job, "country", zone.country)) return false;
  return scope === "country" || !zone.state || has(job, "state", zone.state);
}

// Higher is closer: same city, then same state, then everything else.
export function closeness(job, zone) {
  if (!zone.country || job.is_remote || !has(job, "country", zone.country)) return 0;
  if (zone.city && has(job, "city", zone.city)) return 2;
  return zone.state && has(job, "state", zone.state) ? 1 : 0;
}
