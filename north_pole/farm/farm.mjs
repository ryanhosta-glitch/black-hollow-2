import { showTraining, rememberedLesson } from "./training.mjs";
import { customerPortrait } from "./people.mjs";
import { icon, weather, portrait, product } from "./art.mjs";
import * as E from "./engine.mjs";
import { scene, esc, time, managerAvatars, managerPreview } from "./scene.mjs";
import { tips, report, csv } from "./assessment.mjs";
import { deskLayout, deskPager } from "./desk.mjs";
const M = (cents) => E.money(cents).replace(/\B(?=(\d{3})+\.)/g, ",");
const { date, goods, staff, rules: R, buildings, qty, net } = E;
const $ = (id) => document.getElementById(id),
  dialog = document.querySelector("dialog"),
  nav = document.querySelector("nav");
const desk = deskPager($("panel"), $("desk-pages"));
const reportDesk = deskPager($("modal"), $("modal-pages"));
const workspace = document.querySelector("main");
const key = "blackHollow.ferre.1",
  archive = key + ".archive.";
let firstVisit = false,
  inTraining = false,
  coach,
  s,
  practice = false,
  real,
  tab = "",
  notice = "",
  guide = false,
  archiveKeys = [],
  pendingImport = null,
  timer,
  audio,
  locked = false,
  unreadSave,
  recoveryError = "",
  shopperIndex = 0,
  commentIndex = 0;
try {
  const saved = localStorage.getItem(key);
  firstVisit = saved === null;
  unreadSave = saved;
  s = saved === null ? E.fresh() : E.restore(saved);
  unreadSave = null;
} catch (error) {
  locked = true;
  s = E.fresh();
  recoveryError = unreadSave == null
    ? "The browser could not access the saved game."
    : saveErrorMessage(error);
}
function saveErrorMessage(error) {
  if (error instanceof SyntaxError) return "The save could not be read as JSON. It may be incomplete.";
  if (error instanceof E.FarmSaveError) return error.message;
  return "The save is missing required farm data or contains invalid values.";
}
const btn = (label, id, cls = "", disabled = false) =>
  `<button data-act="${id}" class="${cls}" ${disabled ? "disabled" : ""}>${icon(id.startsWith("tab:") && label === id.slice(4) ? label : id === "sound" && s.quiet ? "mute" : id)}${label}</button>`;
const card = (title, body, cls = "") =>
  `<div class="card ${cls}"><h3>${title}</h3>${body}</div>`;
const grid = (a) => '<div class="grid">' + a.join("") + "</div>";
const input = (id, label, value = "", type = "number", more = 'step="0.01"') =>
  `<label>${label}<input type="${type}" id="${id}" value="${esc(value)}" ${more}></label>`;
