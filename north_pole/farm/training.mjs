// Day 0 uses a separate farm. Replay the short, fixed lesson to go back,
// jump to a topic, or resume without touching the student's season.
import * as E from "./engine.mjs";
import { icon, portrait, product, weather, shopper } from "./art.mjs";
import { scene } from "./scene.mjs";
const { money } = E;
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
const rows = (items) =>
  '<dl class="lesson-list">' +
  items
    .map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`)
    .join("") +
  "</dl>";
const item = (picture, label) =>
  `<div class="example">${picture}<strong>${label}</strong></div>`;
const field = (id, label, value = "") =>
  `<label>${label}<input required id="${id}" inputmode="decimal" autocomplete="off" value="${value}"></label>`;
const amount = (text) =>
  /^-?\d+(\.\d{1,2})?$/.test(text.trim())
    ? Math.round(Number(text) * 100)
    : NaN;
const topics = [
  "Meet Mr. Ferre",
  "Plan your day",
  "Set up the farm",
  "Help shoppers",
  "Get paid",
  "Check the math",
  "Finish the day",
];
function mathStep(index, title, why, example, hint) {
  return {
    title,
    why,
    action: "Check answer",
    instruction:
      index === 3
        ? "Keep the minus sign for a loss. Type the amount after it. Click Check answer."
        : "Type the answer in dollars. Then click Check answer.",
    content: (f) =>
      `<div class="equation">${example(f)}</div>${field("answer", "Your answer in dollars", index === 3 ? "-" : "")}<details><summary>Show me how</summary>${hint(f)}</details>`,
    check: (f, get) =>
      amount(get("answer")) === f.math[index].value ? "" : hint(f),
    apply: (f) => E.answerMath(f, f.math[index], f.math[index].value),
  };
}
const lessons = [
  [
    {
      title: "Let’s run a tree farm!",
      why: "I’m Mr. Ferre. We’ll sell two trees together. Take your time. Nothing you do here changes your real farm.",
      instruction: "Click Start training. Follow the green button each time.",
      action: "Start training",
    },
    {
      title: "Whose money is it?",
      why: "Farm cash buys trees and pays helpers. Your earnings are the money you get to keep. Try to earn as much as you can by Christmas.",
      content: () =>
        rows([
          ["Farm cash", "$5,000"],
          ["Your earnings", "$0"],
        ]),
      instruction: "Which money buys trees? Click Farm cash.",
      action: "Farm cash",
      symbol: "wallet",
    },
    {
      title: "How do I get paid?",
      why: "You earn $100 each day. You also get a small part of each sale. That part is called a commission.",
      content: () =>
        rows([
          ["Sell $100 in trees", "Earn $5 extra"],
          ["Daily pay + commission", "$100 + $5 = $105"],
        ]),
      instruction: "Click Morning to plan our first sale.",
      action: "Morning",
      symbol: "Morning",
    },
  ],
  [
    {
      title: "Look at the sky",
      why: "Today is clear. Tomorrow might be cold. Cold shoppers like hot chocolate. Selling cocoa you bought before a freeze can win a bonus. A cocoa cart lets you sell it.",
      content: () =>
        item(weather(0), "Today · Clear") +
        item(weather(3), "Tomorrow · Deep freeze"),
      instruction: "Click Black Hollow Gazette to check tree prices.",
      action: "Black Hollow Gazette",
      symbol: "news",
    },
    {
      title: "Find a good deal",
      why: "The Gazette tells you why prices change. Look for a sale. Only a few items get the special price.",
      content: () => item(product(1), "Noble fir · 25% off · 4 left"),
      instruction: "Click Daily challenge to see how to earn extra money.",
      action: "Daily challenge",
      symbol: "trophy",
    },
    {
      title: "Try a challenge",
      why: "A bonus is extra pay. Challenges are your choice. Accept one before you open, then reach the goal to earn the bonus.",
      content: () => item(product(0), "Sell 2 balsam firs · Earn $12"),
      instruction: "Click Accept challenge. Let’s earn that $12!",
      action: "Accept challenge",
      apply: (f) => (f.challenge.accepted = true),
    },
    {
      title: "Where do trees come from?",
      why: "You have an empty lot. The Market is where you buy things to sell. Buy just a few at first.",
      instruction: "Click Market to shop for trees.",
      action: "Market",
      symbol: "Market",
    },
  ],
  [
    {
      title: "Buy two trees",
      why: "Quantity means how many. Each tree costs $25. Two trees cost $25 + $25. That’s $50.",
      instruction: "Type 2 in Quantity and 50 in Total. Click Order.",
      action: "Order",
      content: () =>
        item(product(0), "Balsam fir · $25 each") +
        field("quantity", "Quantity") +
        field("total", "Total $"),
      check: (_, get) =>
        get("quantity").trim() !== "2"
          ? "We need two trees. Type 2 in Quantity."
          : amount(get("total")) !== 5000
            ? "Add $25 and $25. Type 50 in Total."
            : "",
      apply: (f) => E.order(f, 0, 2, 5000),
    },
    {
      title: "Two trees arrived!",
      why: "Stock means things you can sell. Older trees lose quality. Lower the price or compost old trees to make room. Metal trees stay fresh.",
      content: (f) =>
        item(product(0), E.qty(f, 0) + " in stock · Premium · New today"),
      instruction: "Click Team to find a helper.",
      action: "Team",
      symbol: "Team",
    },
    {
      title: "Meet June",
      why: "June takes payments while you help shoppers. You pay her for each hour she works. Other helpers care for trees, build or help sell.",
      content: () => item(portrait(0), "June · Cashier · $11.50 an hour"),
      instruction: "Click Hire to add June to your team.",
      action: "Hire",
      apply: (f) => E.hire(f, 0),
    },
    {
      title: "Make room for shoppers",
      why: "June works on her own. Give her shifts that fit her hours. Too many long days can make helpers quit.",
      instruction: "Click Build to see what you can add.",
      action: "Build",
      symbol: "Build",
    },
    {
      title: "Build a sales booth",
      why: "A booth helps June serve more people. Some buildings take days. A heated greenhouse keeps Norfolk pines safe from frost.",
      instruction: "Click Buy to build a booth right away.",
      action: "Buy · $240",
      apply: (f) => E.build(f, 0),
    },
    {
      title: "Tell people about your farm",
      why: "An ad invites shoppers. It costs farm cash. You can pick who sees it.",
      instruction: "Click Advertise to choose an ad.",
      action: "Advertise",
      symbol: "Advertise",
    },
    {
      title: "Invite families",
      why: "Families often want real trees. Road signs cost less than a radio ad. You can run one ad each morning.",
      content: () =>
        rows([
          ["Ad", "Road signs · $12"],
          ["Who sees it?", "Families"],
        ]),
      instruction: "Click Run ad to put up our signs.",
      action: "Run ad",
      apply: (f) => E.advertise(f, 0, 0, "Fresh trees"),
    },
    {
      title: "Make the lot special",
      why: "Lights and paths can bring more visitors. You can change your coat, your sign and your buildings too.",
      instruction: "Click Design to decorate.",
      action: "Design",
      symbol: "Design",
    },
    {
      title: "Light up the farm",
      why: "Pick lights for our practice farm. You’ll get to design your own farm on Day 1.",
      content: (_, lights) =>
        `<label>Lights<select id="lights">${["Gold lights", "Berry lights"].map((x) => `<option ${lights === x ? "selected" : ""}>${x}</option>`).join("")}</select></label>`,
      instruction: "Choose your lights. Click Apply design.",
      action: "Apply design",
      apply: (f, lights) => (f.look.decor = lights),
    },
    {
      title: "Let’s set a price",
      why: "You paid $25 for each tree. Selling for more helps pay the bills. If the price is too high, shoppers may leave.",
      instruction: "Click Open farm to pick prices and hours.",
      action: "Open farm",
      symbol: "Open farm",
    },
    {
      title: "What will shoppers pay?",
      why: "Retail means the price shoppers pay you. Let’s charge $50 for each tree.",
      content: () =>
        item(product(0), "Balsam fir · Cost $25") + field("price", "Retail $"),
      instruction: "Type 50 in Retail. Click Set.",
      action: "Set",
      check: (_, get) =>
        amount(get("price")) === 5000 ? "" : "Type 50 without the dollar sign.",
      apply: (f) => (f.prices[0] = 5000),
    },
    {
      title: "Open the gates",
      why: "On Day 1, pick your hours and speed before opening. The clock keeps going as you play. Today it waits for you.",
      content: () =>
        rows([
          ["Open", "9:00 am"],
          ["Close", "10:00 am"],
          ["Speed", "One step at a time"],
        ]),
      instruction: "Click Open for business. Watch for a shopper!",
      action: "Open for business",
      apply: (f) => {
        E.open(f);
        customer(f, "Sam", 4500);
      },
    },
  ],
  [
    {
      title: "Help Sam find a tree",
      why: "A budget is how much someone plans to spend. Sam has $45. A helpful tip might convince Sam to spend a little more.",
      content: () =>
        item(portrait(shopper("Sam")), "Sam · Wants a balsam fir · $45"),
      instruction: "Click Recommend to help Sam.",
      action: "Recommend",
      apply: (f) => {
        E.assist(f, "help");
        f.minute = f.next;
      },
    },
    {
      title: "Make your first sale",
      why: "Sam wants the $50 tree! Checkout takes payment from the first person in line. Help quickly or shoppers may leave.",
      instruction: "Click Checkout to take Sam’s payment.",
      action: "Checkout",
      apply: (f) => {
        E.assist(f, "ring");
        f.minute = f.next;
      },
    },
    {
      title: "You sold a tree!",
      why: "Your farm just took in $50. Happy shoppers help your reputation. A better reputation brings more people.",
      content: (f) =>
        rows([
          ["Trees left", E.qty(f, 0)],
          ["Sales", money(f.d.sales)],
        ]),
      instruction: "Click Prices to see what you can change while open.",
      action: "Prices",
    },
    {
      title: "Keep the trees fresh",
      why: "Use Prices to lower a price while you’re open. Go back to Customers to help shoppers or care for trees. Each job takes five farm minutes.",
      instruction:
        "Keep the $50 price. Click Tend stock to care for the last tree.",
      action: "Tend stock",
      apply: (f) => {
        E.assist(f, "care");
        f.minute = f.next;
        f.disruption = f.minute;
        E.tick(f);
      },
    },
    {
      title: "Oh no! Our sign fell down",
      why: "Emergencies stop the clock. Pay to fix it, do nothing and lose visitors, or send helpers away from their jobs.",
      instruction:
        "This time, click Use staff. June will fix the sign for free.",
      action: "Use staff for 45 min",
      apply: (f) => {
        E.resolve(f, 2);
        f.minute = f.end;
        f.block = 0;
        customer(f, "Kit", 6000);
        f.phase = "closing";
        f.seed = 1;
      },
    },
    {
      title: "One last shopper",
      why: "It’s closing time. Only a cashier can help Kit now. Extra work is called overtime. It costs more, and June can say no.",
      content: () =>
        item(portrait(shopper("Kit")), "Kit · Wants a balsam fir · $60"),
      instruction: "Click Offer overtime. Let’s ask June.",
      action: "Offer overtime",
      apply: (f) => E.close(f, true),
    },
  ],
  [
    {
      title: "June sold the second tree!",
      why: "You sold two trees for $50 each. Your commission is 5%. That means you get $5 for every $100 in sales before tax.",
      content: (f) =>
        rows([
          ["Sales", money(f.d.sales)],
          ["Your commission", "$5.00"],
          ["Your daily pay", "$100.00"],
        ]),
      instruction: "Click My bonuses to see what else you earned.",
      action: "My bonuses",
      symbol: "trophy",
    },
    {
      title: "Count your bonuses",
      why: "That first sale wins a prize just once. You met the challenge too! Get the math right on your first try to earn $1.",
      content: (f) =>
        rows(
          f.d.rewards.map((r) => [
            r.name.startsWith("Challenge")
              ? "Two-tree challenge"
              : r.name === "Multiplication"
                ? "Order math"
                : "First sale",
            money(r.v),
          ]),
        ),
      instruction: "Click Team bonus to see how to thank June.",
      action: "Team bonus",
    },
    {
      title: "Say thanks to June",
      why: "You can give a worker $15 from farm cash. This may help them work better for three days. It’s your choice on Day 1.",
      instruction: "Click Bonus June to thank her for helping Kit.",
      action: "Bonus June · $15",
      apply: (f) => E.bonus(f, f.team[0]),
    },
    {
      title: "Where did the money go?",
      why: "The farm pays for trees, ads, buildings and wages. It also pays you. Tonight we’ll check the numbers together.",
      content: (f) =>
        rows([
          ["Trees", money(f.d.orders)],
          ["Booth", money(f.d.capital)],
          ["Other bills", money(f.d.expenses)],
        ]),
      instruction: "Click Start math check. You can ask for a hint.",
      action: "Start math check",
      apply: (f) => E.audit(f),
    },
  ],
  [
    mathStep(
      1,
      "Add up your sales",
      "Sales are the money shoppers paid before tax. Add the two tree prices.",
      () => "$50 + $50 = ?",
      () => "Five tens plus five tens make ten tens. Type 100.",
    ),
    mathStep(
      2,
      "Find the tax",
      "Tax goes to the town. Here the tax is 6%. That’s $6 for every $100 in sales.",
      () => "$100 in sales → ? in tax",
      () => "We sold exactly $100. Type 6.",
    ),
    mathStep(
      3,
      "Did the farm make a profit?",
      "Profit is what’s left after costs. We spent more than we sold. That’s a loss. Let’s find how much we lost.",
      (f) =>
        money(f.d.sales) +
        " in sales − " +
        money(f.d.sales - f.math[3].value) +
        " in costs",
      (f) =>
        "Take $100 away from the costs. The loss is " +
        money(-f.math[3].value) +
        ". Type " +
        (f.math[3].value / 100).toFixed(2) +
        " with a minus sign.",
    ),
    mathStep(
      4,
      "Check the cash drawer",
      "Start with $5,000. Add $100 in sales. Take away all money paid out, including the booth. The booth still belongs to the farm.",
      (f) => "$5,100 − " + money(510000 - f.math[4].value) + " = ?",
      (f) =>
        "Subtract the bills from $5,100. You can use a calculator. Type " +
        (f.math[4].value / 100).toFixed(2) +
        " without a comma.",
    ),
  ],
  [
    {
      title: "Books balanced!",
      why: "In the real game, fix any mistakes before the next day. A wrong answer won’t change your bills. Tonight’s math bonuses come after this check.",
      instruction: "Click Reports to see your practice pay.",
      action: "Reports",
      symbol: "Reports",
      apply: (f) => E.advance(f),
    },
    {
      title: "Read your pay slip",
      why: "Reports show sales, bills and lost sales. If farm cash goes below zero, I take over for up to two days. You still earn $100 a day.",
      content: (f) =>
        rows([
          ["Daily pay", "$100.00"],
          ["Commission", "$5.00"],
          ["All bonuses", money(f.pay - 10500)],
          ["Your practice pay", money(f.pay)],
        ]),
      instruction: "Click Save & reports to find your work.",
      action: "Save & reports",
      symbol: "files",
    },
    {
      title: "Keep your work safe",
      why: "Day 1 saves on this device by itself. To play somewhere else, take your save file with you.",
      content: () =>
        rows([
          ["Download JSON", "Save a copy"],
          ["Import JSON", "Open your copy"],
          ["Math report", "See your work"],
        ]),
      instruction: "Click Handbook to learn how to get help.",
      action: "Handbook",
      symbol: "book",
    },
    {
      title: "Need a reminder?",
      why: "Search the Handbook for a word like “tax”. Before opening or after closing, click Day 0 training. Pick a lesson from the list.",
      instruction: "Click Christmas to see the finish line.",
      action: "Christmas",
      symbol: "calendar",
    },
    {
      title: "What happens at Christmas?",
      why: "You play 31 days. On the last day, you can give away healthy trees. If the farm makes a profit, you earn a share. Bigger profits can earn a bigger share.",
      instruction:
        "Click Finish training. You’ll get a certificate when you finish the real season.",
      action: "Finish training",
      symbol: "trophy",
    },
    {
      title: "You’re ready!",
      why: "Remember the first three jobs. Check the weather, buy trees, then hire a cashier or run checkout yourself. Click Guide me through today if you need a reminder.",
      instruction: "Click the green button to leave Day 0.",
    },
  ],
];
export const course = lessons.flatMap((steps, topic) =>
  steps.map((step) => ({ ...step, topic })),
);
export function trainingFarm(index, lights = "Gold lights") {
  const farm = start();
  for (const step of course.slice(0, index)) step.apply?.(farm, lights);
  return farm;
}

const storageKey = "blackHollow.ferre.training.v1";
export function rememberedLesson() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (
      Number.isInteger(saved?.index) &&
      course[saved.index] &&
      ["Gold lights", "Berry lights"].includes(saved.lights)
    )
      return saved;
  } catch {}
  return null;
}
export function showTraining({ resume, first, still, leave }) {
  const root = document.getElementById("training"),
    main = document.querySelector("main"),
    tools = document.getElementById("tools");
  const oldScroll = window.scrollY,
    oldFocus = document.activeElement;
  let { index, lights } = resume || { index: 0, lights: "Gold lights" };
  const exitLabel = first ? "Start Day 1" : "Back to my farm";
  main.hidden = tools.hidden = true;
  root.hidden = false;
  document.body.classList.add("learning");
  root.classList.toggle("still", still);
  function exit() {
    try {
      localStorage.removeItem(storageKey);
    } catch {}
    root.hidden = true;
    root.replaceChildren();
    root.onclick = root.onsubmit = root.onchange = null;
    document.body.classList.remove("learning");
    main.hidden = tools.hidden = false;
    leave();
    if (!first && oldFocus?.isConnected)
      oldFocus.focus({ preventScroll: true });
    window.scrollTo(0, first ? 0 : oldScroll);
  }
  function draw() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ index, lights }));
    } catch {}
    const step = course[index],
      f = trainingFarm(index, lights);
    const final = index === course.length - 1;
    root.innerHTML = `<div class="training-head"><div class="label">${icon("pine")} Day 0 · Training</div>
 <button type="button" data-lesson="exit">${first ? "Skip training · Start Day 1" : exitLabel}</button></div>
 <div class="training-view">${scene(f.history.length ? { ...f, phase: "evening", minute: f.end, forecast: [0] } : f, true)}</div>
 <div class="lesson-card">
 <div class="lesson-progress"><label>Lesson<select aria-label="Choose a lesson">${topics.map((name, i) => `<option value="${i}" ${i === step.topic ? "selected" : ""}>${i + 1}. ${name}</option>`).join("")}</select></label>
 <div><span>Step ${index + 1} of ${course.length}</span><progress value="${index + 1}" max="${course.length}"></progress></div></div>
 <form novalidate>
 <div class="mentor"><div>${portrait(7)}<b>Mr. Ferre</b></div><h2 tabindex="-1">${step.title}</h2><p>${step.why}</p></div>
 <div class="task"><p>${step.instruction}</p>
 ${step.content?.(f, lights) || ""}
 <div role="alert" id="retry"></div>
 <button type="submit" class="primary" data-lesson="next">${icon(step.symbol)}${final ? exitLabel : step.action} <span aria-hidden="true">→</span></button></div>
 </form></div>
 <div class="lesson-bottom"><button type="button" data-lesson="back" ${index ? "" : "disabled"}>← Back</button><span>Practice only · No timer</span></div>`;
    const title = root.querySelector("h2");
    title.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (root.querySelector("form").getBoundingClientRect().bottom > innerHeight)
      root.querySelector(".lesson-card").scrollIntoView({ block: "start" });
    root.onsubmit = (e) => {
      e.preventDefault();
      if (final) return exit();
      const get = (id) => root.querySelector("#" + id).value;
      const error = step.check?.(f, get);
      if (error) {
        root.querySelector("#retry").textContent = error;
        const input = root.querySelector(
          error.includes("Quantity") ? "#quantity" : "#total, #price, #answer",
        );
        if (input?.value.startsWith("-")) {
          input.focus();
          input.setSelectionRange(1, input.value.length);
        } else input?.select();
        return;
      }
      if (root.querySelector("#lights")) lights = get("lights");
      index++;
      draw();
    };
  }
  root.onclick = (e) => {
    const action = e.target.closest("button")?.dataset.lesson;
    if (action === "exit") exit();
    if (action === "back" && index) {
      index--;
      draw();
    }
  };
  root.onchange = (e) => {
    if (e.target.matches(".lesson-progress select")) {
      index = course.findIndex((step) => step.topic === Number(e.target.value));
      draw();
    }
  };
  draw();
}
