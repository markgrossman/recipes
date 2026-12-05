import { test } from "node:test";
import assert from "node:assert/strict";
import { icon, mainTag } from "../lib/icons.js";

test("food tags win over meal tags", () => {
  assert.equal(mainTag(["dinner", "soup"]), "soup");
  assert.equal(mainTag(["dinner"]), "dinner");
  assert.equal(mainTag(["holiday"]), "spoon");
  assert.equal(mainTag(), "spoon");
});

test("aliases and unknown tags resolve to a drawing", () => {
  assert.match(icon("Vegan"), /data-icon="vegetarian"/);
  assert.match(icon("constructor"), /data-icon="spoon"/);
});
