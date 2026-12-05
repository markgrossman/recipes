# Recipes

A static recipe site built with [Eleventy](https://www.11ty.dev/) and hosted on GitHub Pages.

## Run locally

    npm install
    npm start      # http://localhost:8080
    npm test

## Add a recipe

Create `src/recipes/<name>.md`:

    ---
    title: My Recipe
    description: One line about it.
    tags: [dinner]
    servings: 4
    prepTime: 10 min
    cookTime: 20 min
    ingredients:
      - 2 cups rice
    # Optional photo, saved under src/assets/:
    # image: /assets/my-recipe.jpg
    ---
    ## Method

    1. First step.

An ingredient ending in a colon, such as `"For the sauce:"` (keep the quotes),
becomes a subheading. Add `source:` to credit where a recipe came from.

If a recipe has no serving count, leave out `servings`; the scaler then offers
batches. Use `yield:` for text such as `About 3 dozen cookies`.

The serving scaler only changes the quantity at the start of an ingredient line,
so write amounts first. In `2 x 400g tins`, only the `2` is scaled.

Don't use `all` or `recipes` as tag names; Eleventy reserves or already uses them.

## Tag icons

Each tag's drawing lives in `lib/icons.js`. A tag without one shows the wooden
spoon. A recipe card uses its food tag (such as `soup`) ahead of its meal tag.

## Icons and link previews

The build draws a 1200×630 preview card for each recipe (a recipe with an
`image` uses that photo instead) and PNG icons from `src/assets/favicon.svg`.
The site's name, address and description live in `src/_data/site.json`; update
`url` there if the domain changes.

## Deploy

1. Push this folder to a GitHub repository on the `main` branch.
2. In the repository, open Settings → Pages and set Source to **GitHub Actions**.
3. Each push to `main` tests, builds and publishes the site.
