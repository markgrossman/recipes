import { scaleIngredient } from "./scale.js";

const servings = document.querySelector("#servings");
const button = document.querySelector("#cook");
const status = document.querySelector("#wake");
const ingredients = [...document.querySelectorAll(".ingredients li[data-original]")];
const items = [...ingredients, ...document.querySelectorAll(".method ol > li")];
let cooking = false;
let lock = null;

for (const el of document.querySelectorAll(".controls")) el.hidden = false;

function render() {
  const base = Number(servings.dataset.base);
  const wanted = Number(servings.value);
  const factor = base > 0 && wanted > 0 ? wanted / base : 1;
  for (const li of ingredients) {
    const text = scaleIngredient(li.dataset.original, factor);
    (li.querySelector("span") ?? li).textContent = text;
  }
}
servings.addEventListener("input", render);
for (const step of document.querySelectorAll("[data-step]")) {
  step.addEventListener("click", () => {
    const next = (Number(servings.value) || 0) + Number(step.dataset.step);
    servings.value = Math.min(Math.max(next, Number(servings.min)), Number(servings.max));
    render();
  });
}

async function keepAwake() {
  if (!cooking || document.visibilityState !== "visible") return;
  try {
    lock = await navigator.wakeLock.request("screen");
    if (!cooking) return lock.release();
    status.textContent = "Screen will stay on";
  } catch {
    status.textContent = "Couldn’t keep the screen on";
  }
}

function setCooking(on) {
  cooking = on;
  button.setAttribute("aria-pressed", String(on));
  button.textContent = on ? "Stop cooking mode" : "Start cooking mode";
  document.body.classList.toggle("cooking", on);
  for (const li of items) {
    if (on) {
      const box = document.createElement("input");
      box.type = "checkbox";
      const text = document.createElement("span");
      text.append(...li.childNodes);
      const label = document.createElement("label");
      label.append(box, text);
      li.append(label);
    } else {
      const text = li.querySelector("span");
      if (text) li.replaceChildren(...text.childNodes);
    }
  }
  status.textContent = "";
  if (on) keepAwake();
  else lock?.release();
}
button.addEventListener("click", () => setCooking(!cooking));
// The browser drops the wake lock whenever the tab is hidden.
document.addEventListener("visibilitychange", keepAwake);
render();
