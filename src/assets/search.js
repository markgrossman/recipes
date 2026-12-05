const input = document.querySelector("#search");
const cards = [...document.querySelectorAll(".cards li")];

function filter() {
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const card of cards) {
    const text = card.dataset.search.toLowerCase();
    card.hidden = !words.every((w) => text.includes(w));
    if (!card.hidden) shown++;
  }
  document.querySelector("#empty").hidden = shown > 0;
}

input.hidden = false;
input.addEventListener("input", filter);
filter();
