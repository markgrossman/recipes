import { readFileSync } from "node:fs";
import { HtmlBasePlugin } from "@11ty/eleventy";
import { writeImages } from "./lib/images.js";

export default function (eleventyConfig) {
  // Rewrites root-relative links when the site is served from /<repo>/.
  eleventyConfig.addPlugin(HtmlBasePlugin);
  eleventyConfig.addPassthroughCopy("src/assets");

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
