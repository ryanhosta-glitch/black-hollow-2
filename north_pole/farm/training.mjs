// Day 0 uses a separate farm. Replay the short, fixed lesson to go back,
// jump to a topic, or resume without touching the student's season.
import * as E from "./engine.mjs";
import { portrait } from "./art.mjs";
function customer(farm, name, budget) {
  farm.queue.push({
    name,
    i: 0,
    wait: 0,
    limit: 35,
    group: 0,
    budget,
    ad: true,
    help: false,
  });
  farm.d.visits++;
  farm.d.leads++;
}
function start() {
  const farm = E.fresh(2026);
  farm.weather[0] = farm.forecast[0] = 0;
  farm.forecast[1] = 3;
  farm.market[0] = 2500;
  farm.special = { i: 1, n: 4 };
  farm.challenge = { i: 0, goal: 2, accepted: false };
  farm.end = 600;
  return farm;
}
const topics = [
  "Meet Mr. Ferre",
  "Plan your day",
  "Set up the farm",
  "Help shoppers",
  "Get paid",
  "Check the math",
  "Finish the day",
];

// Actions refer to real game buttons. Only reading stops use the coach's Next button.
// Replays use the expected inputs when jumping to a lesson or stepping backwards.
const read = (title, why, focus, next = "Next") => ({
  title,
  why,
  focus,
  next,
});
const act = (action, title, why, instruction, options = {}) => ({
  action,
  title,
  why,
  instruction,
  ...options,
});
const tab = (name, title, why) =>
  act("tab:" + name, title, why, "Choose " + name + " in the farm menu.");
const math = (i, title, why, hint) =>
  act("check:" + i, title, why, "Enter your answer and choose Check answer.", {
    fields: ["answer"],
    hint,
    replay: (f) => E.answerMath(f, f.math[i], f.math[i].value),
  });
