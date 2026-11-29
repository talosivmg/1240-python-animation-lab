"use strict";
(() => {
  const byId = id => document.getElementById(id);
  const slug = document.body.dataset.lesson;
  const lesson = globalThis.LAB_LESSONS[slug];
  let scene, pos = 0, timer = null;
  function el(tag, text, cls) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function pause() {
    clearInterval(timer);
    timer = null;
    byId("play").textContent = "Play";
  }
  function display(announce) {
    const s = scene.steps[pos];
    const last = pos === scene.steps.length - 1;
    if (last) pause();
    byId("counter").textContent = (pos + 1) + " / " + scene.steps.length;
    byId("line-no").textContent = "Line " + s.line;
    byId("caption").textContent = s.caption;
    byId("scrub").value = String(pos + 1);
    byId("scrub").setAttribute("aria-valuetext", "Step " + (pos + 1) + " of " + scene.steps.length);
    byId("prev").disabled = pos === 0;
    byId("step").disabled = last;
    byId("play").disabled = last;
    const diagram = byId("visual");
    diagram.className = "visual" + (slug === "bubble" ? " sort" : "");
    diagram.replaceChildren();
    if (!s.values.length) diagram.append(el("span","No node on the surviving path","node"));
    s.values.forEach((value,i) => {
      const active = s.active.includes(i);
      const box = el("div", undefined, (slug === "bubble" ? "bar" : "node") + (active ? " active" : ""));
      if (slug === "bubble") box.style.height = (35 + 112 * value / Math.max(...scene.steps[0].values,1)) + "px";
      box.append(el("strong",String(value)), el("small",slug === "bubble" ? "[" + i + "]" : (active ? "active" : "")));
      if (slug === "bubble" && active) box.append(el("small","active"));
      if (i > 0 && s.edges) {
        const forward = s.edges.some(([a,b]) => a === i-1 && b === i);
        const back = s.edges.some(([a,b]) => a === i && b === i-1);
        if (forward || back) { const mark = el("span",forward && back ? "⇄" : forward ? "→" : "←","connector"); mark.setAttribute("aria-hidden","true"); diagram.append(mark); }
      }
      diagram.append(box);
    });
    const links = byId("edges");
    links.hidden = !s.edges;
    links.textContent = s.edges?.length ? s.edges.map(([from,to,name]) => s.values[from] + "._" + name + " → " + s.values[to]).join(" · ") : "No links shown between these nodes.";
    const vars = byId("vars");
    vars.replaceChildren();
    Object.entries(s.vars).forEach(([name,value]) => {
      const pair = el("div"); pair.append(el("dt",name),el("dd",String(value))); vars.append(pair);
    });
    byId("output").hidden = s.out === undefined;
    byId("output").textContent = s.out === undefined ? "" : "Output\n" + s.out;
    Array.from(byId("code").children).forEach((line,i) => {
      if (i + 1 === s.line) line.setAttribute("aria-current","step");
      else line.removeAttribute("aria-current");
    });
    if (announce) byId("announce").textContent = "Step " + (pos + 1) + ", line " + s.line + ". " + s.caption;
  }
  function go(index, announce = true) {
    pos = Math.max(0,Math.min(scene.steps.length-1,index));
    display(announce);
  }
  function choose() {
    pause();
    scene = lesson.scenes[Number(byId("scenario").value)];
    const lines = scene.code.map(text => { const li = el("li"); li.append(el("code",text)); return li; });
    byId("code").replaceChildren(...lines);
    byId("scrub").max = String(scene.steps.length);
    byId("question").textContent = scene.question;
    byId("answers").replaceChildren(...scene.options.map((answer,index) => {
      const option = el("button",answer);
      option.type = "button";
      option.setAttribute("aria-pressed","false");
      option.addEventListener("click",() => {
        pause();
        for (const other of byId("answers").children) other.setAttribute("aria-pressed",String(other === option));
        byId("feedback").textContent = (index === scene.answer ? "Correct. " : "Try tracing it again. ") + scene.why;
      });
      return option;
    }));
    byId("feedback").textContent = "";
    byId("announce").textContent = "";
    go(0,false);
  }
  function play() {
    pause();
    if (pos === scene.steps.length-1) return;
    byId("play").textContent = "Pause";
    timer = setInterval(() => go(pos + 1,false),Number(byId("speed").value));
  }
  byId("scenario").addEventListener("change",choose);
  byId("speed").addEventListener("change",() => { if (timer !== null) play(); });
  byId("play").addEventListener("click",() => timer === null ? play() : pause());
  byId("prev").addEventListener("click",() => { pause(); go(pos-1); });
  byId("step").addEventListener("click",() => { pause(); go(pos+1); });
  byId("reset").addEventListener("click",choose);
  byId("scrub").addEventListener("input",event => { pause(); go(Number(event.target.value)-1); });
  document.addEventListener("keydown",event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target.closest("a,button,input,select,textarea,[contenteditable]")) return;
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault(); pause(); go(pos + (event.key === "ArrowRight" ? 1 : -1));
  });
  document.addEventListener("visibilitychange",() => { if (document.hidden) pause(); });
  window.addEventListener("pagehide",pause);
  if (slug === "bubble" && byId("custom-form")) {
    const baseCount = lesson.scenes.length;
    byId("custom-form").addEventListener("submit", event => {
      event.preventDefault();
      const input = byId("custom-values");
      const parts = input.value.split(",").map(part => part.trim());
      const numbers = parts.map(Number);
      const valid = numbers.length >= 2 && numbers.length <= 8 && parts.every((part, i) =>
        /^(?:\d{1,3}(?:\.\d{1,2})?|\.\d{1,2})$/.test(part) && Number.isFinite(numbers[i]) && numbers[i] >= 0 && numbers[i] <= 100
      );
      const message = byId("custom-message");
      if (!valid) {
        input.setAttribute("aria-invalid","true");
        message.textContent = "Use 2–8 comma-separated numbers between 0 and 100, with up to two decimal places. Example: 7, 3, 5, 2.";
        return;
      }
      input.removeAttribute("aria-invalid");
      const scenario = globalThis.makeBubbleScene("Your values",numbers);
      lesson.scenes[baseCount] = scenario;
      const menu = byId("scenario");
      if (menu.options.length === baseCount) menu.add(new Option(scenario.title,String(baseCount)));
      menu.value = String(baseCount);
      choose();
      message.textContent = "Trace ready for [" + numbers.join(", ") + "].";
    });
  }
  choose(); byId("player").hidden = false;
})();
