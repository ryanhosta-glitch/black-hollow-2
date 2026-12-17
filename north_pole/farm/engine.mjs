// Currency in cents. Round once per percentage charge.
export const rules = {
  base: 10000,
  commission: 5,
  tax: 6.25,
  recovery: 300000,
  takeover: 2,
  brackets: [
    [250000, 5],
    [250000, 10],
    [500000, 15],
    [1000000, 20],
    [Infinity, 25],
  ],
  salvage: 55,
  buildingSale: 50,
  bonus: 1500,
  accuracy: 100,
  award: 2000,
  ad: [1200, 2400, 3600, 5000],
  maxOrderAwards: 9,
  traffic: 0.085,
  adBoost: 0.18,
  overtime: 60,
  accept: 0.75,
  challenge: 1200,
};
// Label, wholesale, retail, days per grade, disposal class
export const goods = [
  ["Balsam fir · 6 ft", 2850, 6200, 3, "cut"],
  ["Noble fir · 7 ft", 3925, 8500, 4, "cut"],
  ["Blue spruce · 6 ft", 3450, 7400, 5, "cut"],
  ["Aluminum · 5 ft", 4800, 9900, 0, "durable"],
  ["Norfolk pine · 3 ft", 2125, 4500, 8, "living"],
  ["Self-watering stand", 1175, 2400, 0, "durable"],
  ["Mistletoe", 245, 700, 2, "plant"],
  ["Scented pinecones", 315, 800, 6, "plant"],
  ["Hot chocolate", 125, 400, 1, "food"],
];
export const grades = ["Premium", "Good", "Fair", "Poor", "Unsellable"];
export const buildings = [
  ["Sales booth", 24000, 0],
  ["Display racks", 16000, 0],
  ["Storage shed", 32000, 1],
  ["Tree baler", 42000, 1],
  ["Lighting", 12500, 0],
  ["Cocoa cart", 10000, 0],
  ["Heated greenhouse", 60000, 2],
  ["Extra land", 35000, 1],
];
export const staff = [
  ["June", "Cashier", 1150, 7, 22, 110],
  ["Leo", "Sales", 1050, 9, 17, 98],
  ["Bo", "Handler", 1010, 6, 16, 105],
  ["Ana", "Caretaker", 995, 6, 18, 102],
  ["Ivy", "Builder", 1250, 7, 17, 112],
  ["Jay", "Maintenance", 1100, 9, 20, 100],
  ["Mia", "Cashier", 1240, 10, 23, 125],
];
export const channels = ["Road signs", "Gazette", "Social media", "Radio"],
  groups = ["Families", "Collectors", "Bargain hunters"];
export const skies = ["Clear", "Snow", "High winds", "Deep freeze", "Mild"];
export const date = (d) => (d <= 6 ? "Nov " + (24 + d) : "Dec " + (d - 6));
export const money = (c) =>
  (c < 0 ? "−" : "") + "$" + (Math.abs(c) / 100).toFixed(2);
const round = Math.round,
  pct = (v, p) => round((v * p) / 100),
  sum = (a) => a.reduce((x, y) => x + y, 0);
function random(s) {
  s.seed = (Math.imul(1664525, s.seed) + 1013904223) >>> 0;
  return s.seed / 4294967296;
}
const pick = (s, n) => Math.floor(random(s) * n);
const zeros = () => goods.map(() => 0);
const defaultLook = {
  name: "Manager",
  skin: "🧑🏽",
  coat: "#bc4836",
  paint: "#994331",
  style: "Lodge",
  sign: "Fresh from Black Hollow",
  decor: "None",
  path: "Snow",
  fence: "None",
  garden: "None",
  display: "Rows",
};
export function fresh(seed = Date.now() >>> 0) {
  const s = {
    version: 1,
    seed,
    day: 1,
    cash: 500000,
    pay: 0,
    rep: 60,
    prices: goods.map((g) => g[2]),
    lots: [],
    team: [],
    sites: [],
    history: [],
    math: [],
    awards: [],
    regulars: [],
    log: [],
    queue: [],
    start: 540,
    end: 1020,
    speed: 1,
    quiet: true,
    still: false,
    look: { ...defaultLook },
  };
  s.weather = Array.from({ length: 37 }, () => pick(s, 5));
  s.people = staff.map(() => ({
    weak: random(s) < 0.1,
    xp: 0,
    trait: ["Patient", "Cheerful", "Independent"][pick(s, 3)],
  }));
  morning(s);
  return s;
}
export const built = (s, i) => s.sites.some((b) => b.i === i && !b.left);
export const grade = (l) => Math.min(4, Math.floor(l.wear));
export const qty = (s, i) =>
  sum(s.lots.filter((l) => l.i === i && grade(l) < 4).map((l) => l.n));