const lessons = [
  [
    read(
      "Let’s run a tree farm!",
      "I’m Mr. Ferre. We’ll sell two trees together. Look for the gold outline. Nothing here changes your real farm.",
      "#scene",
      "Start training",
    ),
    read(
      "Whose money is it?",
      "Farm cash buys trees and pays helpers. Your earnings are the money you keep. Look at the two amounts above the farm.",
      ".stats",
    ),
    tab(
      "Morning",
      "How do I get paid?",
      "You earn $100 a day plus part of each sale. That part is called a commission. Sell $100 in trees and you get $5 extra.",
    ),
  ],
  [
    read(
      "Look at the sky",
      "Today is clear. Tomorrow might be cold. Cold shoppers like hot chocolate. Selling cocoa you bought before a freeze can win a bonus.",
      ".forecast",
    ),
    read(
      "Find a good deal",
      "The Gazette tells you why prices change. Look for the 25% off deal on noble firs. Only four are on sale.",
      "#panel > .grid > .card:first-child",
    ),
    act(
      "accept",
      "Try a challenge",
      "A bonus is extra pay. This challenge pays you $12 for selling two balsam firs. On Day 1 you can choose whether to try it.",
      "Click Accept challenge.",
      { replay: (f) => (f.challenge.accepted = true) },
    ),
    tab(
      "Market",
      "Where do trees come from?",
      "Your lot is empty. Buy a few trees to sell. The Market is where you get them.",
    ),
  ],
  [
    act(
      "buy:0",
      "Buy two balsam firs",
      "Quantity means how many. Each tree costs $25. Two trees cost $25 + $25. That’s $50.",
      "Change Quantity to 2. Type 50 in Total. Click Order.",
      { fields: ["n0", "a0"], replay: (f) => E.order(f, 0, 2, 5000) },
    ),
    read(
      "Two trees arrived!",
      "Here is your stock. Premium means fresh. When trees get old, lower the price or compost them. Metal trees stay fresh.",
      ".stock .card",
    ),
    tab(
      "Team",
      "Who can help?",
      "You can take payments yourself or hire a cashier to help.",
    ),
    act(
      "hire:0",
      "Meet June",
      "June takes payments while you help shoppers. Look at the hours she can work. You pay her $11.50 for each hour.",
      "Click Hire on June’s card.",
      { replay: (f) => E.hire(f, 0) },
    ),
    tab(
      "Build",
      "Make room for shoppers",
      "June works on her own. A booth will help her serve more people.",
    ),
    act(
      "build:0",
      "Build a sales booth",
      "A booth is ready right away. Some buildings take days. A heated greenhouse keeps Norfolk pines safe from frost.",
      "Click Buy on the Sales booth card.",
      { replay: (f) => E.build(f, 0) },
    ),
    tab(
      "Advertise",
      "Tell people about your farm",
      "An ad invites shoppers. It costs farm cash. You can pick who sees it.",
    ),
    act(
      "ad",
      "Invite families",
      "Families often want real trees. Road signs cost less than a radio ad. You can run one ad each morning.",
      "Choose Road signs and Families. Click Run ad.",
      { fields: ["channel", "group"], replay: (f) => E.advertise(f, 0, 0, "") },
    ),
    tab(
      "Design",
      "Make the lot special",
      "Lights and paths can bring more visitors. You can change your coat, your sign and your buildings too.",
    ),
    act(
      "design",
      "Light up the farm",
      "Try on a coat color and watch it change in the manager preview. This is your practice farm.",
      "Choose Gold lights or Berry lights, then click Apply design.",
      {
        fields: ["decor", "skin", "coat-preset", "design-coat", "paint-preset", "design-paint"],
        replay: (f, lights) => (f.look.decor = lights),
      },
    ),
    read(
      "Look at your lights",
      "See the lights over the farm? Your two trees and June’s booth are ready for shoppers.",
      "#scene",
    ),
    tab(
      "Open farm",
      "Let’s set a price",
      "You paid $25 for each tree. Selling for more helps pay the bills. If the price is too high, shoppers may leave.",
    ),
    act(
      "price:0",
      "What will shoppers pay?",
      "Retail means the price shoppers pay you. Let’s charge $50 for each tree.",
      "Replace the balsam fir’s Retail price with 50. Click Set.",
      { fields: ["p0"], replay: (f) => (f.prices[0] = 5000) },
    ),
    act(
      "open",
      "Open the gates",
      "Check the hours and speed before you open. On Day 1 the clock keeps going. Today it waits for you.",
      "Keep 09:00 to 10:00 and 1×. Click Open for business.",
      {
        fields: ["start", "end", "speed"],
        replay: E.open,
        after: (f) => customer(f, "Sam", 4500),
      },
    ),
  ],
  [
    read(
      "Meet Sam",
      "Look for Sam in the line. A budget is how much someone plans to spend. Sam has $45 and our tree costs $50.",
      "#live .card",
    ),
    act(
      "help",
      "Help Sam find a tree",
      "A helpful tip might convince Sam to spend a little more. Each job takes five farm minutes.",
      "Click Recommend.",
      { replay: (f) => E.assist(f, "help"), after: (f) => (f.minute = f.next) },
    ),
    act(
      "ring",
      "Make your first sale",
      "Sam wants the $50 tree! Checkout takes payment from the first person in line. Help quickly or shoppers may leave.",
      "Click Checkout to take Sam’s payment.",
      { replay: (f) => E.assist(f, "ring"), after: (f) => (f.minute = f.next) },
    ),
    read(
      "You sold a tree!",
      "See Sam carrying the tree? “Yes!” means a sale. The farm earned $50. Happy shoppers boost your reputation and bring more people.",
      "#scene",
    ),
    tab(
      "Prices",
      "Change prices while open",
      "If shoppers are leaving because your price is too high, you can lower it while the farm is open.",
    ),
    tab(
      "Customers",
      "Back to the line",
      "The balsam fir still costs $50. Keep this price for our last tree.",
    ),
    act(
      "care",
      "Keep trees fresh",
      "Tend stock keeps trees fresh. It also puts one fallen tree back or clears a snowy or slippery path. A messy farm makes shoppers impatient!",
      "Click Tend stock.",
      {
        replay: (f) => E.assist(f, "care"),
        after: (f) => {
          f.minute = f.next;
          f.disruption = f.minute;
          E.tick(f);
        },
      },
    ),
    act(
      "resolve:2",
      "The sign fell down!",
      "An emergency stops the clock. Pay to fix it, lose visitors, or send helpers away from their jobs.",
      "Choose Use staff for 45 min. June will fix it.",
      {
        replay: (f) => E.resolve(f, 2),
        after: (f) => {
          f.minute = f.end;
          f.block = 0;
          customer(f, "Kit", 6000);
          f.phase = "closing";
          f.seed = 1;
        },
      },
    ),
    act(
      "close:1",
      "One last shopper",
      "Only a cashier can help Kit after closing. Extra work is called overtime. It costs more, and June can say no.",
      "Click Offer overtime.",
      { replay: (f) => E.close(f, true) },
    ),
  ],
  [
    read(
      "June sold the second tree!",
      "Find Sales. Two $50 trees made $100. Your commission is 5%. That means $5 for every $100 in sales before tax.",
      ".figures",
    ),
    read(
      "Count your bonuses",
      "You won $20 for your first sale and $12 for the challenge. Correct math on your first try earns $1 too.",
      ".rewards",
    ),
    act(
      "bonus:0",
      "Say thanks to June",
      "You can give a worker $15 from farm cash. This may help them work better for three days. It’s your choice on Day 1.",
      "Click Bonus June.",
      { replay: (f) => E.bonus(f, f.team[0]) },
    ),
    act(
      "audit",
      "Where did the money go?",
      "The farm pays for trees, ads, buildings and wages. It also pays you. Let’s check the numbers.",
      "Click Start math check.",
      { replay: (f) => E.audit(f, { guided: true }) },
    ),
  ],
  [
    math(
      1,
      "Add up your sales",
      "Sales are the money shoppers paid before tax. We sold two trees at $50 each.",
      "$50 + $50 = $100. Type 100.",
    ),
    math(
      2,
      "Find the town tax",
      "The town gets 6.25% of sales. Round to the nearest cent. Half a cent rounds up. On $100, the tax is $6.25.",
      "Multiply $100 by 0.0625. Type 6.25.",
    ),
    math(
      3,
      "Pay the town",
      "Shoppers paid the tax on top of the tree prices. Subtract $6.25 from the drawer to send it to town.",
      "$4,640.94 minus $6.25 leaves $4,634.69. Type 4634.69.",
    ),
    math(
      4,
      "Find your commission",
      "You get 5% of tree sales before tax. Multiply $100 by 0.05. Round to the nearest cent.",
      "For every $100 you sell, you earn $5. Type 5.",
    ),
    math(
      5,
      "Pay yourself",
      "Take $5 out of farm cash. That $5 goes into your earnings. Your daily pay and earlier bonuses are already there.",
      "$4,634.69 minus $5 leaves $4,629.69. Type 4629.69.",
    ),
    math(
      6,
      "Did we make a profit?",
      "We spent more than we sold. That’s a loss. Put a minus sign before your answer.",
      "$230.31 in costs is $130.31 more than our sales. Type -130.31.",
    ),
    math(
      7,
      "Check the cash drawer",
      "Add $100 in sales to the $5,000 we started with. Take away all the bills, including the booth.",
      "$5,100 minus $470.31 leaves $4,629.69. Type 4629.69 without a comma.",
    ),
  ],
  [
    act(
      "advance",
      "Books balanced!",
      "Fix mistakes before the next day. A wrong answer won’t change your bills. Tonight’s math bonuses come after this check.",
      "Click Next morning to see how much you earned.",
      { replay: E.advance },
    ),
    tab(
      "Reports",
      "Check your pay",
      "The farm has paid you. You can check the day’s sales, costs and pay here.",
    ),
    read(
      "Read your pay slip",
      "Find Your pay. You earned $100 for the day, $5 commission and $40 in bonuses. That’s $145 for you!",
      "#panel .figures",
    ),
    act(
      "files",
      "Keep your work safe",
      "The game saves on this device. You can also take your save file home.",
      "Click Save & reports at the top.",
    ),
    act(
      "dismiss",
      "Take a copy home",
      "Download JSON saves a copy. Import JSON opens it. Math report shows what you learned. We won’t save practice work.",
      "Click Close.",
      { modal: "files", focus: "#modal" },
    ),
    act(
      "book",
      "Need a reminder?",
      "Use the Handbook to look up a word. To repeat a lesson later, choose Day 0 training before opening or after closing.",
      "Click Handbook at the top.",
    ),
    act(
      "dismiss",
      "Find help",
      "Try looking up tax in the search box. The handbook will show the matching tips.",
      "Type tax, then click Close.",
      { modal: "book", fields: ["search"] },
    ),
    read(
      "What happens at Christmas?",
      "This is an example certificate. On the last day you can give away healthy trees. If your farm makes a profit, you earn a share.",
      ".certificate",
    ),
    read(
      "You’re ready!",
      "Check the weather, buy a few trees, then hire a cashier or run checkout yourself. Your practice money stays here.",
      "#scene",
    ),
  ],
];
export const course = lessons.flatMap((steps, topic) =>
  steps.map((step) => ({ ...step, topic })),
);
export function trainingFarm(index, lights = "Gold lights") {
  const farm = start();
  for (const step of course.slice(0, index)) {
    step.replay?.(farm, lights);
    step.after?.(farm);
  }
  return farm;
}
const storageKey = "blackHollow.ferre.training.v2";
export function rememberedLesson() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (
      Number.isInteger(saved?.index) &&
      course[saved.index] &&
      ["Gold lights", "Berry lights"].includes(saved.lights)
    )
      return saved.version === 3
        ? saved
        : {
            ...saved,
            index: saved.index >= 36 ? saved.index + 3 : saved.index,
          };
  } catch {}
  return null;
}
// Show the real season review with a completed example, never an archive.
function christmas(f) {
  const sample = structuredClone(f);
  sample.look.name = "Example manager";
  while (sample.phase === "plan") {
    E.open(sample);
    while (sample.phase === "live" || sample.phase === "event") {
      if (sample.phase === "event") E.resolve(sample, 1);
      else E.tick(sample);
    }
    if (sample.phase === "closing") E.close(sample, false);
    E.audit(sample);
    for (const p of sample.math) if (!p.ok) E.answerMath(sample, p, p.value);
    E.advance(sample);
  }
  return sample;
}
const byId = (id) => document.getElementById(id);
function validation(step, f, cents) {
  switch (step.action) {
    case "buy:0":
      if (Number(byId("n0").value) !== 2)
        return ["n0", "We need two trees. Change Quantity to 2."];
      if (cents("a0") !== 5000)
        return ["a0", "Add $25 and $25. Type 50 in Total."];
      break;
    case "ad":
      if (byId("channel").selectedIndex !== 0)
        return ["channel", "Choose Road signs for $12."];
      if (byId("group").selectedIndex !== 0)
        return ["group", "Choose Families for this ad."];
      break;
    case "design":
      if (byId("decor").value === "None")
        return ["decor", "Pick Gold lights or Berry lights."];
      break;
    case "price:0":
      if (cents("p0") !== 5000) return ["p0", "Replace the price with 50."];
      break;
    case "open":
      if (byId("start").value !== "09:00")
        return ["start", "Set Open to 9 in the morning."];
      if (byId("end").value !== "10:00")
        return ["end", "Set Close to 10 in the morning."];
      if (byId("speed").selectedIndex !== 0)
        return ["speed", "Choose 1× speed."];
      break;
    case "dismiss":
      if (
        step.modal === "book" &&
        byId("search").value.trim().toLowerCase() !== "tax"
      )
        return ["search", "Type tax in Search to find the money tips."];
      break;
    default:
      if (step.hint && cents("answer") !== f.math.find((p) => !p.ok).value)
        return ["answer", step.hint];
  }
}
export function showTraining({ resume, first, show, leave, cents, revealDesk }) {
  const root = byId("training"),
    dialog = document.querySelector("dialog");
  const oldScroll = window.scrollY,
    oldFocus = document.activeElement;
  let { index, lights } = resume || { index: 0, lights: "Gold lights" };
  const exitLabel = first ? "Start Day 1" : "Back to my farm";
  let farm, target, area, fields;
  const resize = new ResizeObserver(() =>
    document.body.style.setProperty("--coach", root.offsetHeight + "px"),
  );
  const cancel = (e) => {
    e.preventDefault();
    byId("dismiss").click();
  };
  dialog.addEventListener("cancel", cancel);
  function clear() {
    document
      .querySelectorAll(".lesson-target,.lesson-area")
      .forEach((el) => el.classList.remove("lesson-target", "lesson-area"));
    document.querySelectorAll("[data-locked]").forEach((el) => {
      el.disabled = false;
      delete el.dataset.locked;
    });
    dialog.close();
    document.querySelector("main").before(root);
  }
  function exit() {
    try {
      localStorage.removeItem(storageKey);
    } catch {}
    resize.disconnect();
    clear();
    dialog.removeEventListener("cancel", cancel);
    root.hidden = true;
    root.replaceChildren();
    root.onclick = root.onchange = null;
    document.body.classList.remove("learning");
    document.body.style.removeProperty("--coach");
    leave();
    if (!first && oldFocus?.isConnected)
      oldFocus.focus({ preventScroll: true });
    window.scrollTo(0, first ? 0 : oldScroll);
  }
  function reveal(el) {
    if (revealDesk(el)) return;
    if (dialog.open) {
      dialog.scrollTop = 0;
      return;
    }
    const height = innerHeight - root.offsetHeight;
    const rect = el.getBoundingClientRect();
    const y = scrollY + rect.top - Math.max(12, (height - rect.height) / 2);
    window.scrollTo(0, Math.max(0, y));
  }
  function draw(rebuild = false) {
    clear();
    const step = course[index];
    if (rebuild) farm = trainingFarm(index, lights);
    const previousTab = course
      .slice(0, index)
      .findLast((x) => x.action?.startsWith("tab:"))
      ?.action.slice(4);
    const page = step.focus === ".certificate" ? christmas(farm) : farm;
    show(page, previousTab || "Morning", step.modal);
    if (dialog.open) dialog.prepend(root);
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ index, lights, version: 3 }),
      );
    } catch {}
    const final = index === course.length - 1;
    root.innerHTML = `<div class="coach"><div class="lesson-progress">
 <strong>Day 0</strong><select aria-label="Choose a lesson">${topics.map((name, i) => `<option value="${i}" ${i === step.topic ? "selected" : ""}>${i + 1}. ${name}</option>`).join("")}</select>
 <span>${index + 1} / ${course.length}</span>
 <button data-lesson="back" ${index ? "" : "disabled"}>← Back</button>
 <button data-lesson="exit">${first ? "Skip training" : exitLabel}</button></div>
 <div class="coach-body">${portrait(7)}<div class="coach-copy" aria-live="polite">
 <h2>${step.title}</h2><p>${step.why}</p>
 ${step.instruction ? `<strong>${step.instruction}</strong>` : ""}
 <div role="alert" id="retry"></div></div>
 ${!step.action ? `<button class="primary" data-lesson="next">${final ? exitLabel : step.next} →</button>` : ""}
 ${step.hint ? '<button data-lesson="hint">Show me how</button>' : ""}</div></div>`;
    root.hidden = false;
    target =
      step.action === "dismiss"
        ? byId("dismiss")
        : step.action
          ? document.querySelector(`[data-act="${step.action}"]`)
          : root.querySelector('[data-lesson="next"]');
    fields = (step.fields || []).map(byId);
    const context = step.focus
      ? document.querySelector(step.focus)
      : target.closest(".card") || target;
    area = context;
    for (const el of document.querySelectorAll(
      "main button,main input,main select,#tools button,dialog button,dialog input",
    )) {
      if (
        !el.disabled &&
        !root.contains(el) &&
        el !== target &&
        !fields.includes(el)
      ) {
        el.disabled = true;
        el.dataset.locked = "";
      }
    }
    if (step.action) target.classList.add("lesson-target");
    if (context !== target) context.classList.add("lesson-area");
    for (const el of fields) el.classList.add("lesson-target");
    const focus = fields[0] || target;
    focus.focus({ preventScroll: true });
    if (focus.tagName === "INPUT" && focus.type === "number") focus.select();
    if (revealDesk(fields[0] || (step.action ? target : area), step.action ? target : area))
      return;
    const visibleHeight = innerHeight - root.offsetHeight;
    // Keep the question, rounding rule and answer controls together above the coach.
    if (
      step.hint &&
      target.getBoundingClientRect().bottom - area.getBoundingClientRect().top <
        visibleHeight - 36
    ) {
      reveal(area);
      return;
    }
    reveal(
      fields.length && area.offsetHeight > visibleHeight - 24
        ? fields[0]
        : step.action && area.offsetHeight > visibleHeight - 24
          ? target
          : area,
    );
  }
  function next() {
    if (index === course.length - 1) return exit();
    course[index].after?.(farm);
    if (farm.look.decor !== "None") lights = farm.look.decor;
    index++;
    draw();
  }
  function allow(button) {
    if (button !== target) return false;
    const error = validation(course[index], farm, cents);
    if (!error) return true;
    const [id, message] = error;
    byId("retry").textContent = message;
    const el = byId(id);
    el.focus();
    if (el.type === "number") el.select();
    return false;
  }
  root.onclick = (e) => {
    const action = e.target.closest("button")?.dataset.lesson;
    if (action === "exit") exit();
    if (action === "back" && index) {
      index--;
      draw(true);
    }
    if (action === "next") next();
    if (action === "hint") byId("retry").textContent = course[index].hint;
  };
  root.onchange = (e) => {
    if (e.target.tagName === "SELECT") {
      index = course.findIndex((step) => step.topic === Number(e.target.value));
      draw(true);
    }
  };
  document.body.classList.add("learning");
  resize.observe(root);
  draw(true);
  return { allow, next };
}
