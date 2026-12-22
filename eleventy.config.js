module.exports = function (eleventyConfig) {
  for (const asset of ["css", "js", "images", "documents", "favicon.ico", "robots.txt"]) {
    eleventyConfig.addPassthroughCopy("site/" + asset);
  }

  eleventyConfig.addGlobalData("assetVersion", "20261223b");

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

  // The n most recent events, newest first
  eleventyConfig.addFilter("latestEvents", (events, n) =>
    [...events].sort((a, b) => b.startDate.localeCompare(a.startDate)).slice(0, n));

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
