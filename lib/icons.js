// Hand-drawn line icons, one per tag, on a shared 200×170 canvas.
const DRAWINGS = {
  // Wooden spoon, also the fallback for tags without a drawing.
  spoon: `<g transform="rotate(45 100 85)">
    <path d="M95 105c1-34-4-70-3-99 1-15 17-15 17 1 1 28-4 64-3 98"/>
    <path d="M95 105c-1 11-16 16-16 40 0 20 10 33 22 33 13-1 21-15 20-34-1-23-14-28-15-39"/>
    <path d="M99 120c-8 4-11 14-10 26 1 11 5 19 11 21M101 15c-2 14 2 27 0 43M99 68c1 8 0 16 1 23"/>
    <path d="M68 135c-4 9-4 19 0 28M57 142c-2 5-2 10 0 15M132 130c4 7 5 13 5 20"/></g>`,
  // T-bone steak
  beef: `<path d="M38 82c4-30 40-44 76-39 34 4 61 20 58 46-2 20-22 22-35 30-17 11-30 25-58 21-30-4-45-31-41-58z"/>
    <path d="M38 90c-1 8 0 14 3 20 8 24 24 37 47 39 26 2 40-13 56-23 15-9 28-14 28-34"/>
    <path d="M91 55c-3 18 4 29 2 45-1 9-10 11-9 19M92 79c13-3 24-1 35 5"/>
    <circle cx="68" cy="89" r="10"/><path d="M118 62c10 2 19 7 24 14M110 103c8-1 15-4 20-8M57 34l-7-12M80 27l-2-13"/>`,
  // Plate with fork and knife
  dinner: `<path d="M55 86c1-27 22-45 46-44 26 1 45 20 44 45-1 26-21 44-46 43-25-1-45-19-44-44z"/>
    <path d="M72 86c1-16 13-27 28-27 17 1 28 13 28 28-1 16-13 27-29 26-15 0-27-12-27-27z"/>
    <path d="M22 42c-2 13-4 28 9 31 13-2 12-18 10-31M31 43v29M31 74c2 22-1 44 0 62"/>
    <path d="M173 137c-1-30 1-63 0-96-14 11-17 38-12 56l12 2"/>`,
  // Farfalle (bow-tie pasta)
  pasta: `<g transform="rotate(-18 100 85)">
    <path d="M38 38c19 12 35 33 53 39q9 3 17 0c18-6 33-27 52-40l-6 13 8 11-8 12 8 12-8 12 8 11-8 12 6 13c-19-12-34-32-52-38q-8-3-17 0c-18 6-34 26-53 38l6-13-8-11 8-12-8-12 8-12-8-11 8-12z"/>
    <path d="M91 77c4 3 4 13 0 18M108 77c-4 3-4 13 0 18M99 80v12M81 78L59 62M80 86H56M81 94l-22 16M118 78l22-16M119 86h24M118 94l22 16"/></g>
    <path d="M163 128l12 9M149 141l5 13M33 40L22 31M47 31l-4-13"/>`,
  // Chocolate chip cookie, and a second behind it
  cookies: `<path d="M45 93c1-29 25-50 54-49 6 0 11 1 16 3-3 11 4 19 15 17-1 12 9 19 20 15 3 4 4 10 3 16-3 29-26 50-56 49-30-1-53-22-52-51z"/>
    <path d="M70 76l9 3-4 8-8-4zM101 90l11 2-3 9-10-3zM76 114l10-2 2 9-10 2zM113 121l9-4 4 8-9 4zM96 62l8 2-3 7zM145 35l8-11M159 49l13-5"/>`,
  // A single slice of bread
  bread: `<path d="M55 72C37 61 43 33 70 29c18-9 42-9 60 0 27 4 33 32 15 43v66c0 6-4 9-10 9H65c-6 0-10-3-10-9z"/>
    <path d="M66 67c-12-8-8-24 9-26 15-8 35-8 50 0 17 2 21 18 9 26v66c0 2-1 3-3 3H69c-2 0-3-1-3-3z"/>`,
  // Fish
  fish: `<path d="M35 86c23-45 80-50 111-5l28-27c-6 22-6 41 1 64l-29-28c-29 45-88 42-111-4z"/>
    <circle cx="65" cy="76" r="4"/><path d="M85 58c11 17 11 39 0 55M105 74c5 5 5 11 0 16M119 84c4 4 4 8 0 12M38 90c7 3 13 3 19 0M96 51c8-13 20-16 31-9"/>`,
  // A big chili pepper
  chili: `<path d="M136 54c17 7 22 26 12 49-18 39-69 56-124 38 38-3 58-18 68-43 8-20 10-40 26-45 6-2 12-2 18 1z"/>
    <path d="M111 55c5-9 15-12 22-9 8-5 21 0 22 12-7-2-10 2-15 5-4-6-9-7-13-3-5-5-10-6-16-5zM135 45c-2-13 4-23 18-27l5 9c-9 3-13 9-12 19"/>
    <path d="M133 79c3 15-3 31-15 42M55 53c-9-10 8-18 0-31M78 66c-9-10 8-18 0-31"/>`,
  // Salad bowl with leaves and tomatoes
  salad: `<path d="M30 92h140c-3 34-29 54-70 54S33 126 30 92zM74 146l-3 9h58l-3-9"/>
    <path d="M65 92C41 82 31 58 34 36c23 4 42 19 46 39M39 42c11 11 19 21 26 32"/>
    <path d="M83 76C76 51 86 29 105 16c14 18 16 40 6 57M103 28c-3 13-5 28-4 43"/>
    <path d="M129 82c6-20 21-34 40-39 1 24-11 42-30 49M161 51c-12 10-22 22-29 35"/>
    <path d="M70 92c0-26 37-26 37 0M105 83c7-16 28-11 25 9"/>`,
  // Covered side dish
  side: `<path d="M42 90h116l-8 43c-5 17-95 17-100 0zM33 90h134M52 89c3-52 93-52 96 0"/>
    <path d="M90 50c-2-18 22-18 20 0M68 77c6-12 14-17 24-19M32 108l14 1M154 109l14-1M52 28l8 11M145 31l-8 11"/>`,
  // Steaming bowl
  soup: `<path d="M35 82c2-17 128-19 130-1 1 17-129 19-130 1z"/>
    <path d="M35 84c3 35 24 57 49 63h33c26-7 45-29 48-63M78 148c1 9 44 10 45 0"/>
    <path d="M72 57c-9-10 9-17 0-31M101 54c-10-12 10-21-1-39M130 57c-9-10 9-17 0-31"/>
    <path d="M62 83c10-5 19 3 29 0M112 85c8 4 18-4 27-1"/>`,
  // Fried egg
  breakfast: `<path d="M38 89c-8-23 13-37 34-36 14 1 20-17 44-13 23 4 18 25 33 33 22 12 26 40 5 52-17 10-30-1-47 9-22 14-52 10-58-10-3-12 6-18-11-35z"/>
    <path d="M77 90c1-14 12-23 25-22 14 1 23 11 22 25-1 13-11 22-25 21-13-1-23-11-22-24z"/>
    <path d="M88 87c2-6 6-9 12-9M158 40l11-11M170 55l14-5M142 31l3-14"/>`,
  // Cupcake with a cherry
  dessert: `<path d="M58 98l12 52c18 5 43 5 61 0l12-52M80 103l5 47M101 104v49M121 103l-5 47"/>
    <path d="M55 99c-17-4-14-29 5-29-1-21 22-29 34-21 12-14 40-7 39 14 23-3 31 28 11 36-27 8-63 8-89 0z"/>
    <circle cx="105" cy="31" r="11"/><path d="M108 20c3-8 8-12 15-14M76 79c8 4 16 4 23 1M114 71l9 5"/>`,
  // Carrot
  vegetarian: `<path d="M118 55c13-6 31 11 26 25-12 25-60 55-100 74 16-39 49-90 74-99z"/>
    <path d="M103 69l12 11M81 95l13 11M65 119l9 7M130 59c-2-19 6-35 20-42 5 18-2 33-17 43M139 68c13-13 29-16 42-10-8 15-23 19-39 14M134 63c8-12 14-18 24-25"/>`,
};

const ALIASES = { steak: "beef", noodles: "pasta", stew: "soup", cookie: "cookies", brunch: "breakfast", baking: "dessert", sweet: "dessert", vegetable: "vegetarian", vegan: "vegetarian" };
// Tags that describe the meal or course rather than the food.
const MEALS = new Set(["breakfast", "brunch", "lunch", "dinner", "side", "dessert"]);

const keyFor = (tag = "") => {
  const name = String(tag).toLowerCase();
  return Object.hasOwn(DRAWINGS, name) ? name : Object.hasOwn(ALIASES, name) ? ALIASES[name] : "spoon";
};

export function icon(tag) {
  const key = keyFor(tag);
  return `<svg class="doodle" data-icon="${key}" viewBox="0 0 200 170" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${DRAWINGS[key]}</svg>`;
}

// The tag that best pictures a recipe: the food before the meal.
export function mainTag(tags = []) {
  const drawn = tags.filter((t) => keyFor(t) !== "spoon");
  return drawn.find((t) => !MEALS.has(String(t).toLowerCase())) ?? drawn[0] ?? "spoon";
}