export const stock = (s) => sum(s.lots.map((l) => l.cost * l.n));
export const assets = (s) => sum(s.sites.map((b) => buildings[b.i][1]));
export const capacity = (s) => 60 + 100 * built(s, 7) + 40 * built(s, 1);
export const volume = (s) => sum(s.lots.map((l) => l.n));
export const net = (d) => d.sales + d.other - d.cogs - d.expenses - d.salary;
export function share(profit) {
  let v = Math.max(0, profit),
    total = 0;
  for (const [size, rate] of rules.brackets) {
    total += pct(Math.min(v, size), rate);
    v = Math.max(0, v - size);
  }
  return total;
}
function newLedger(s, resumed = false) {
  return {
    cash: s.cash,
    stock: goods.map((_, i) =>
      sum(s.lots.filter((lot) => lot.i === i).map((lot) => lot.n)),
    ),
    inventoryValue: stock(s),
    tax: resumed && ["live", "event", "closing", "evening"].includes(s.phase)
      ? pct(s.d.sales, rules.tax)
      : 0,
    minute: s.minute,
    resumed,
    rows: [],
  };
}
function record(s, kind, label, cash = 0, details = {}) {
  s.d.ledger?.rows.push({ minute: s.minute, kind, label, cash, ...details });
}
function morning(s) {
  s.phase = "plan";
  s.queue = [];
  s.departures = [];
  s.mess = [];
  s.work = null;
  s.minute = s.start;
  s.event = false;
  s.ad = null;
  s.log = [];
  s.ot = [];
  s.donated = 0;
  s.forecast = s.weather
    .slice(s.day - 1, s.day + 6)
    .map((w, i) => (random(s) < i * 0.11 ? pick(s, 5) : w));
  s.trend = pick(s, 3);
  s.market = goods.map((g) =>
    round(g[1] * (0.86 + s.trend * 0.1 + random(s) * 0.08)),
  );
  s.special = { i: pick(s, 9), n: 3 + pick(s, 9) };
  s.d = {
    day: s.day,
    opening: s.cash,
    sales: 0,
    other: 0,
    cogs: 0,
    expenses: 0,
    salary: 0,
    tax: 0,
    orders: 0,
    capital: 0,
    units: zeros(),
    amount: zeros(),
    visits: 0,
    happy: 0,
    lost: {},
    wages: [],
    fees: [],
    rewards: [],
    leads: 0,
    conversions: 0,
    ledger: newLedger(s),
  };
  s.team.forEach((e) => {
    e.tasks = 0;
    e.paid = false;
  });
  s.challenge = {
    i: s.forecast[0] === 3 ? 8 : pick(s, 9),
    goal: 1 + pick(s, 3),
    accepted: false,
  };
  s.disruption = pick(s, 4) === 0 ? s.start + 20 + pick(s, 160) : null;
}
function note(s, msg) {
  s.log.unshift(msg);
  s.log.length = Math.min(16, s.log.length);
}
function expense(s, label, v, kind = "expense") {
  s.cash -= v;
  s.d.expenses += v;
  s.d.fees.push({ label, v });
  if (v) record(s, kind, label, -v);
}
function award(s, name, v = rules.award) {
  if (s.awards.includes(name)) return;
  s.awards.push(name);
  s.d.rewards.push({ name, v });
  note(s, "★ " + name + " +" + money(v));
}
export function build(s, i) {
  const b = buildings[i];
  if (
    s.phase !== "plan" ||
    !b ||
    s.sites.some((x) => x.i === i) ||
    s.cash < b[1]
  )
    return;
  s.cash -= b[1];
  s.d.capital += b[1];
  record(s, "construction", b[0], -b[1]);
  s.sites.push({ i, left: b[2] });
}
export function hire(s, i) {
  if (s.phase !== "plan" || !staff[i]) return;
  const k = s.team.findIndex((e) => e.i === i);
  if (k >= 0) s.team.splice(k, 1);
  else s.team.push({ i, bad: 0, tasks: 0, boost: 0, paid: false });
}
export function advertise(s, i, group, copy) {
  if (s.phase !== "plan" || s.ad || s.cash < rules.ad[i]) return;
  expense(s, channels[i], rules.ad[i]);
  s.ad = { i, group, copy };
  s.d.ad = channels[i] + " · " + groups[group];
}
export const unit = (s, i) =>
  s.special.i === i && s.special.n ? pct(s.market[i], 75) : s.market[i];
export function problem(s, skill, q, value, answer) {
  const key = s.day + "-" + s.math.length;
  const p = { key, day: s.day, skill, q, value, answers: [], ok: false };
  s.math.push(p);
  if (answer !== undefined) answerMath(s, p, answer);
  return p;
}
export function answerMath(s, p, a) {
  if (p.ok || !Number.isSafeInteger(a)) return;
  // Settle only the current problem. Retrying, restoring, or replaying
  // a completed answer must never cause a second transfer.
  if (s.phase === "audit" && p !== s.math.find((item) => !item.ok)) return;
  p.answers.push(a);
  p.ok = a === p.value;
  if (p.ok && s.phase === "audit" && s.d.settlement && !s.d.settlement.automatic) {
    const d = s.d,
      flow = d.settlement;
    if (p.skill === "Pay sales tax" && !flow.taxPaid) {
      s.cash -= d.tax;
      flow.taxPaid = true;
      if (d.tax) record(s, "tax", "Town tax paid", -d.tax, { tax: -d.tax });
    }
    if (p.skill === "Pay commission" && !flow.commissionPaid) {
      s.cash -= flow.commission;
      s.pay += flow.commission;
      d.salary += flow.commission;
      flow.commissionPaid = true;
      if (flow.commission) record(s, "commission", "Manager commission", -flow.commission);
    }
  }
  if (
    p.ok &&
    p.answers.length === 1 &&
    (p.skill !== "Multiplication" ||
      s.d.rewards.filter((r) => r.name === p.skill).length <
        rules.maxOrderAwards)
  )
    s.d.rewards.push({ name: p.skill, v: rules.accuracy });
}
export function order(s, i, n, a) {
  const cost = unit(s, i),
    v = n * cost;
  if (
    s.phase !== "plan" ||
    !goods[i] ||
    !Number.isSafeInteger(a) ||
    !Number.isInteger(n) ||
    n < 1 ||
    volume(s) + n > capacity(s) ||
    v > s.cash
  )
    return "Check the quantity, cash and storage space.";
  if ((i === 4 && !built(s, 6)) || (i === 8 && !built(s, 5)))
    return "Build " + buildings[i === 4 ? 6 : 5][0] + " first.";
  if (i === s.special.i && s.special.n) {
    if (n > s.special.n) return "Order the remaining special first.";
    s.special.n -= n;
  }
  s.cash -= v;
  s.d.orders += v;
  s.lots.push({ i, n, cost, age: 0, wear: 0 });
  record(s, "order", "Delivery · " + goods[i][0], -v, {
    product: i, units: n, inventory: v,
  });
  const p = problem(s, "Multiplication", n + " × " + money(cost), v, a);
  if (i === 8 && s.forecast[1] === 3) s.lots.at(-1).prepared = s.day + 1;
  return p.ok
    ? "Correct! Stock delivered."
    : "Stock delivered at the true cost. Multiply cents by quantity and retry tonight.";
}
export function removeLot(s, k, donate = false) {
  const l = s.lots[k];
  if (!l || !["plan", "evening"].includes(s.phase)) return;
  if (donate) {
    if (s.day !== 31 || l.i > 4 || l.i === 3 || grade(l) > 1 || !l.age) return;
    s.donated += l.n;
  } else if (["durable", "food"].includes(goods[l.i][4])) return;
  s.d.cogs += l.n * l.cost;
  record(s, "inventory", (donate ? "Donation · " : "Compost · ") + goods[l.i][0], 0, {
    product: l.i, units: -l.n, inventory: -l.n * l.cost,
  });
  s.lots.splice(k, 1);
}
export function open(s) {
  if (s.phase !== "plan" || s.end <= s.start) return;
  s.phase = "live";
  s.minute = s.start;
  s.disruption =
    s.disruption === null
      ? null
      : s.start + Math.min(s.end - s.start - 1, s.disruption % 180);
  s.next = 0;
  s.block = 0;
  s.penalty = 0;
}
export const active = (s, e) =>
  s.minute >= staff[e.i][3] * 60 && s.minute < staff[e.i][4] * 60;
