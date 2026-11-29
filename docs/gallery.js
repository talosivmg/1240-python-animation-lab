"use strict";
const filters = document.querySelector("#filters");
filters.hidden = false;
filters.addEventListener("click", event => {
  const selected = event.target.closest("button[data-category]");
  if (!selected) return;
  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button === selected));
  }
  let count = 0;
  for (const card of document.querySelectorAll("#lessons .card")) {
    card.hidden = selected.dataset.category !== "All lessons" && selected.dataset.category !== card.dataset.group;
    if (!card.hidden) count++;
  }
  document.querySelector("#count").textContent = count + (count === 1 ? " lesson" : " lessons");
});
const demoFrames = [
  [[7,3,5,8],[0,1],"Compare 7 and 3. Which belongs first?"],
  [[3,7,5,8],[0,1],"Swap. The smaller value, 3, moves left."],
  [[3,7,5,8],[1,2],"Compare 7 and 5. Should they swap?"],
  [[3,5,7,8],[1,2],"Swap. Now 7 sits beside 8."],
  [[3,5,7,8],[2,3],"7 ≤ 8. Keep this pair in place; the pass is complete."]
];
let frame = 0;
const advance = document.querySelector("#demo-step");
advance.hidden = false;
advance.addEventListener("click", () => {
  frame = (frame + 1) % demoFrames.length;
  const [values, active, caption] = demoFrames[frame];
  const chart = document.querySelector("#hero-bars");
  chart.setAttribute("aria-label","Example values " + values.join(", "));
  Array.from(chart.children).forEach((bar, i) => {
    bar.style.setProperty("--h", values[i] * 10 + "%");
    bar.dataset.on = String(active.includes(i));
    bar.firstElementChild.textContent = values[i];
  });
  document.querySelector("#hero-caption").textContent = caption;
  advance.textContent = frame === demoFrames.length - 1 ? "Reset" : "Step";
});
