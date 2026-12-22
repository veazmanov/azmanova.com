module.exports = function (eleventyConfig) {
  for (const asset of ["css", "js", "images", "documents", "favicon.ico", "robots.txt", "sitemap.xml"]) {
    eleventyConfig.addPassthroughCopy("site/" + asset);
  }

  eleventyConfig.addGlobalData("assetVersion", "20261110");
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
