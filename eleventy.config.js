module.exports = function (eleventyConfig) {
  for (const asset of ["css", "js", "fonts", "images", "documents", "favicon.ico", "robots.txt"]) {
    eleventyConfig.addPassthroughCopy("site/" + asset);
  }

  eleventyConfig.addGlobalData("assetVersion", "20261224b");

  // Events: dates are "YYYY-MM-DD" strings in site/_data/events.json.
  const SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const utc = (s) => new Date(s + "T00:00:00Z");

  // short: "17 May", "14–16 Jul"; medium: "17 May 2026"; long: "Sunday 17 May 2026", "14–16 July 2023"
  eleventyConfig.addFilter("eventDate", (start, end, style = "short") => {
    const s = utc(start), e = utc(end || start);
    const M = style === "long" ? LONG : SHORT;
    const dm = (d) => `${d.getUTCDate()} ${M[d.getUTCMonth()]}`;
    const y = (d) => (style === "short" ? "" : ` ${d.getUTCFullYear()}`);
    if (+s === +e) return (style === "long" ? `${DAYS[s.getUTCDay()]} ` : "") + dm(s) + y(s);
    if (s.getUTCFullYear() !== e.getUTCFullYear())
      return `${dm(s)} ${s.getUTCFullYear()} – ${dm(e)} ${e.getUTCFullYear()}`;
    if (s.getUTCMonth() === e.getUTCMonth()) return `${s.getUTCDate()}–${dm(e)}${y(e)}`;
    return `${dm(s)} – ${dm(e)}${y(e)}`;
  });

  // JSON-LD for an event: its own "schema" if it has one, otherwise built
  // from its fields, so new events need no hand-written schema.
  const SITE = "https://www.azmanova.com";
  const text = (html) => String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  eleventyConfig.addFilter("eventSchema", (ev) => {
    if (ev.schema) return ev.schema;
    const me = { "@type": "Person", name: "Albena Azmanova" };
    const s = {
      "@context": "https://schema.org",
      "@type": "Event",
      name: ev.title,
      startDate: ev.startDate,
      endDate: ev.endDate || ev.startDate,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      url: `${SITE}/events/${ev.slug}`,
      performer: me,
    };
    const description = text(ev.subtitle ? `${ev.subtitle}. ${ev.description}` : ev.description);
    if (description) s.description = description;
    if (ev.image) s.image = SITE + ev.image;
    if (ev.location && ev.location.length)
      s.location = { "@type": "Place", name: ev.location[0], address: ev.location.join(", ") };
    if (ev.organizers) s.organizer = { "@type": "Organization", name: text(ev.organizers) };
    return s;
  });

  // The n most recent events, newest first
  eleventyConfig.addFilter("latestEvents", (events, n) =>
    [...events].sort((a, b) => b.startDate.localeCompare(a.startDate)).slice(0, n));

  // Publications: "published" is free text such as "2025", "Apr 2025",
  // "15 Apr, 2025" or "Spring 2021". The year is its last four digits.
  const pubYear = (p) => (String(p.published).match(/(\d{4})(?!.*\d{4})/) || [, "Undated"])[1];
  eleventyConfig.addFilter("pubsByYear", (pubs) => {
    const years = new Map();
    for (const p of pubs) {
      const y = pubYear(p);
      if (!years.has(y)) years.set(y, []);
      years.get(y).push(p);
    }
    return [...years].sort((a, b) => (b[0] === "Undated") - (a[0] === "Undated") || b[0].localeCompare(a[0]));
  });
  eleventyConfig.addFilter("withoutYear", (s) =>
    String(s || "").replace(/,?\s*\d{4}\s*$/, "").trim());
  // Look items up by a key, in the order given: videos | pick("id", ["abc", "def"])
  eleventyConfig.addFilter("pick", (list, key, values) =>
    (values || []).map((v) => list.find((x) => x[key] === v)).filter(Boolean));
  eleventyConfig.addFilter("latestPubs", (pubs, n) => pubs.slice(0, n));

  // [[year, [events newest first]], ...] with the newest year first
  eleventyConfig.addFilter("eventsByYear", (events) => {
    const years = new Map();
    for (const ev of [...events].sort((a, b) => b.startDate.localeCompare(a.startDate))) {
      const y = ev.startDate.slice(0, 4);
      if (!years.has(y)) years.set(y, []);
      years.get(y).push(ev);
    }
    return [...years];
  });
  eleventyConfig.addGlobalData("layout", "base.njk");
  // Events that have their own hand-made page (url "/events/...") get no generated page.
  eleventyConfig.addGlobalData("eventPages", () =>
    require("./site/_data/events.json")
      .filter((e) => !String(e.url || "").startsWith("/events/"))
      .sort((a, b) => b.startDate.localeCompare(a.startDate)));
  eleventyConfig.addGlobalData("permalink", "{{ page.filePathStem }}.html");

  eleventyConfig.setServerOptions({
    port: 8090,
    middleware: [
      (req, res, next) => {
        if (req.url.split("?")[0] === "/home") {
          res.writeHead(301, { Location: "/" });
          return res.end();
        }
        next();
      },
    ],
  });

  return { dir: { input: "site", output: "_site" }, templateFormats: ["njk"] };
};