const select = (id, label, items, v) =>
  `<label>${label}<select id="${id}">${items.map((x) => `<option ${v === x ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></label>`;
const detail = (label, x) =>
  "<details><summary>" + label + "</summary>" + x + "</details>";
const sum = (a) => a.reduce((v, n) => v + n, 0);
const cents = (id) =>
  /^-?\d+(\.\d{1,2})?$/.test($(id).value)
    ? Math.round(Number($(id).value) * 100)
    : NaN;
const val = (id) => $(id).value;
const phases = {
  plan: "Morning",
  live: "Customers",
  closing: "Overtime",
  event: "Emergency",
  evening: "Closing books",
  audit: "Math check",
  done: "Season review",
};
const steps = ["Morning", "Market", "Team", "Build", "Advertise", "Open farm"];

function save() {
  if (practice || locked || inTraining) return;
  try {
    localStorage.setItem(key, JSON.stringify(s));
    if (s.phase === "done")
      localStorage.setItem(archive + s.seed, JSON.stringify(s));
  } catch {
    $("status").textContent =
      "Storage full or unavailable. Download your JSON save now.";
  }
}
function sound() {
  if (s.quiet || !audio) return;
  const o = audio.createOscillator(),
    g = audio.createGain();
  g.gain.value = 0.04;
  o.frequency.value = 690;
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(audio.currentTime + 0.24);
}
const compactLot = matchMedia("(max-width: 800px)");
compactLot.addEventListener("change", top);
deskLayout.addEventListener("change", top);
function updateFarmScene(lens) {
  const next = document.createElement("template");
  next.innerHTML = scene(s, false, compactLot.matches);
  const incoming = next.content.querySelector(".panorama");
  const current = lens.querySelector(".panorama");
  const sale = current?.querySelector("[data-sale-key]");
  const incomingSale = incoming.querySelector("[data-sale-key]");
  if (
    sale && incomingSale && sale.dataset.saleKey === incomingSale.dataset.saleKey &&
    current.viewBox.baseVal.width === incoming.viewBox.baseVal.width
  ) {
    // Keep the handoff attached while the game clock, stock and yard update.
    for (const attr of ["aria-label", "viewBox", "data-zoom"])
      current.setAttribute(attr, incoming.getAttribute(attr));
    for (const layer of ["[data-yard]", "[data-crew]"])
      current.querySelector(layer).replaceWith(incoming.querySelector(layer));
    const atmosphere = current.querySelector("[data-atmosphere]");
    const nextAtmosphere = incoming.querySelector("[data-atmosphere]");
    if (atmosphere.innerHTML !== nextAtmosphere.innerHTML)
      atmosphere.replaceWith(nextAtmosphere);
    sale.setAttribute("transform", incomingSale.getAttribute("transform"));
    lens.append(next.content.querySelector(".clock"));
  } else {
    lens.replaceChildren(next.content);
  }
}
function top() {
  if (locked) return;
  document.body.classList.toggle("still", s.still);
  $("top").innerHTML =
    `<div class="split"><div><div class="label">${icon("calendar")}${inTraining ? "Day 0 · Training" : (practice ? "Practice · " : "") + date(s.day) + " · Day " + s.day + " of 31"}</div><h1>Ferre Christmas Tree Farm</h1></div><div class="stats">${[
      [
        s.d.settlement && !s.d.settlement.taxPaid
          ? "Cash incl. tax"
          : "Farm cash",
        M(s.cash),
        "wallet",
      ],
      ["Your earnings", M(s.pay), "coins"],
      ["Reputation", s.rep + "/100", "star"],
    ]
      .map(
        ([k, v, symbol]) =>
          "<div><i>" +
          icon(symbol) +
          "</i><small>" +
          k +
          "</small><b>" +
          v +
          "</b></div>",
      )
      .join("")}</div></div>`;
  const viewport = $("scene");
  const offset = viewport.scrollLeft;
  const lens =
    viewport.querySelector(".camera") || document.createElement("div");
  lens.className = "camera";
  updateFarmScene(lens);
  if (!lens.parentNode) {
    const mask = document.createElement("div");
    mask.className = "camera-frame";
    mask.append(lens);
    viewport.replaceChildren(mask);
  }
  const clock = lens.querySelector(".clock");
  viewport.querySelector(":scope > .clock")?.remove();
  viewport.append(clock);
  const zoom = Number(lens.firstElementChild.dataset.zoom);
  lens.style.transform = "scale(" + (deskLayout.matches ? Math.min(1.24, zoom) : zoom) + ")";
  viewport.scrollLeft = offset;
  viewport.style.setProperty("--elapsed", -(performance.now() / 1000) + "s");
}
function advice(d) {
  if (!d)
    return "Pick up a few balsam firs at the market. June can run the register, or you can handle checkout yourself.";
  if (d.takeover)
    return "I raised funds and paid your base salary. Restock before you open again.";
  const why = Object.entries(d.lost).sort((a, b) => b[1] - a[1])[0];
  return (
    date(d.day) +
    " brought " +
    M(d.sales) +
    " in sales and " +
    d.happy +
    " happy shoppers. " +
    (why
      ? why[1] +
        " left because of " +
        esc(why[0]).toLowerCase() +
        ". " +
        ({
          "Out of stock": "Try a wider mix.",
          "Long wait": "Try another cashier.",
          Closed: "Allow more checkout time.",
        }[why[0]] || "Try a lower price.")
      : "Check tomorrow’s forecast before ordering.")
  );
}
function morning() {
  const c = s.challenge;
  return `<div class="split brief"><h2>Morning briefing</h2>${btn("Guide me through today →", "guide", "primary")}</div>
 <div class="briefing">
 <section class="card forecast"><h3>Seven-day forecast</h3><div>${s.forecast.map((w, i) => `<div class="day"><b>${i ? date(s.day + i) : "Today"}</b>${weather(w)}<strong>${E.skies[w]}</strong><small>${i ? 100 - i * 11 + "%" : "Certain"}</small></div>`).join("")}</div></section>
 ${s.hideAdvice === s.day ? "" : `<aside class="card letter"><div>${portrait(7)}<h3>From Mr. Ferre</h3>${btn("Dismiss", "hide")}</div><p>${advice(s.history.at(-1))}</p></aside>`}
 </div>
 ${grid([
   card(
     icon("news") + "Black Hollow Gazette",
     [
       "A bumper harvest brings lower supplier prices.",
       "Clear roads keep deliveries near normal prices.",
       "Truck shortages push wholesale costs up.",
     ][s.trend] +
       (s.day >= 30 ? " Clearance shoppers want deep discounts!" : "") +
       "<p><b>25% off</b> · " +
       goods[s.special.i][0] +
       " · " +
       s.special.n +
       " left.</p>" +
       btn("Buy supplies", "tab:Market", "primary"),
   ),
   card(
     icon("trophy") + "Daily challenge",
     "<p>Optional · Sell " +
       c.goal +
       " × " +
       goods[c.i][0] +
       " for a " +
       M(R.challenge) +
       " reward.</p>" +
       btn(
         c.accepted ? "Accepted ✓" : "Accept challenge",
         "accept",
         "",
         c.accepted,
       ),
   ),
   card(
     icon("calendar") + "Today’s plan",
     E.volume(s) +
       " items · " +
       s.team.length +
       " workers · " +
       s.sites.length +
       " upgrades<p>" +
       time(s.start) +
       " to " +
       time(s.end) +
       "</p>" +
       btn("Choose hours →", "tab:Open farm"),
   ),
 ])}
 ${s.log.map((line) => "<div class=entry>" + esc(line) + "</div>").join("")}`;
}
function prices() {
  return grid(
    goods.map(([name], i) =>
      card(
        product(i) + name,
        qty(s, i) +
          " for sale<br>" +
          input("p" + i, "Retail $", (s.prices[i] / 100).toFixed(2)) +
          " " +
          btn("Set", "price:" + i),
      ),
    ),
  );
}
function lots() {
  return s.lots
    .map((l, k) =>
      card(
        goods[l.i][0] + " × " + l.n,
        M(l.cost) +
          " each · " +
          l.age +
          " days · " +
          E.grades[E.grade(l)] +
          " " +
          (![3, 5, 8].includes(l.i) ? btn("Compost", "compost:" + k) : "") +
          (s.day === 31 && l.i <= 4 && l.i !== 3 && l.age && E.grade(l) < 2
            ? btn("Donate", "donate:" + k)
            : ""),
      ),
    )
    .join("");
}
function market() {
  return (
    "<h2>Wholesale market <small>Storage · " +
    E.volume(s) +
    " / " +
    E.capacity(s) +
    "</small></h2><p>Multiply the price by the quantity. Earn $1 for each of your first nine correct orders today. Orders go through at the true price, even if you need to fix your math tonight.</p>" +
    grid(
      goods.map(([name], i) => {
        const special = s.special.i === i && s.special.n;
        return card(
          product(i) + name,
          "<p>" +
            M(E.unit(s, i)) +
            " each · " +
            qty(s, i) +
            " in stock " +
            (special ? " · Special, " + special + " left" : "") +
            "</p>" +
            ((i === 4 && !E.built(s, 6)) || (i === 8 && !E.built(s, 5))
              ? btn("Build " + buildings[i === 4 ? 6 : 5][0], "tab:Build")
              : input("n" + i, "Quantity", 1, "number", 'min="1"') +
                input("a" + i, "Total $") +
                btn("Order", "buy:" + i, "primary")),
          special ? "gold" : "",
        );
      }),
    ) +
    "<h2>Stock by delivery</h2>" +
    (s.lots.length
      ? "<div class=stock>" + lots() + "</div>"
      : "<p>Your storage is empty. Order supplies above to fill it.</p>")
  );
}
function team() {
  return (
    "<h2>Hire your team</h2><p>Workers help automatically during their available hours. Three shifts over nine hours or with no work time can cause resignations.</p>" +
    grid(
      staff.map(([name, role, w, a, b, skill], i) => {
        const e = s.team.find((x) => x.i === i);
        return card(
          portrait(i) + name + " · " + role,
          "<p>" +
            M(w) +
            "/hr · " +
            a +
            ":00–" +
            b +
            ":00<br>" +
            esc(s.people[i].trait) +
            " · Skill " +
            skill +
            "<br>" +
            s.people[i].xp +
            " shifts · " +
            (e?.boost || 0) +
            " bonus days</p>" +
            btn(e ? "Fire" : "Hire", "hire:" + i),
          e ? "good" : "",
        );
      }),
    )
  );
}
function build() {
  return (
    "<h2>Improve the lot</h2>" +
    grid(
      buildings.map(([name, v, t], i) => {
        const b = s.sites.find((b) => b.i === i);
        return card(
          icon(
            [
              "Market",
              "pine",
              "Open farm",
              "Build",
              "star",
              "Market",
              "pine",
              "Design",
            ][i],
          ) + name,
          "<p>" +
            [
              "Serve more at checkout",
              "40 extra spaces and more visitors",
              "Protect stock from weather",
              "Shoppers wait longer",
              "Attract evening visits",
              "Unlock hot chocolate",
              "Protect and unlock Norfolk pines",
              "100 extra spaces",
            ][i] +
            "</p>" +
            (b
              ? (b.left
                  ? '<progress value="' +
                    (t - b.left) +
                    '" max="' +
                    t +
                    '"></progress> ' +
                    b.left +
                    " days"
                  : "Ready ✓") +
                " " +
                btn("Move left", "move:" + i, "", s.sites.indexOf(b) === 0)
              : btn("Buy · " + M(v), "build:" + i, "", s.cash < v) +
                " " +
                (t ? t + " days" : "Instant")),
          b ? "good" : "",
        );
      }),
    )
  );
}
const designFields = {
  name: "Manager name",
  skin: "Manager avatar",
  coat: "Coat color",
  paint: "Building paint",
  style: "Building style",
  sign: "Farm sign",
  decor: "Lights",
  path: "Path",
  fence: "Fence",
  garden: "Garden",
  display: "Tree display",
};
const colorOptions = [
  ["Holly red", "#bc4836"],
  ["Cedar", "#994331"],
  ["Evergreen", "#256451"],
  ["Snow blue", "#306591"],
  ["Plum", "#754b83"],
  ["Gold", "#b77b2e"],
  ["Charcoal", "#394652"],
];
function designColor(key, label, value) {
  const color = value.toLowerCase();
  const custom = !colorOptions.some(([, hex]) => hex === color);
  const presets = colorOptions.map(([name, hex]) =>
    `<option value="${hex}"${hex === color ? " selected" : ""}>${name}</option>`
  ).join("");
  return `<div class="design-color">
    <label for="${key}-preset">${label}</label>
    <div>
      <select id="${key}-preset" data-color-preset="${key}">
        ${presets}<option value="" disabled${custom ? " selected" : ""}>Custom</option>
      </select>
      <input type="color" id="design-${key}" data-design-color value="${esc(color)}"
        aria-label="Custom ${label.toLowerCase()}">
    </div>
  </div>`;
}
function customize() {
  const options = {
    skin: managerAvatars,
    style: ["Lodge", "Cabin"],
    decor: ["None", "Gold lights", "Berry lights"],
    path: ["Snow", "Brick", "Gravel"],
    fence: ["None", "Pine", "Iron"],
    garden: ["None", "Holly", "Flowers"],
    display: ["Rows", "Tall"],
  };
  return card(
    'Design your farm <span id="manager-preview">' + managerPreview(s.look.skin, s.look.coat) + "</span>",
    Object.entries(designFields)
      .map(([key, label]) => {
        const value = s.look[key];
        if (key === "coat" || key === "paint") return designColor(key, label, value);
        if (Object.hasOwn(options, key)) return select(key, label, options[key], value);
        return input(key, label, value, "text", 'maxlength="26"');
      })
      .join("") +
      "<p>Lights, paths, fences, landscaping and displays attract visitors. Each extra change helps a little less.</p>" +
      btn("Apply design", "design", "primary"),
  );
}
function refreshDesignPreview() {
  for (const key of ["coat", "paint"]) {
    const color = $("design-" + key).value;
    $(key + "-preset").value = colorOptions.some(([, hex]) => hex === color) ? color : "";
  }
  $("manager-preview").innerHTML = managerPreview(val("skin"), val("design-coat"));
}
$("panel").addEventListener("input", ({ target }) => {
  const key = target.dataset.colorPreset;
  if (key && target.value) $("design-" + key).value = target.value;
  if (key || target.hasAttribute("data-design-color") || target.id === "skin")
    refreshDesignPreview();
});
function ads() {
  return card(
    "Reach local shoppers",
    s.ad
      ? esc(s.d.ad) + " · " + esc(s.ad.copy)
      : "<p>Choose one campaign today. More expensive channels reach more people. Your words are for fun.</p>" +
          select(
            "channel",
            "Channel",
            E.channels.map((x, i) => x + " · " + M(R.ad[i])),
          ) +
          select("group", "Audience", E.groups) +
          input("copy", "Your message", "", "text", 'maxlength="70"') +
          btn("Run ad", "ad", "primary"),
  );
}
function hours() {
  return (
    card(
      "Opening hours",
      "<p>Choose a fixed speed. The clock only pauses for emergencies. Use Customers to help and Prices to change prices while open.</p>" +
        input("start", "Open", time(s.start), "time", "") +
        input("end", "Close", time(s.end), "time", "") +
        select("speed", "Speed", ["1×", "3×", "12×"], s.speed + "×") +
        "<p>" +
        (!E.volume(s) ? "⚠ You have no stock. " : "") +
        (!s.team.some((e) => [0, 6].includes(e.i))
          ? "Use Checkout yourself. Only staff can work overtime."
          : "") +
        "</p>" +
        btn("Open for business", "open", "hot"),
    ) + prices()
  );
}
function customers() {
  return (
    '<div class="row">' +
    btn("Checkout", "ring", "primary") +
    btn("Recommend", "help") +
    btn("Tend stock", "care") +
    '</div><div id="live"><div class="customer-head"><b>Customer comments</b>' +
    '<span id="queue-status"></span></div><div id="queue-card"></div>' +
    '<div class="feed-controls" aria-label="Customers in line">' +
    '<button type="button" data-feed="shopper:-1">‹ Previous shopper</button>' +
    '<span id="shopper-position"></span>' +
    '<button type="button" data-feed="shopper:1">Next shopper ›</button></div>' +
    '<div class="customer-head"><b>Recent activity</b></div><div id="comments"></div>' +
    '<div class="feed-controls" aria-label="Farm activity pages">' +
    '<button type="button" data-feed="comment:-1">‹ Newer</button>' +
    '<span id="comment-position"></span>' +
    '<button type="button" data-feed="comment:1">Older ›</button></div></div>'
  );
}
const commentsPerPage = 3;
function refreshCustomers() {
  if (!$("live")) return;
  $("queue-status").textContent = s.queue.length + " waiting · " + M(s.d.sales) + " sales · " +
    (s.minute < s.next ? "Ready in " + (s.next - s.minute) + " min" : "Ready to help");
  shopperIndex = Math.min(shopperIndex, Math.max(0, s.queue.length - 1));
  const c = s.queue[shopperIndex];
  const patience = c ? c.limit + 10 * E.built(s, 3) : 0;
  $("queue-card").innerHTML = c
    ? card(customerPortrait(c.name) + esc(c.name) + " · " + E.groups[c.group] +
        (c.family ? " × " + c.family : ""),
      '<blockquote>' + product(c.i) + 'I’m looking for ' + esc(goods[c.i][0]) + '.</blockquote>' +
      '<small>Budget ' + M(c.budget) + ' · Waiting ' + c.wait + ' / ' + patience +
      ' min' + (c.help ? ' · Helped' : '') + (shopperIndex ? '' : ' · First in line') + '</small>' +
      '<progress aria-label="Time spent waiting" value="' + c.wait + '" max="' + patience + '"></progress>')
    : '<p class="empty-feed">No shoppers are waiting right now.</p>';
  const commentPages = Math.max(1, Math.ceil(s.log.length / commentsPerPage));
  commentIndex = Math.min(commentIndex, commentPages - 1);
  const start = commentIndex * commentsPerPage;
  $("comments").innerHTML = s.log.slice(start, start + commentsPerPage)
    .map((line) => '<div class="entry">' + esc(line) + '</div>').join("") ||
    '<p class="empty-feed">Shopper requests and sale updates will appear here.</p>';
  for (const [name, index, count] of [
    ["shopper", shopperIndex, s.queue.length], ["comment", commentIndex, commentPages],
  ]) {
    const back = document.querySelector('[data-feed="' + name + ':-1"]');
    const forward = document.querySelector('[data-feed="' + name + ':1"]');
    back.parentElement.hidden = count <= 1;
    back.disabled = index === 0;
    forward.disabled = index + 1 >= count;
    $(name + "-position").textContent = (index + 1) + " / " + count;
  }
  desk.refresh();
}
$("panel").addEventListener("click", (event) => {
  const button = event.target.closest("[data-feed]");
  if (!button || inTraining) return;
  const [type, direction] = button.dataset.feed.split(":");
  if (type === "shopper") shopperIndex += Number(direction);
  else commentIndex += Number(direction);
  refreshCustomers();
  if (button.disabled)
    button.parentElement.querySelector("button:enabled")?.focus({ preventScroll: true });
});
function figures(entries) {
  return (
    '<dl class="figures">' +
    entries
      .map(([name, v]) => `<div><dt>${name}</dt><dd>${M(v)}</dd></div>`)
      .join("") +
    "</dl>"
  );
}
function transactionLedger(d) {
  const ledger = d.ledger;
  if (!ledger) return "<p>This day has a summary from an older save.</p>";
  let cash = ledger.cash, tax = ledger.tax, inventory = ledger.inventoryValue;
  const clock = (minute) =>
    String(Math.floor(minute / 60)).padStart(2, "0") + ":" + String(minute % 60).padStart(2, "0");
  const line = (minute, label, change) =>
    '<tr><td>' + clock(minute) + '</td><th scope="row">' + esc(label) +
    '</th><td>' + change + '</td><td>' + M(cash) + '</td><td>' + M(tax) +
    '</td><td>' + M(inventory) + '</td></tr>';
  const opening = line(ledger.minute, ledger.resumed ? "Balance when older save resumed" : "Opening balance", "—");
  const rows = ledger.rows.map((r) => {
    cash += r.cash;
    tax += r.tax ?? 0;
    inventory += r.inventory ?? 0;
    const label = r.units === undefined ? r.label : r.label + " (" + (r.units > 0 ? "+" : "") + r.units + ")";
    return line(r.minute, label, r.cash ? M(r.cash) : "—");
  });
  return '<div class="transaction-ledger" tabindex="0" role="region" aria-label="Transaction ledger">' +
    '<table><thead><tr><th scope="col">Time</th><th scope="col">Transaction</th><th scope="col">Cash change</th>' +
    '<th scope="col">Farm cash</th><th scope="col">Tax held</th><th scope="col">Stock value</th>' +
    '</tr></thead><tbody>' + opening + rows.join("") + '</tbody></table></div>';
}
function breakdown(d) {
  return (
    figures([
      ["Sales", d.sales],
      ...(d === s.d &&
      (s.phase === "evening" || (d.settlement && !d.settlement.taxPaid))
        ? []
        : [["Town tax paid", d.tax]]),
      ...(d.settlement?.commissionPaid
        ? [["Commission in manager pay", d.settlement.commission]]
        : []),
      ["Asset sales", d.other],
      ["Stock and assets used", d.cogs],
      ["Gross profit", d.sales + d.other - d.cogs],
      ["Expenses (including staff pay)", d.expenses],
      ["Manager pay", d.salary],
      ["Profit", net(d)],
      ["Opening cash", d.opening],
      ["Orders", d.orders],
      ["Construction", d.capital],
      ["Rescue funds", d.grant || 0],
      [
        d.closing === undefined ? "Current cash" : "Closing cash",
        d.closing ?? s.cash,
      ],
    ]) +
    "<p>" +
    d.amount
      .map((v, i) => (v ? goods[i][0] + " × " + d.units[i] + " " + M(v) : ""))
      .filter(Boolean)
      .join(" · ") +
    "</p>" +
    d.wages
      .map(
        (w) =>
          esc(w.name) +
          " · " +
          w.minutes +
          " min + " +
          w.extra +
          " overtime · " +
          w.tasks +
          " tasks · " +
          M(w.v),
      )
      .join("<br>") +
    "<p>" +
    d.fees.map((x) => esc(x.label) + " " + M(x.v)).join(" · ") +
    "</p><p>" +
    d.happy +
    " happy / " +
    d.visits +
    " visits · " +
    Object.entries(d.lost)
      .map(([k, v]) => esc(k) + " " + v)
      .join(" · ") +
    "</p>" +
    (d.ad
      ? esc(d.ad) +
        " · " +
        d.conversions +
        " buyers from " +
        d.leads +
        " ad visits"
      : "") +
    '<p class="rewards">' +
    d.rewards.map((r) => esc(r.name) + " " + M(r.v)).join(" · ") +
    "</p>" + detail("Transactions", transactionLedger(d))
  );
}
function evening() {
  return (
    card("Mr. Ferre’s note", advice(s.d), "gold") +
    (inTraining
      ? "<p>Use pretax sales to practise paying the 6.25% town tax and your 5% commission.</p>"
      : "<p>Closing sends the 6.25% town tax to the town and credits your 5% commission. Today’s assignment uses the farm’s records.</p>") +
    card(
      "Before manager pay",
      breakdown(s.d) +
        s.team
          .map((e) =>
            btn(
              (e.paid ? "Paid " : "Bonus ") + staff[e.i][0] + " " + M(R.bonus),
              "bonus:" + e.i,
              "",
              e.paid || s.cash < R.bonus,
            ),
          )
          .join(" "),
    ) +
    (s.day === 31
      ? "<h2>Last chance to donate</h2><p>Give healthy trees kept overnight. Sell ten cut trees before today to qualify for the one-time charity award. Remaining assets will be liquidated.</p>" +
        lots()
      : "") +
    btn("Start math check", "audit", "primary") +
    "<p>" +
    s.log.map((line) => "<div class=entry>" + esc(line) + "</div>").join("") +
    "</p>"
  );
}
const closingTasks = {
  Addition: "Add up today’s sales before tax.",
  "Inventory reconciliation": "How many items should the farm have? Count every item still on the lot, including stock that cannot be sold.",
  "Employee wages": "Calculate the regular wages on this timecard before any overtime.",
  "Sales tax": "How much town tax did shoppers pay? Use sales before tax.",
  "Pay sales tax":
    "The drawer includes the tax. How much farm cash will be left after you pay the town?",
  Commission: "How much commission did you earn? Use sales before tax.",
  "Pay commission":
    "Pay yourself from farm cash. How much will the farm have left?",
  Subtraction: "What is today’s profit? Use a minus sign for a loss.",
  Reconciliation: "Check the closing cash before tonight’s math rewards.",
};
function transferProgress(d) {
  const flow = d.settlement;
  if (!flow) return "";
  const town = flow.taxPaid ? "Paid " + M(d.tax) : "Waiting";
  const manager = flow.commissionPaid
    ? "Paid " + M(flow.commission)
    : "Waiting";
  return (
    '<div class="payments" aria-label="Payments"><div>Town tax · 6.25%<b>' +
    town +
    "</b></div><div>Your commission · 5%<b>" +
    manager +
    "</b></div></div>"
  );
}
function math() {
  const i = s.math.findIndex((p) => !p.ok),
    p = s.math[i],
    whole = p?.skill === "Inventory reconciliation",
    format = (v) => whole ? String(v / 100) : M(v);
  return (
    (p
      ? card(
          "Math check · " + esc(p.skill),
          (closingTasks[p.skill]
            ? "<p class=task-question>" + closingTasks[p.skill] + "</p>"
            : "") +
            (["Sales tax", "Commission", "Employee wages"].includes(p.skill)
              ? '<p class="rounding">Round to the nearest cent. Half a cent rounds up.</p>'
              : "") +
            "<h2>" +
            esc(p.q) +
            "</h2>" +
            input(
              "answer",
              whole ? "Items remaining" : p.skill.startsWith("Pay ") ? "Cash left $" : "Your answer $",
              "", "number", whole ? 'step="1" min="0"' : 'step="0.01"',
            ) +
            btn("Check answer", "check:" + i, "primary") +
            (p.answers.length
              ? "<p>Try again. Your last answer was " +
                format(p.answers.at(-1)) +
                ". " +
                (tips[p.skill] || "") +
                "</p>" +
                detail("Show a worked hint", esc(p.q) + " = " + format(p.value))
              : "") +
            transferProgress(s.d) +
            "<p>The first nine correct orders per day and each correct first audit answer earn " +
            M(R.accuracy) +
            ". Tonight’s math rewards are paid after you finish.</p>",
        )
      : card(
          "Books balanced ✓",
          transferProgress(s.d) +
            btn(
              practice
                ? "Return from practice"
                : s.day === 31
                  ? "Finish season"
                  : "Next morning",
              "advance",
              "primary",
            ),
        )) + detail("Ledger for checking", breakdown(s.d))
  );
}
function history(h = s) {
  const a = h.history,
    total = (k) => sum(a.map((d) => d[k])),
    max = Math.max(1, ...a.map((d) => d.sales));
  return (
    card(
      "Achievements",
      h.awards.map(esc).join(" · ") || "Make your first sale to earn an award.",
    ) +
    card(
      "Season ledger",
      figures([
        ["Sales", total("sales")],
        ["Net profit", sum(a.map(net))],
        ["Your pay", h.pay],
        ["Tax sent to town", total("tax")],
      ]) +
        "<p>" +
        total("happy") +
        " happy out of " +
        total("visits") +
        " visitors</p><h3>Sales by day</h3>" +
        (a.length
          ? '<div class="bars">' +
            a
              .map(
                (d) =>
                  '<div title="' +
                  date(d.day) +
                  " " +
                  M(d.sales) +
                  '" style="height:' +
                  (100 * d.sales) / max +
                  '%"></div>',
              )
              .join("") +
            '</div><div class="split"><small>Nov 25</small><small>Highest sales · ' +
            M(Math.max(...a.map((d) => d.sales))) +
            "</small><small>" +
            date(a.length) +
            "</small></div>"
          : "<p>Your sales chart will appear after the first math check.</p>") +
        "<p>" +
        goods
          .map(([n], i) => n + " × " + sum(a.map((d) => d.units[i])))
          .join(" · ") +
        "</p>",
    ) +
    a
      .map((d) =>
        detail(
          date(d.day) +
            " · " +
            (d.takeover ? "Owner takeover" : M(d.sales) + " sales") +
            " · " +
            M(net(d)) +
            " profit",
          breakdown(d),
        ),
      )
      .join("")
  );
}
function finale(h = s) {
  const best = h.history.reduce((a, b) => (a.sales >= b.sales ? a : b));
  return (
    card(
      icon("trophy") + "Certificate of farm management",
      "<h2>" +
        esc(h.look.name) +
        "</h2>Completed the 31-day Black Hollow season · " +
        M(h.pay) +
        " earned, including " +
        M(h.share) +
        " profit share.",
      "gold certificate",
    ) +
    card(
      "A letter from Mr. Ferre",
      "Dear " +
        esc(h.look.name) +
        ", your busiest sales total was " +
        M(best.sales) +
        " on " +
        date(best.day) +
        ". You invested " +
        M(sum(h.history.map((d) => d.capital))) +
        " in construction and finished with " +
        h.rep +
        "/100 reputation. " +
        advice(best) +
        " Thank you for looking after the farm!",
    ) +
    card(
      "Look back",
      "What helped on " +
        date(best.day) +
        "? Which lost sale would you try to prevent? How did buying supplies change your cash and profit?",
    ) +
    btn("Print season & certificate", "print") +
    (h === s ? " " + btn("Fresh season", "new") : "") +
    history(h)
  );
}
const pages = {
  Morning: morning,
  Market: market,
  Build: build,
  Team: team,
  Design: customize,
  Advertise: ads,
  "Open farm": hours,
  Customers: customers,
  Prices: prices,
  Reports: () => detail("Today’s transactions", transactionLedger(s.d)) + history(),
  Emergency: () =>
    card(
      "⚠ Wind knocked down your sign. Clock stopped.",
      btn("Repair · $45", "resolve:0", "", s.cash < 4500) +
        btn("Do nothing · fewer visits for 90 min", "resolve:1") +
        btn(
          "Use staff for 45 min",
          "resolve:2",
          "",
          !s.team.some(
            (e) =>
              s.minute >= staff[e.i][3] * 60 && s.minute < staff[e.i][4] * 60,
          ),
        ),
    ),
  Overtime: () =>
    card(
      "Closing · " + s.queue.length + " still waiting",
      "<p>Cashiers may decline. Pay time and a half for up to one hour.</p>" +
        btn("Offer overtime", "close:1", "primary") +
        btn("Send shoppers home", "close:0"),
    ),
  "Closing books": evening,
  "Math check": math,
  "Season review": () => finale(),
};
const hints = {
  Build:
    "Buy each upgrade once. Projects gain a day of progress each night. Move buildings left to change their order.",
  Design:
    "Choose a coat, a sign and a look for your farm. Apply the design to see it above.",
  Customers:
    "Tend stock clears a blocked path or puts one tree back. Mess makes shoppers impatient. Checkout serves the first shopper. Recommend can help them afford a tree. Your staff work automatically.",
  Prices:
    "Changing the retail price affects shoppers already in line. The clock keeps running.",
};
function train(resume = null) {
  if (s.phase === "live" || inTraining) return;
  dialog.close();
  const previous = { s, tab, guide, practice, notice, archiveKeys };
  const drafts = [...$("panel").querySelectorAll("input,select")].map((el) => [
    el.id,
    el.value,
  ]);
  const opened = [...$("panel").querySelectorAll("details")].map(
    (el) => el.open,
  );
  const view = $("scene").scrollLeft;
  const deskPage = $("panel").scrollTop;
  inTraining = true;
  guide = practice = false;
  coach = showTraining({
    resume,
    first: firstVisit,
    cents,
    revealDesk: (element, control) => desk.reveal(element, control) || reportDesk.reveal(element, control),
    show(farm, page, modalName) {
      s = farm;
      s.still = previous.s.still;
      s.quiet = true;
      tab = page;
      notice = "";
      render();
      if (modalName === "files") files();
      if (modalName === "book") book();
    },
    leave() {
      coach = null;
      inTraining = false;
      firstVisit = false;
      ({ s, tab, guide, practice, notice, archiveKeys } = previous);
      render();
      for (const [id, value] of drafts) if ($(id)) $(id).value = value;
      $("panel")
        .querySelectorAll("details")
        .forEach((el, i) => (el.open = opened[i]));
      $("scene").scrollLeft = view;
      if ($("manager-preview")) refreshDesignPreview();
      $("panel").scrollTop = deskPage;
    },
  });
}
function render() {
  if (s.phase !== "live") {
    clearInterval(timer);
    timer = null;
  }
  workspace.dataset.phase = s.phase;
  $("scene").hidden = locked;
  if (locked) {
    $("tools").innerHTML = btn("Save & reports", "files");
    $("top").innerHTML = "<h1>Ferre Christmas Tree Farm</h1>";
    nav.replaceChildren();
    $("status").textContent = "The browser autosave could not be opened. " + recoveryError;
    $("panel").innerHTML = card("Recover your saved farm",
      "<p>Use Save & reports to download the original autosave for recovery or import another backup.</p>");
    desk.refresh();
    return;
  }
  top();
  const tabs =
    s.phase === "plan"
      ? [...steps, "Design", "Reports"]
      : s.phase === "live"
        ? ["Customers", "Prices"]
        : [phases[s.phase]];
  if (!tabs.includes(tab)) tab = tabs[0];
  $("tools").innerHTML =
    (s.phase === "live" ? "" : btn("Day 0 training", "train")) +
    btn("Handbook", "book") +
    btn("Save & reports", "files") +
    btn(s.quiet ? "Sound off" : "Sound on", "sound") +
    btn(s.still ? "Motion off" : "Motion on", "motion") +
    (practice ? btn("Exit practice", "exit") : "");
  nav.innerHTML = tabs
    .map((x) =>
      btn(x, "tab:" + x).replace(
        "<button",
        '<button aria-current="' + (x === tab) + '"',
      ),
    )
    .join("");
  s.seen ??= [];
  $("status").textContent =
    notice || (!s.seen.includes(tab) ? hints[tab] : "") || "";
  if (hints[tab] && !s.seen.includes(tab)) s.seen.push(tab);
  notice = "";
  const next = steps[steps.indexOf(tab) + 1];
  const panel = $("panel");
  const samePage = panel.dataset.page === tab && !inTraining;
  const panelOffset = panel.scrollTop;
  panel.dataset.page = tab;
  $("panel").innerHTML =
    (guide && steps.includes(tab) && next
      ? "<p>" + btn("Next · " + next + " →", "tab:" + next, "primary") + "</p>"
      : "") + pages[tab]();
  panel.scrollTop = samePage ? panelOffset : 0;
  refreshCustomers();
  desk.refresh();
  save();
  if (inTraining) $("status").textContent = "";
  if (!inTraining && s.phase === "live" && !timer)
    timer = setInterval(run, 250 / s.speed);
}
let last = 0;
function run() {
  E.tick(s);
  if (s.phase !== "live") {
    dialog.close();
    sound();
    tab = "";
    render();
    if (!deskLayout.matches) nav.scrollIntoView({ block: "nearest" });
    return;
  }
  save();
  if (performance.now() - last > 400 || s.minute % 30 === 0) {
    last = performance.now();
    top();
    refreshCustomers();
  }
}
function modal(html) {
  $("modal").innerHTML = html;
  if (!dialog.open) dialog.showModal();
  $("modal").scrollTop = 0;
  reportDesk.refresh();
}
function files(importError = "") {
  pendingImport = null;
  try {
    archiveKeys = inTraining
      ? []
      : Object.keys(localStorage).filter((x) => x.startsWith(archive));
  } catch {}
  modal(
    "<h2>Save & reports</h2><p>Download JSON to move your farm to another device. Import JSON opens a farm save.</p>" +
      (importError ? '<p role="alert" class="import-error">' + esc(importError) + "</p>" : "") +
      (locked ? "<p>" + esc(recoveryError) +
        (unreadSave == null ? "" : " Download JSON keeps the original autosave for recovery.") + "</p>" : "") +
      (s.phase === "live" ? "<p>Import opens again after the shift ends.</p>" : "") +
      btn("Download JSON", "export", "", locked && unreadSave == null) +
      btn("Import JSON", "import", "", practice || s.phase === "live") +
      (locked ? "" : btn("Math report", "report") + btn("Teacher CSV", "csv")) +
      (s.phase === "plan" && !practice && !locked ? btn("Practice day", "practice") : "") +
      (!practice && s.phase !== "live" ? btn("New season", "new") : "") +
      "<h3>Finished seasons</h3>" +
      archiveKeys
        .map((k, i) => btn("Season " + (i + 1), "archive:" + i))
        .join(" "),
  );
}
function download(name, body) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([body], {
      type: name.endsWith("csv") ? "text/csv" : "application/json",
    }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function book() {
  modal(
    "<h2>Farm handbook</h2>" +
      (s.phase === "live"
        ? "<p>The farm is open. Day 0 training is available again after closing.</p>"
        : btn("Day 0 training", "train", "primary")) +
      input("search", "Search", "", "search", "") +
      '<div id="lessons">' +
      Object.entries({
        "Start here":
          "You manage Mr. Ferre’s lot. Grow your own pay while keeping the farm healthy. Buy stock, hire a cashier, then open. Try Practice day under Save & reports.",
        "Pay and recovery":
          "Earn $100 a day plus 5% of pretax sales, rewards and a share of season profit. Negative closing cash triggers liquidation and up to two paid days with Mr. Ferre, ending at Christmas.",
        "Stock and weather":
          "Warmth, wind and deep cold age exposed goods faster. Build storage or tend stock. A heated greenhouse protects Norfolk pines. Lower prices as quality drops. Durable goods and healthy pines keep 55% of cost at Christmas.",
        Staff:
          "Cashiers ring up shoppers. Sales and handlers help buyers. Caretakers protect stock. Builders shorten projects. Maintenance saves on repairs. Look at tasks to judge performance. Bonuses can boost three shifts.",
        Customers:
          "Help takes five game minutes. Recommend to increase a shopper’s budget. Some return. Prices above budgets lose sales. Families like cut trees and collectors like aluminum.",
        Money:
          "Tax is " +
          R.tax +
          "% on top of daily sales. Round to the nearest cent. Half a cent rounds up. For example, $10 × 0.0625 = $0.625, so the town gets $0.63. The farm sends the reserve to town at closing and pays your 5% commission from farm cash. It is based on sales before tax. Inventory affects profit when sold or discarded. Construction is an asset until liquidation.",
        ...tips,
      })
        .map(([k, v]) => card(k, v))
        .join("") +
      "</div>",
  );
  $("search").oninput = () => {
    for (const item of $("lessons").children)
      item.hidden = !item.textContent
        .toLowerCase()
        .includes(val("search").toLowerCase());
    $("modal").scrollTop = 0;
    reportDesk.refresh();
  };
}
$("dismiss").onclick = () => {
  if (!inTraining) dialog.close();
  else if (coach.allow($("dismiss"))) coach.next();
};
function canImport() {
  return !inTraining && !practice && s.phase !== "live";
}
$("file").onchange = async () => {
  const file = $("file").files[0];
  $("file").value = "";
  const picker = dialog.querySelector('[data-act="import"]');
  const stillChoosing = () => canImport() && dialog.open && picker?.isConnected;
  if (!file || !stillChoosing()) return;
  if (!file.size) return files("This file is empty. Choose a Farm JSON download.");
  if (file.size > 5000000)
    return files("This file is larger than 5 MB. Choose your downloaded Ferre-day or Ferre-season JSON save.");

  let raw;
  try {
    raw = await file.text();
  } catch {
    if (stillChoosing())
      files("The browser could not read this file. Download it to your device and choose it again.");
    return;
  }
  if (!stillChoosing()) return;

  try {
    pendingImport = E.restore(raw);
  } catch (error) {
    return files(saveErrorMessage(error) + " Keep the original file for recovery. Your current farm has not changed.");
  }
  modal(
    "<h2>Load saved farm?</h2><p><b>" + esc(file.name) +
    "</b></p><p>Day " + pendingImport.day + " · " + date(pendingImport.day) +
    " · " + phases[pendingImport.phase] +
    "</p><p>Loading replaces the current farm on this device.</p>" +
    btn("Load saved farm", "loadSave", "primary") +
    btn("Cancel", "cancelLoad")
  );
  dialog.querySelector('[data-act="cancelLoad"]').focus();
};
dialog.addEventListener("close", () => {
  if (!dialog.open) pendingImport = null;
});
document.addEventListener("click", (e) => {
  const button = e.target.closest("button[data-act]");
  if (!button || button.disabled || (inTraining && !coach.allow(button)))
    return;
  const action = button.dataset.act;
  const [a, x] = action.split(":"),
    i = Number(x);
  if (!s.quiet && window.AudioContext) audio ??= new AudioContext();
  const before = s.awards.length;
  switch (a) {
    case "train":
      return train();
    case "book":
      if (inTraining) return coach.next();
      return book();
    case "files":
      if (inTraining) return coach.next();
      return files();
    case "export":
      if (locked && unreadSave != null)
        return download("Ferre-save-recovery.json", unreadSave);
      return download("Ferre-day-" + s.day + ".json", JSON.stringify(s));
    case "import":
      if (canImport()) $("file").click();
      return;
    case "cancelLoad":
      return files();
    case "loadSave":
      if (!canImport() || !pendingImport) return;
      s = pendingImport;
      pendingImport = null;
      locked = false;
      unreadSave = null;
      guide = false;
      tab = "";
      shopperIndex = commentIndex = 0;
      dialog.close();
      notice = "Loaded saved farm · Day " + s.day + ".";
      break;
    case "report":
      return modal(btn("Print math report", "print") + report(s));
    case "csv":
      return download("Ferre-math.csv", csv(s));
    case "print":
      return window.print();
    case "archive": {
      let h;
      try {
        h = E.restore(localStorage.getItem(archiveKeys[i]));
      } catch (error) {
        return modal(
          '<h2>Season archive could not be opened</h2><p role="alert" class="import-error">' +
          esc(saveErrorMessage(error)) + "</p><p>Save the original archive for recovery.</p>" +
          btn("Save archive JSON", "archiveExport:" + i) + btn("Back to saves", "files")
        );
      }
      modal(
        '<div class="still archived">' +
          scene(h, true) +
          "</div>" +
          btn("Save archive JSON", "archiveExport:" + i) +
          finale(h),
      );
      return;
    }
    case "archiveExport":
      return download(
        "Ferre-season.json",
        localStorage.getItem(archiveKeys[i]),
      );
    case "new":
      if (practice || !confirm("Replace your current season with a fresh one?"))
        return;
      locked = false;
      unreadSave = null;
      s = E.fresh();
      tab = "";
      guide = false;
      dialog.close();
      break;
    case "practice":
      real = s;
      s = E.fresh();
      practice = true;
      tab = "";
      dialog.close();
      break;
    case "exit":
      s = real;
      practice = false;
      tab = "";
      guide = false;
      dialog.close();
      break;
    case "sound":
      s.quiet = !s.quiet;
      if (!s.quiet) audio ??= new AudioContext();
      break;
    case "motion":
      s.still = !s.still;
      break;
    case "tab":
      tab = x;
      break;
    case "hide":
      s.hideAdvice = s.day;
      break;
    case "guide":
      guide = true;
      tab = "Market";
      break;
    case "accept":
      s.challenge.accepted = true;
      break;
    case "buy":
      notice = E.order(s, i, Number(val("n" + i)), cents("a" + i));
      break;
    case "price": {
      const p = cents("p" + i);
      if (p > 0 && p <= 99999) {
        s.prices[i] = p;
        notice = "Price saved.";
      } else notice = "Use $0.01 through $999.99.";
      break;
    }
    case "hire":
      E.hire(s, i);
      break;
    case "build":
      E.build(s, i);
      break;
    case "move": {
      const k = s.sites.findIndex((b) => b.i === i);
      if (k > 0) s.sites.splice(k - 1, 0, ...s.sites.splice(k, 1));
      break;
    }
    case "design":
      for (const key of Object.keys(designFields)) {
        const field = key === "coat" || key === "paint" ? "design-" + key : key;
        s.look[key] = val(field);
      }
      notice = "Design saved.";
      break;
    case "compost":
    case "donate":
      E.removeLot(s, i, a === "donate");
      break;
    case "ad": {
      const ch = $("channel").selectedIndex;
      if (s.cash < R.ad[ch]) notice = "Not enough farm cash.";
      else E.advertise(s, ch, $("group").selectedIndex, val("copy"));
      break;
    }
    case "open": {
      const start = $("start").valueAsNumber / 60000,
        end = $("end").valueAsNumber / 60000;
      if (!(end > start && Number.isInteger(start) && Number.isInteger(end))) {
        notice = "Choose a closing time after opening.";
        break;
      }
      Object.assign(s, {
        start,
        end,
        speed: [1, 3, 12][$("speed").selectedIndex],
      });
      E.open(s);
      shopperIndex = commentIndex = 0;
      guide = false;
      break;
    }
    case "ring":
    case "help":
    case "care":
      E.assist(s, a);
      if (inTraining) break;
      save();
      top();
      refreshCustomers();
      return;
    case "resolve":
      E.resolve(s, i);
      break;
    case "close":
      E.close(s, !!i);
      break;
    case "bonus":
      E.bonus(
        s,
        s.team.find((e) => e.i === i),
      );
      break;
    case "audit":
      E.audit(s, { guided: inTraining });
      break;
    case "check": {
      const answer = cents("answer");
      const whole = s.math[i]?.skill === "Inventory reconciliation";
      if (Number.isSafeInteger(answer) && Math.abs(answer) <= 1e10 &&
          (!whole || (answer >= 0 && answer % 100 === 0)))
        E.answerMath(s, s.math[i], answer);
      else notice = whole ? "Enter a whole number of items." : "Enter dollars with up to two decimal places.";
      break;
    }
    case "advance":
      if (practice) {
        s = real;
        practice = false;
      } else E.advance(s);
      tab = "";
      break;
  }
  if (inTraining) return coach.next();
  if (s.awards.length > before) {
    sound();
    notice = "★ " + s.awards.slice(before).join(" · ");
  }
  render();
  if (a === "check")
    ($("answer") || document.querySelector('[data-act="advance"]'))?.focus();
  else if (a === "tab")
    nav.querySelector("[aria-current=true]")?.focus({ preventScroll: true });
  else if (["ring", "help", "care"].includes(a) === false) {
    const replacement = [...document.querySelectorAll("[data-act]")].find(
      (el) => el.dataset.act === action,
    );
    if (replacement && !replacement.disabled)
      replacement.focus({ preventScroll: true });
  }
  if (!deskLayout.matches) {
    if (a === "open" && s.phase === "live")
      $("scene").scrollIntoView({ block: "start" });
    else if (["tab", "advance", "guide", "audit"].includes(a))
      nav.scrollIntoView({ block: "nearest" });
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.id === "answer") {
    e.preventDefault();
    document.querySelector('[data-act^="check:"]').click();
  }
});
window.addEventListener("pagehide", save);
const resumeLesson = rememberedLesson();
if (!firstVisit) render();
if (!locked && (firstVisit || (resumeLesson && s.phase !== "live"))) train(resumeLesson);
