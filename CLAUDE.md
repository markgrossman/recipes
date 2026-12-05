# Recipe site

Static site built with Eleventy, deployed to https://recipes.grossmanfamily.net by
`.github/workflows/deploy.yml` on every push to `main`. The repository is public.

## Adding a recipe from photos

A request like "add this recipe" with photos or screenshots attached means:

1. Read every image first. A recipe may span several pages. If text is cut off,
   blurry or a page seems to be missing, ask; never guess a quantity or step.
2. Create `src/recipes/<kebab-case-title>.md` in the format below.
3. Run `npm test` and `npm run build` (`npm ci` first if needed).
4. Commit on a new branch and open a pull request. Do not push to `main` unless
   asked to publish directly.
5. In the reply or pull request, list anything to check against the original:
   unclear quantities, an inferred source, anything left out.

## Format

    ---
    title: Matzo Ball Soup
    description: One sentence in your own words.
    tags: [dinner, soup]
    servings: 10
    prepTime: 20 min
    cookTime: 2 hr
    source: Adapted from <book, site or person>
    ingredients:
      - "For the soup:"
      - 3 chicken legs (about 1¼ pounds)
    ---
    ## Method

    1. First step.

- Omit `prepTime` and `cookTime` if the original gives none.
- Keep quantities and units exactly as written.
- Put the amount first on each ingredient line; the serving scaler only changes
  the leading number. Split lines such as "2 eggs and 2 yolks" into two.
- A quoted ingredient ending in a colon becomes a subheading.
- Use `##` headings with numbered lists for the method. Cooking mode only makes
  numbered steps tickable.
- Reuse existing tags where they fit. Never use `all` or `recipes` as a tag.

## Published sources

For recipes from books, magazines or websites, keep the ingredient facts but
rewrite the method concisely in your own words. Leave out headnotes, stories and
asides. Always fill in `source`; if the images don't show it, ask, or say in the
pull request that it is a guess. Family recipes can keep their original wording.

## Story cards

`story:` is an optional list of short notes shown as cards. Only add it from words
the family supplies. Never invent a memory or quote, and never copy a published
headnote into it.

## Photos

- Never commit pictures of recipe text. Transcribe them only.
- Add a dish photo only when asked. Save it as `src/assets/<recipe>.jpg`, resized
  to at most 1600 px wide, with all metadata removed (phone photos carry GPS
  location). Apply the EXIF rotation before stripping, verify no metadata remains,
  and never commit the original. Then set `image: /assets/<recipe>.jpg`.

## Code

`eleventy.config.js` configures the build, `lib/images.js` draws icons and link
preview cards, `src/_data/site.json` holds the site name and address. See
`README.md` for local development.