function effort(s, e) {
  const p = s.people[e.i];
  return (
    ((p.weak ? 0.46 : 1) *
      (e.boost ? 1.4 : 1) *
      (1 + Math.min(0.5, p.xp * 0.025)) *
      staff[e.i][5]) /
    100
  );
}
// A cashier can serve a shopper in the same minute they arrive. Keep
// their outcome for the scene even when the queue was never rendered.
function departure(s, c, reason, price = 0) {
  const { name, i, group } = c;
  s.departures = [
    { name, i, group, reason, price, minute: s.minute, clerk: c.clerk ?? 7 },
    ...(s.departures || []),
  ].slice(0, 3);
}
function loss(s, c, why) {
  departure(s, c, why);
  s.d.lost[why] = (s.d.lost[why] || 0) + 1;
  note(s, "😞 " + why);
}
function charm(s) {
  return Math.sqrt(
    ["decor", "path", "fence", "garden", "display"].filter(
      (k) => !["None", "Snow", "Rows"].includes(s.look[k]),
    ).length,
  );
}
function arrive(s) {
  const w = s.forecast[0],
    ad = s.ad && random(s) < rules.adBoost * (s.ad.i + 1);
  const group = ad ? s.ad.group : pick(s, 3),
    repeat = s.regulars.length && random(s) < 0.14;
  const name = repeat
    ? s.regulars[pick(s, s.regulars.length)]
    : ["Sam", "Taylor", "Robin", "Ali", "Jess", "Kit", "Drew", "Sky"][
        pick(s, 8)
      ];
  let i = pick(s, 9);
  if (group === 0 && random(s) < 0.5) i = pick(s, 3);
  if (group === 1 && random(s) < 0.4) i = 3;
  if (w === 3 && random(s) < 0.45) i = 8;
  const budget = round(
    goods[i][2] *
      (0.83 +
        random(s) * 0.64 -
        (group === 2 ? 0.12 : 0) -
        (s.day >= 30 ? 0.34 : 0)),
  );
  const c = {
    name,
    group,
    i,
    budget,
    wait: 0,
    limit: 20 + pick(s, 35) + round(charm(s) * 4),
    ad: !!ad,
    repeat: !!repeat,
    help: false,
  };
  if (group === 0) {
    c.family = 2 + pick(s, 3);
    c.limit += c.family * 2;
    c.budget += c.family * 100;
  }
  s.queue.push(c);
  s.d.visits++;
  if (ad) s.d.leads++;
  note(s, name + (repeat ? " is back" : "") + " · Looking for " + goods[i][0]);
}
function serve(s, clerk = 7) {
  const c = s.queue.shift();
  if (!c) return;
  c.clerk = clerk;
  const l = s.lots.find((l) => l.i === c.i && grade(l) < 4);
  if (!l) return loss(s, c, "Out of stock");
  const price = s.prices[c.i];
  if (price > c.budget * (c.help ? 1.18 : 1) * (1 - grade(l) * 0.16))
    return loss(s, c, grade(l) ? "Quality for price" : "Over budget");
  const d = s.d;
  if (
    c.i === 8 &&
    l.prepared === s.day &&
    s.forecast[0] === 3 &&
    price > l.cost
  )
    d.prevention = "Cold snap cocoa";
  if (
    c.i === 4 &&
    s.forecast[1] === 3 &&
    price < goods[4][2] &&
    price > l.cost &&
    c.budget < goods[4][2]
  )
    d.prevention = "Pine sale before frost";
  l.n--;
  if (s.mess) s.mess = s.mess.filter((m) => m.i !== c.i);
  s.lots = s.lots.filter((x) => x.n);
  d.cogs += l.cost;
  const tax = pct(d.sales + price, rules.tax) - pct(d.sales, rules.tax);
  d.sales += price;
  record(s, "sale", "Sale · " + goods[c.i][0], price, {
    product: c.i, units: -1, inventory: -l.cost,
  });
  if (tax) record(s, "tax", "Town tax collected", 0, { tax });
  s.cash += price;
  d.units[c.i]++;
  d.amount[c.i] += price;
  if (c.ad) d.conversions++;
  if (
    (c.wait < c.limit * 0.75 && grade(l) < 2) ||
    c.help ||
    random(s) < 0.25 * charm(s)
  )
    d.happy++;
  s.regulars = [...new Set([...s.regulars, c.name])];
  departure(s, c, "Sold", price);
  note(s, "😊 " + c.name + " bought " + goods[c.i][0] + " · " + money(price));
}
export function assist(s, task) {
  if (s.phase !== "live" || s.minute < s.next) return;
  if (task === "ring") serve(s);
  else if (task === "help") {
    const c = s.queue.find((c) => !c.help);
    if (c) c.help = true;
  } else {
    s.d.care = true;
    tidy(s, 7);
  }
  s.next = s.minute + 5;
}
export function resolve(s, i) {
  if (
    s.phase !== "event" ||
    (i === 0 && s.cash < 4500) ||
    (i === 2 && !s.team.some((e) => active(s, e)))
  )
    return;
  if (i === 0) expense(s, "Storm repair", 4500);
  if (i === 1) s.penalty = 90;
  if (i === 2) s.block = 45;
  s.phase = "live";
  s.event = false;
}
// A displaced tree remains saleable. Its place in the rack stays empty until
// somebody straightens it, or the last tree of that kind sells.
function scatter(s, i, kind) {
  if (s.mess.some((m) => m.i === i)) return;
  s.mess.push({ i, kind, minute: s.minute });
  note(
    s,
    kind === "snow"
      ? "Snow blocks the path. Tend stock!"
      : kind === "melt"
        ? "Slippery path! Tend stock."
        : goods[i][0] +
          (kind === "wind" ? " blew over!" : " left in the aisle."),
  );
}
function tidy(s, actor) {
  const m = s.mess?.shift();
  if (!m) return false;
  s.work = { ...m, actor, minute: s.minute };
  note(
    s,
    (actor === 7 ? "You" : staff[actor][0]) +
      (m.i < 0 ? " cleared the path." : " stood a tree back up."),
  );
  return true;
}
function yard(s, w) {
  s.mess = (s.mess || []).filter((m) => m.i < 0 || qty(s, m.i));
  const age = s.minute - s.start;
  if (age % 45 === 8) {
    if (w === 2) {
      const trees = [0, 1, 2, 3, 4].filter(
        (i) => qty(s, i) && !s.mess.some((m) => m.i === i),
      );
      if (trees.length) scatter(s, trees[0], "wind");
    }
    if (w === 1 || w === 4) scatter(s, -1, w === 1 ? "snow" : "melt");
  }
  for (const c of s.queue)
    if (c.i < 5 && c.wait === 9 && !c.help && qty(s, c.i))
      scatter(s, c.i, "aisle");
}
export function tick(s) {
  if (s.phase !== "live") return;
  if (s.minute === s.disruption) {
    s.event = true;
    s.phase = "event";
    s.disruption = null;
    return;
  }
  const w = s.forecast[0],
    late = s.minute >= 1020;
  yard(s, w);
  if (
    random(s) <
    rules.traffic *
      [1, 0.91, 0.65, 0.8, 1.12][w] *
      (0.4 + s.rep / 100) *
      (1 + s.day / 50) *
      (late && !built(s, 4) ? 0.42 : 1) *
      (1 + charm(s) * 0.09 + 0.09 * built(s, 1)) *
      (s.ad ? 1 + rules.adBoost * (s.ad.i + 1) : 1) *
      (s.penalty > 0 ? 0.25 : 1)
  )
    arrive(s);
  if (s.block <= 0)
    for (const e of s.team.filter((e) => active(s, e))) {
      if (random(s) > effort(s, e) / 8) continue;
      if (
        [2, 3, 5].includes(e.i) &&
        s.mess.length &&
        s.minute - s.mess[0].minute >= 6 &&
        tidy(s, e.i)
      ) {
        e.tasks++;
        continue;
      }
      if ([0, 6].includes(e.i) && s.queue.length) {
        serve(s, e.i);
        e.tasks++;
        if (built(s, 0) && s.queue.length && random(s) < 0.4) serve(s, e.i);
      }
      if ([1, 2].includes(e.i)) {
        const c = s.queue.find((c) => !c.help);
        if (c) {
          c.help = true;
          c.helper = e.i;
          c.limit += e.i === 2 ? 12 : 4;
          e.tasks++;
        }
      }
      if (e.i === 3) {
        s.d.care = true;
        e.tasks++;
      }
      if (e.i === 4 && s.sites.some((b) => b.left)) e.tasks++;
      if (e.i === 5) {
        s.d.maint = true;
        e.tasks++;
      }
    }
  s.block--;
  s.penalty--;
  s.minute++;
  s.queue = s.queue.filter((c) => {
    if (s.mess.length && s.minute % 5 === 0 && !c.help)
      c.limit = Math.max(1, c.limit - 1);
    if (++c.wait <= c.limit + 10 * built(s, 3)) return true;
    loss(s, c, "Long wait");
    return false;
  });
  if (s.minute >= s.end) {
    s.phase = "closing";
    if (!s.queue.length || !cashiers(s).length) close(s, false);
  }
}
export const cashiers = (s) =>
  s.team.filter((e) => [0, 6].includes(e.i) && active(s, e));
