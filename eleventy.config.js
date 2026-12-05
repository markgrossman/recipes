import { readFileSync } from "node:fs";
import { HtmlBasePlugin } from "@11ty/eleventy";
import { icon, mainTag } from "./lib/icons.js";
import { writeImages } from "./lib/images.js";

export default function (eleventyConfig) {
  // Rewrites root-relative links when the site is served from /<repo>/.
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addFilter("icon", icon);
  eleventyConfig.addFilter("mainTag", mainTag);
  eleventyConfig.addPassthroughCopy("src/assets");
  // Self-hosted fonts, so pages make no requests to other sites.
  for (const [family, weights] of [["frank-ruhl-libre", [400, 700]], ["noto-sans", [400, 600, 700]], ["caveat", [500, 700]]]) {
    for (const weight of weights) {
      const file = `${family}-latin-${weight}-normal.woff2`;
      eleventyConfig.addPassthroughCopy({ [`node_modules/@fontsource/${family}/files/${file}`]: `fonts/${file}` });
    }
  }

  let recipes = [];
  eleventyConfig.addCollection("recipes", (api) => {
    recipes = api
      .getFilteredByGlob("src/recipes/*.md")
      .sort((a, b) => a.data.title.localeCompare(b.data.title));
    return recipes;
  });

  eleventyConfig.on("eleventy.after", ({ directories }) => {
    const site = JSON.parse(readFileSync("src/_data/site.json", "utf8"));
    return writeImages(
      directories.output.replace(/\/$/, ""),
      site,
      recipes.map(({ fileSlug, data }) => ({ ...data, slug: fileSlug })),
    );
  });

  eleventyConfig.addCollection("tagList", (api) =>
    [...new Set(api.getFilteredByGlob("src/recipes/*.md").flatMap((r) => r.data.tags ?? []))].sort(),
  );

  return {
    dir: { input: "src", output: "_site" },
    markdownTemplateEngine: "njk",
  };
}
