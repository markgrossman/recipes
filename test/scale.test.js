import { test } from "node:test";
import assert from "node:assert/strict";
import { scaleIngredient } from "../src/assets/scale.js";

const cases = [
  ["1 egg", 2, "2 egg"],
  ["1 ½ cups flour", 2, "3 cups flour"],
  ["1 1/4 cups milk", 2, "2 ½ cups milk"],
  ["1/4 tsp salt", 0.5, "⅛ tsp salt"],
  ["½ lemon", 3, "1 ½ lemon"],
  ["1 1/4 cups milk", 0.5, "⅝ cups milk"],
  ["200g chocolate", 1.5, "300g chocolate"],
  ["2-3 cloves garlic", 2, "4-6 cloves garlic"],
  ["2 x 400g tins", 0.5, "1 x 400g tins"],
  ["1.5 kg potatoes", 2, "3 kg potatoes"],
  ["salt, to taste", 3, "salt, to taste"],
  ["1/4 tsp salt", 1, "1/4 tsp salt"],
  ["1 tsp yeast", 0.01, "0.01 tsp yeast"],
];

for (const [line, factor, expected] of cases) {
  test(`${line} × ${factor}`, () => assert.equal(scaleIngredient(line, factor), expected));
}