export function close(s, offer) {
  if (s.phase !== "closing") return;
  const d = s.d;
  for (const e of s.team) {
    const [name, , rate, a, b] = staff[e.i],
      minutes = Math.max(
        0,
        Math.min(b * 60, s.end) - Math.max(a * 60, s.start),
      );
    let extra = 0;
    if (offer && s.queue.length && cashiers(s).includes(e)) {
      const yes = random(s) < rules.accept;
      note(s, name + (yes ? " accepted overtime" : " declined overtime"));
      if (yes)
        while (s.queue.length && extra + 8 <= rules.overtime) {
          serve(s);
          extra += 8;
        }
    }
    const v = round((rate * (minutes + extra * 1.5)) / 60);
    d.wages.push({ name, minutes, extra, v, tasks: e.tasks });
    expense(s, "Wages · " + name, v, "wages");
    if (minutes) s.people[e.i].xp++;
    e.bad = minutes > 540 || minutes === 0 ? e.bad + 1 : 0;
    if (e.boost) e.boost--;
  }
  while (s.queue.length) {
    loss(s, s.queue.pop(), "Closed");
  }
  expense(
    s,
    "Utilities",
    round((s.end - s.start) * (0.6 + s.sites.length * 0.25)),
  );
  expense(s, "Maintenance", s.sites.length * (d.maint ? 50 : 100));
  d.tax = pct(d.sales, rules.tax); // collected separately from pretax revenue
  s.rep = Math.min(
    100,
    Math.max(0, s.rep + round(12 * (d.happy / Math.max(1, d.visits) - 0.4))),
  );
  d.rep = s.rep;
  if (d.sales) award(s, "First sale");
  if (d.happy >= 10) award(s, "Ten smiles");
  if (s.challenge.accepted && d.units[s.challenge.i] >= s.challenge.goal)
    award(s, "Challenge " + s.day, rules.challenge);
  if (d.prevention) award(s, d.prevention);
  s.phase = "evening";
}
export function bonus(s, e) {
  if (s.phase !== "evening" || e.paid || s.cash < rules.bonus) return;
  expense(s, "Bonus · " + staff[e.i][0], rules.bonus, "wages");
  e.paid = true;
  e.bad = 0;
  if (random(s) < 0.8) e.boost = 3;
}
function liquidate(s) {
  const v =
    pct(assets(s), rules.buildingSale) +
    sum(
      s.lots.map((l) => {
        const type = goods[l.i][4];
        return type === "durable" || (type === "living" && grade(l) < 2)
          ? pct(l.n * l.cost, rules.salvage)
          : 0;
      }),
    );
  s.d.other += v;
  s.d.cogs += stock(s) + assets(s);
  s.cash += v;
  if (s.sites.length)
    record(s, "construction", "Building resale", pct(assets(s), rules.buildingSale));
  for (const lot of s.lots) {
    const type = goods[lot.i][4];
    const proceeds = type === "durable" || (type === "living" && grade(lot) < 2)
      ? pct(lot.n * lot.cost, rules.salvage)
      : 0;
    record(s, "inventory", "Season or recovery clearance · " + goods[lot.i][0], proceeds, {
      product: lot.i, units: -lot.n, inventory: -lot.n * lot.cost,
    });
  }
  s.lots = [];
  s.sites = [];
}
export function audit(s, { guided = false } = {}) {
  if (s.phase !== "evening") return;
  const d = s.d;
  if (
    s.forecast[0] === 2 &&
    built(s, 2) &&
    s.lots.some((l) => {
      const life = goods[l.i][3],
        care = d.care ? 0.65 : 1;
      return (
        life &&
        l.i !== 4 &&
        grade(l) < 4 &&
        Math.floor(l.wear + (2 * care) / life) >
          Math.floor(l.wear + (0.8 * care) / life)
      );
    })
  )
    award(s, "Wind protection");
  if (s.day === 31) {
    if (s.donated && sum(s.history.map((d) => sum(d.units.slice(0, 3)))) >= 10)
      award(s, "Community donor");
    s.snapshot = {
      sites: structuredClone(s.sites),
      lots: structuredClone(s.lots),
    };
    liquidate(s);
  }
  d.tax = pct(d.sales, rules.tax);
  const commission = pct(d.sales, rules.commission);
  const fixedPay = rules.base + sum(d.rewards.map((r) => r.v));
  d.salary = fixedPay;
  s.pay += fixedPay;
  s.cash -= fixedPay;
  record(s, "manager", "Manager base pay", -rules.base);
  for (const reward of d.rewards)
    record(s, "manager", "Manager reward · " + reward.name, -reward.v);
  if (!guided) {
    // The drawer's tax reserve never becomes spendable farm cash.
    d.settlement = { automatic: true, commission, taxPaid: true, commissionPaid: true };
    if (d.tax) record(s, "tax", "Town tax paid", 0, { tax: -d.tax });
    s.cash -= commission;
    s.pay += commission;
    d.salary += commission;
    if (commission) record(s, "commission", "Manager commission", -commission);
    assignClosing(s);
    s.phase = "audit";
    return;
  }

  // Day 0 practises the two transfers using its isolated scripted drawer.
  s.cash += d.tax;
  record(s, "tax", "Move reserve into training drawer", d.tax);
  d.settlement = { commission, taxPaid: false, commissionPaid: false };
  const afterTax = s.cash - d.tax;
  const finalCash = afterTax - commission;
  const salary = fixedPay + commission;
  problem(
    s,
    "Addition",
    d.amount.filter(Boolean).map(money).join(" + ") || "$0 + $0",
    d.sales,
  );
  problem(s, "Sales tax", rules.tax + "% of " + money(d.sales), d.tax);
  problem(s, "Pay sales tax", money(s.cash) + " − " + money(d.tax), afterTax);
  problem(
    s,
    "Commission",
    rules.commission + "% of " + money(d.sales),
    commission,
  );
  problem(
    s,
    "Pay commission",
    money(afterTax) + " − " + money(commission),
    finalCash,
  );
  problem(
    s,
    "Subtraction",
    money(d.sales + d.other) + " − " + money(d.cogs + d.expenses + salary),
    net(d) - commission,
  );
  problem(
    s,
    "Reconciliation",
    money(d.opening) +
      " + " +
      money(d.sales + d.other) +
      " − " +
      money(d.orders + d.capital + d.expenses + salary),
    finalCash,
  );
  s.phase = "audit";
}
function assignClosing(s) {
  const d = s.d;
  const sales = () => problem(s, "Addition",
    d.amount.filter(Boolean).map(money).join(" + ") || "$0 + $0", d.sales);
  const inventory = () => {
    const ledger = d.ledger;
    const movements = goods.map((_, i) => ledger?.rows.filter((row) => row.product === i) ?? []);
    const i = movements.reduce((best, rows, k) =>
      rows.length > movements[best].length ? k : best, 0);
    const opening = ledger?.stock[i] ?? 0;
    const received = sum(movements[i].map((row) => Math.max(row.units, 0)));
    const removed = sum(movements[i].map((row) => Math.max(-row.units, 0)));
    problem(s, "Inventory reconciliation",
      goods[i][0] + " · " + opening + " counted + " + received + " received − " + removed + " removed",
      (opening + received - removed) * 100);
  };
  const wages = () => {
    const worked = d.wages.find((w) => w.minutes);
    const rate = staff.find(([name]) => name === worked?.name)?.[2] ?? 0;
    const minutes = worked?.minutes ?? 0;
    problem(s, "Employee wages", (worked ? worked.name + " · " : "No employee worked · ") +
      minutes + " minutes × " + money(rate) + " per hour ÷ 60", round((rate * minutes) / 60));
  };
  const tax = () => problem(s, "Sales tax", rules.tax + "% of " + money(d.sales), d.tax);
  const commission = () => problem(s, "Commission",
    rules.commission + "% of " + money(d.sales), d.settlement.commission);
  const profit = () => problem(s, "Subtraction",
    money(d.sales + d.other) + " − " + money(d.cogs + d.expenses + d.salary), net(d));
  const reconcile = () => problem(s, "Reconciliation",
    money(d.opening) + " + " + money(d.sales + d.other) + " − " +
      money(d.orders + d.capital + d.expenses + d.salary), s.cash);
  if (s.day === 31) {
    sales();
    profit();
    reconcile();
  } else {
    [sales, inventory, wages, tax, commission, profit, reconcile][(s.day - 1) % 7]();
  }
}
export function advance(s) {
  if (s.phase !== "audit" || s.math.some((p) => !p.ok)) return;
  const d = s.d;
  const extra =
    sum(d.rewards.map((r) => r.v)) -
    (d.salary -
      rules.base -
      (d.settlement?.commission ?? pct(d.sales, rules.commission)));
  s.cash -= extra;
  s.pay += extra;
  d.salary += extra;
  if (extra) record(s, "manager", "Closing math rewards", -extra);
  d.closing = s.cash;
  s.history.push(d);
  if (s.day < 31 && s.cash < 0) {
    liquidate(s);
    d.closing = s.cash;
    s.team = [];
    for (let i = 0; i < rules.takeover && s.day < 31; i++) {
      s.day++;
      morning(s);
      const grant = i === 0 ? Math.max(0, rules.recovery - s.cash) : 0;
      s.cash += grant - rules.base;
      if (grant) record(s, "recovery", "Recovery funds", grant);
      record(s, "manager", "Manager base pay", -rules.base);
      s.pay += rules.base;
      Object.assign(s.d, {
        takeover: true,
        grant,
        salary: rules.base,
        closing: s.cash,
        rep: s.rep,
      });
      s.history.push(s.d);
    }
  }
  if (s.day === 31) {
    s.share = share(sum(s.history.map(net)));
    s.cash -= s.share;
    s.pay += s.share;
    s.d.salary += s.share;
    if (s.share) record(s, "manager", "Season profit share", -s.share);
    s.d.closing = s.cash;
    s.phase = "done";
    return;
  }
  for (const l of s.lots) {
    const life = goods[l.i][3];
    l.age++;
    if (life) {
      const exposed = l.i !== 4 && !built(s, 2);
      const factor = exposed ? [1, 1, 2, 1.6, 1.4][s.forecast[0]] : 0.8;
      l.wear += (factor * (d.care ? 0.65 : 1)) / life;
      if (grade(l) === 4 && l.i === 8) {
        s.d.spoiled = (s.d.spoiled || 0) + l.n;
      }
    }
  }
  s.lots = s.lots.filter((l) => {
    if (l.i === 8 && grade(l) === 4) {
      s.d.cogs += l.cost * l.n;
      record(s, "inventory", "Spoilage · " + goods[l.i][0], 0, {
        product: l.i, units: -l.n, inventory: -l.cost * l.n,
      });
      return false;
    }
    return true;
  });
  s.sites.forEach(
    (b) =>
      (b.left = Math.max(
        0,
        b.left - 1 - Number(s.team.some((e) => e.i === 4 && e.tasks > 0)),
      )),
  );
  d.quit = s.team.filter((e) => e.bad >= 3).map((e) => staff[e.i][0]);
  s.team = s.team.filter((e) => e.bad < 3);
  s.day++;
  morning(s);
  if (d.quit.length)
    note(s, d.quit.join(", ") + " resigned after three unsuitable shifts.");
}
export class FarmSaveError extends Error {
  name = "FarmSaveError";
}

const isRecord = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

function migrateSave(s) {
  if (s.schema === 0 && s.version === undefined) {
    s.version = 1;
    delete s.schema;
  }
  // These fields describe appearance and the visible scene. Older games had
  // no cleanup work or departure animation to restore.
  if (s.look === undefined || isRecord(s.look))
    s.look = { ...defaultLook, ...s.look };
  if (s.departures === undefined) s.departures = [];
  if (s.mess === undefined) s.mess = [];
  if (s.work === undefined) s.work = null;
}

export function restore(raw) {
  if (typeof raw !== "string")
    throw new FarmSaveError("No farm save data was found.");
  const s = JSON.parse(raw.replace(/^\uFEFF/, ""), (k, v) => {
    if (["__proto__", "constructor", "prototype"].includes(k))
      throw new FarmSaveError("The save contains an invalid field name.");
    return v;
  });
  if (!isRecord(s) || (!Object.hasOwn(s, "version") && s.schema !== 0))
    throw new FarmSaveError("This JSON does not contain a Ferre Christmas Tree Farm save.");
  migrateSave(s);

  const int = (x, a = 0, b = 1e10) =>
    Number.isSafeInteger(x) && x >= a && x <= b;
  const check = (
    v,
    reason = "The save is missing required farm data or contains invalid values.",
  ) => {
    if (!v) throw new FarmSaveError(reason);
  };
  const list = (a, n, f) => Array.isArray(a) && a.length <= n && a.every(f);
  const str = (x) => typeof x === "string" && x.length <= 200;
  check(s.version === 1, "This farm save uses an unsupported version.");
  check(
    int(s.seed, 0, 4294967295) &&
      int(s.day, 1, 31) &&
      int(s.cash, -1e9) &&
      int(s.pay) &&
      int(s.rep, 0, 100),
  );
  check(
    ["plan", "live", "event", "closing", "evening", "audit", "done"].includes(
      s.phase,
    ) &&
      int(s.start, 0, 1439) &&
      int(s.end, s.start + 1, 1440) &&
      int(s.minute, 0, 1440) &&
      [1, 3, 12].includes(s.speed),
  );
  const vector = (a, n, max, min = 0) =>
    list(a, n, (x) => int(x, min, max)) && a.length === n;
  check(
    vector(s.weather, 37, 4) &&
      vector(s.forecast, 7, 4) &&
      vector(s.prices, 9, 99999, 1) &&
      vector(s.market, 9, 99999, 1) &&
      int(s.special.i, 0, 8) &&
      int(s.special.n, 0, 12),
  );
  check(
    list(
      s.team,
      7,
      (e) => int(e.i, 0, 6) && int(e.bad) && int(e.tasks) && int(e.boost),
    ) && new Set(s.team.map((e) => e.i)).size === s.team.length,
  );
  check(
    list(s.people, 7, (e) => int(e.xp) && str(e.trait)) &&
      s.people.length === 7,
  );
  for (const f of [s, ...(s.snapshot ? [s.snapshot] : [])]) {
    check(
      list(f.sites, 8, (b) => int(b.i, 0, 7) && int(b.left, 0, 2)) &&
        new Set(f.sites.map((b) => b.i)).size === f.sites.length,
    );
    check(
      list(
        f.lots,
        200,
        (l) =>
          int(l.i, 0, 8) &&
          int(l.n, 1, 200) &&
          int(l.cost, 1, 99999) &&
          int(l.age) &&
          Number.isFinite(l.wear) &&
          l.wear >= 0,
      ) && volume(f) <= capacity(f),
    );
  }
  const validMess = (m) =>
    m &&
    int(m.minute, 0, 1620) &&
    (m.i === -1
      ? ["snow", "melt"].includes(m.kind)
      : int(m.i, 0, 4) && ["wind", "aisle"].includes(m.kind));
  check(
    list(s.mess, 6, validMess) &&
      (!s.work || (validMess(s.work) && int(s.work.actor, 0, 7))),
  );
  check(
    list(
      s.departures,
      3,
      (c) =>
        str(c.name) &&
        int(c.i, 0, 8) &&
        int(c.group, 0, 2) &&
        int(c.minute, 0, 1620) &&
        int(c.price, 0, 99999) &&
        [
          "Sold",
          "Out of stock",
          "Long wait",
          "Quality for price",
          "Over budget",
          "Closed",
        ].includes(c.reason),
    ),
  );
  check(
    list(
      s.queue,
      1440,
      (c) =>
        str(c.name) &&
        int(c.i, 0, 8) &&
        int(c.budget) &&
        int(c.wait) &&
        int(c.limit) &&
        int(c.group, 0, 2),
    ),
  );
  check(
    int(s.trend, 0, 2) &&
      int(s.donated, 0, 200) &&
      typeof s.quiet === "boolean" &&
      typeof s.still === "boolean",
  );
  check(
    typeof s.event === "boolean" &&
      s.event === (s.phase === "event") &&
      (s.disruption === null || int(s.disruption, 0, 1620)),
  );
  check(["audit", "done"].includes(s.phase) || !s.snapshot);
  check(
    !s.ad || (int(s.ad.i, 0, 3) && int(s.ad.group, 0, 2) && str(s.ad.copy)),
  );
  check(
    s.forecast[0] === s.weather[s.day - 1] && (!s.snapshot || s.day === 31),
  );
  check(!("seen" in s) || list(s.seen, 40, str));
  check(
    list(s.log, 16, str) &&
      list(s.awards, 100, str) &&
      list(s.regulars, 50, str) &&
      int(s.challenge.i, 0, 8) &&
      int(s.challenge.goal, 1, 3),
  );
  check(
    isRecord(s.look) &&
      Object.keys(defaultLook).every((k) => str(s.look[k])) &&
      /^#[\da-f]{6}$/i.test(s.look.paint) &&
      /^#[\da-f]{6}$/i.test(s.look.coat),
    "The save contains invalid farm appearance settings.",
  );
  check(
    list(
      s.math,
      20000,
      (p) =>
        str(p.skill) &&
        str(p.q) &&
        int(p.day, 1, s.day) &&
        int(p.value, -1e10) &&
        // Older order screens accepted any safe integer as an attempt.
        // The correct amount is still validated separately above.
        list(p.answers, 10000, Number.isSafeInteger) &&
        p.ok === (p.answers.at(-1) === p.value),
    ),
  );
  check(
    Array.isArray(s.history) &&
      s.history.length === s.day - 1 + Number(s.phase === "done") &&
      s.history.every(isRecord) && isRecord(s.d),
    "The save is missing part of the season’s records.",
  );
  for (const [i, d] of [...s.history, s.d].entries()) {
    const day = Math.min(i + 1, s.day);
    const finances = "The financial records for day " + day + " do not balance.";
    const ledgerError = "The transaction ledger for day " + day + " is inconsistent.";
    check(
      d.day === Math.min(i + 1, s.day) &&
        vector(d.units, 9, 5000) &&
        vector(d.amount, 9, 1e10) &&
        sum(d.amount) === d.sales,
      finances,
    );
    check(
      [
        "sales",
        "other",
        "cogs",
        "expenses",
        "salary",
        "tax",
        "orders",
        "capital",
        "visits",
        "happy",
        "leads",
        "conversions",
      ].every((k) => int(d[k])) && int(d.opening, -1e10),
      finances,
    );
    check(
      list(d.fees, 100, (x) => isRecord(x) && str(x.label) && int(x.v)) &&
        list(
          d.wages,
          7,
          (x) =>
            isRecord(x) &&
            str(x.name) &&
            int(x.v) &&
            int(x.tasks) &&
            int(x.minutes) &&
            int(x.extra),
        ) &&
        list(d.rewards, 10000, (x) => isRecord(x) && str(x.name) && int(x.v)) &&
        isRecord(d.lost),
      finances,
    );
    check(
      (!d.grant || int(d.grant)) &&
        (!d.ad || str(d.ad)) &&
        Object.values(d.lost).every((x) => int(x)) &&
        sum(d.fees.map((x) => x.v)) === d.expenses,
      finances,
    );
    // Keep the saved transfer sequence for an in-progress older audit.
    const flow = d.settlement;
    if (flow !== undefined) {
      const settlementError = "The tax or commission records for day " + day + " are inconsistent.";
      check(
        flow &&
          int(flow.commission) &&
          flow.commission === pct(d.sales, rules.commission) &&
          d.tax === pct(d.sales, rules.tax) &&
          typeof flow.taxPaid === "boolean" &&
          typeof flow.commissionPaid === "boolean",
        settlementError,
      );
      check(flow.automatic === undefined || flow.automatic === true, settlementError);
      if (flow.automatic || i < s.history.length || s.phase === "done")
        check(flow.taxPaid && flow.commissionPaid, settlementError);
      else {
        check(s.phase === "audit", settlementError);
        const tasks = s.math.filter(
          (p) => p.day === s.day && p.skill !== "Multiplication",
        );
        const expected = [
          "Addition",
          "Sales tax",
          "Pay sales tax",
          "Commission",
          "Pay commission",
          "Subtraction",
          "Reconciliation",
        ];
        check(
          tasks.length === expected.length &&
            tasks.every(
              (p, k) =>
                p.skill === expected[k] && (!p.ok || !k || tasks[k - 1].ok),
            ),
          settlementError,
        );
        check(
          tasks[2].ok === flow.taxPaid && tasks[4].ok === flow.commissionPaid,
          settlementError,
        );
        const afterTax =
          d.opening +
          d.sales +
          d.other -
          d.orders -
          d.capital -
          d.expenses -
          d.salary +
          (flow.commissionPaid ? flow.commission : 0);
        check(
          tasks[1].value === d.tax &&
            tasks[2].value === afterTax &&
            tasks[3].value === flow.commission &&
            tasks[4].value === afterTax - flow.commission,
          settlementError,
        );
      }
    }
    check(
      d.opening +
        (flow && !flow.taxPaid ? d.tax : 0) +
        d.sales +
        d.other +
        (d.grant || 0) -
        d.orders -
        d.capital -
        d.expenses -
        d.salary ===
        (i === s.history.length ? s.cash : d.closing),
      finances,
    );
    check(
      d.opening === (d.day === 1 ? 500000 : s.history[d.day - 2].closing),
      finances,
    );
    const ledger = d.ledger;
    if (ledger !== undefined) {
      check(
        ledger && int(ledger.cash, -1e10) && int(ledger.minute, 0, 1620) &&
        vector(ledger.stock, goods.length, 200) && int(ledger.inventoryValue) &&
        int(ledger.tax) && typeof ledger.resumed === "boolean" &&
        list(ledger.rows, 4000, (r) =>
          r && int(r.minute, 0, 1620) && str(r.kind) && str(r.label) &&
          int(r.cash, -1e10) && (r.tax === undefined || int(r.tax, -1e10)) &&
          (r.product === undefined
            ? r.units === undefined && r.inventory === undefined
            : int(r.product, 0, goods.length - 1) && int(r.units, -200, 200) &&
              int(r.inventory, -1e10))
        ),
        ledgerError,
      );
      const current = i === s.history.length;
      check(
        ledger.cash + sum(ledger.rows.map((r) => r.cash)) ===
          (current ? s.cash : d.closing),
        ledgerError,
      );
      if (current) {
        check(
          ledger.inventoryValue + sum(ledger.rows.map((r) => r.inventory ?? 0)) === stock(s),
          ledgerError,
        );
        for (const [product, opening] of ledger.stock.entries()) {
          const movement = sum(
            ledger.rows.filter((r) => r.product === product).map((r) => r.units),
          );
          const remaining = sum(
            s.lots.filter((lot) => lot.i === product).map((lot) => lot.n),
          );
          check(opening + movement === remaining, ledgerError);
        }
      }
      check(
        ledger.tax + sum(ledger.rows.map((r) => r.tax ?? 0)) ===
          (current && !d.settlement?.taxPaid ? pct(d.sales, rules.tax) : 0),
        ledgerError,
      );
    }
  }
  check(
    s.pay ===
      sum(s.history.map((d) => d.salary)) +
        (s.phase === "done" ? 0 : s.d.salary),
    "The manager’s earnings do not match the season records.",
  );
  if (s.phase === "done")
    check(
      s.day === 31 && int(s.share) && s.history.at(-1).closing === s.cash,
      "The final season totals are inconsistent.",
    );
  if (s.phase === "audit") {
    const tasks = s.math.filter((p) => p.day === s.day && p.skill !== "Multiplication");
    check(s.d.settlement?.automatic
      ? tasks.length === (s.day === 31 ? 3 : 1)
      : tasks.some((p) => p.skill === "Reconciliation"));
  }
  if (s.phase === "closing")
    check(s.minute === s.end && s.queue.length && cashiers(s).length);
  if (["live", "event"].includes(s.phase))
    check(
      int(s.minute, s.start, s.end - 1) &&
        int(s.block, -1440) &&
        int(s.penalty, -1440) &&
        int(s.next, 0, 1445),
    );
  if (!s.d.ledger && !["audit", "done"].includes(s.phase))
    s.d.ledger = newLedger(s, true);
  return s;
}
