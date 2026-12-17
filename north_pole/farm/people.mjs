import { qty, active, staff, money, built } from "./engine.mjs";
import { palette } from "./art.mjs";
import { labels, itemArt } from "./merchandise.mjs";

const looks = [
  // Skin, coat, hair and accessory colours
  ["#ecac7f", "#3159a0", "#723f27", "#f38337"],
  ["#9f5c39", "#cd5274", "#342233", "#ffdb71"],
  ["#f1c99e", "#9a4f98", "#a84e22", "#ffb36b"],
  ["#a76d48", "#167d9d", "#201d2b", "#f0944b"],
  ["#623723", "#b53858", "#221b22", "#8fdaea"],
  ["#efad79", "#c16328", "#482f26", "#ffdf99"],
  ["#bf8159", "#565caa", "#39333d", "#f7c154"],
  ["#f4c69d", "#188a88", "#edb548", "#ffafbc"],
];
const names = ["Sam", "Taylor", "Robin", "Ali", "Jess", "Kit", "Drew", "Sky"];
function style(name) {
  return Math.max(0, names.indexOf(name));
}
function shopperHead(n, sad = false) {
  const [skin, coat, hair, trim] = looks[n];
  return `<g>
 ${n === 1 || n === 5 ? `<circle cy="-19" r="10" fill="${hair}"/>` : ""}
 <path fill="${hair}" d="M-19 5Q-24-22 0-22T19 5L${n % 2 ? "23 22H-24" : "17 11H-17"}Z"/>
 <rect x="-16" y="-16" rx="14" width="32" height="33" fill="${skin}"/>
 <path d="M-17 0Q-21-24 0-20T17 2L10-10Q-1-4-11-5Z" fill="${hair}"/>
 ${n === 3 || n === 4 ? `<g fill="${hair}"><circle cx="-14" cy="-13" r="9"/><circle cy="-18" r="10"/><circle cx="13" cy="-14" r="10"/></g>` : ""}
 ${n % 3 === 0 ? `<path d="M-20 2C-21-30 21-30 20 2" fill="none" stroke="${trim}" stroke-width="4"/><g fill="${trim}"><rect x="-23" y="-5" width="9" height="17" rx="4"/><rect x="14" y="-5" width="9" height="17" rx="4"/></g>` : ""}
 ${n === 2 || n === 7 ? `<path fill="${trim}" d="M-19-9Q-22-24 1-25Q21-26 18-10Z"/><rect x="-24" y="-13" width="47" height="6" rx="3" fill="${coat}"/>` : ""}
 ${n === 1 || n === 6 ? '<path d="M-14 1a7 6 0 1 0 14 0 7 6 0 0 0-14 0M0 1a7 6 0 1 0 14 0 7 6 0 0 0-14 0" stroke="#442d2c" fill="#fff3" stroke-width="1.5"/>' : ""}
 <path d="M-7 0v2M7 0v2M-4 10q4 ${sad ? -5 : 5} 8 0" stroke="#301e23" stroke-width="2.6" stroke-linecap="round" fill="none"/>
 <path d="M-12 7h3M9 7h3" stroke="#ef756c" opacity=".65" stroke-width="3" stroke-linecap="round"/>
 </g>`;
}
export function customerPortrait(name) {
  const n = style(name);
  return `<svg class="portrait" viewBox="-35 -33 70 70" aria-hidden="true"><circle cy="2" r="34" fill="#f7e6cc"/><path fill="${looks[n][1]}" d="M-24 24Q0-2 24 24Q0 48-24 24Z"/>${shopperHead(n)}</svg>`;
}
function coatBody(n, sad, reaching = false, carrying = false) {
  const [, coat, , trim] = looks[n];
  return `<path d="M-8-27v24h-4M8-27v24h4" stroke="#373349" stroke-width="11" fill="none" stroke-linecap="round"/>
 <path d="${reaching ? "" : "M-14-49Q-25-41-23-25"}${carrying ? "" : "M14-49Q24-40 22-26"}" stroke="${coat}" stroke-width="11" fill="none" stroke-linecap="round"/>
 <path fill="${coat}" d="M-13-55H13L${n % 2 ? "22-17Q0-11-22-17" : "17-22Q0-17-17-22"}Z"/>
 <path fill="#17142b" opacity=".21" d="M4-53H12L18-20H2Z"/>
 <path d="M-12-40h25M-13-32h26M-14-24h28" stroke="#532a431f" stroke-width="3"/>
 <path d="M-12-51L12-25" stroke="#754438" stroke-width="4"/>
 <rect x="6" y="-31" width="19" height="15" rx="4" fill="#834125"/><rect x="6" y="-31" width="19" height="8" rx="3" fill="#dc9053"/>
 <path fill="${trim}" d="M-16-54H15V-44H-4L-7-33-14-36-11-44H-16Z"/>
 <g transform="translate(0 -68)">${shopperHead(n, sad)}</g>`;
}
function chip(text, width, fill, color = "#fff") {
  return `<rect x="${-width / 2}" y="8" width="${width}" height="21" rx="9" fill="${fill}"/><text y="23" fill="${color}" font-weight="750" font-size="14" text-anchor="middle">${text}</text>`;
}
function worker(i, working, x, y, scale, reaching) {
  const { skin, cap } = palette(i);
  return `<g class="employee" transform="translate(${x} ${y}) scale(${scale})"><title>${staff[i][0]} · ${staff[i][1]}${working ? "" : " · Off shift"}</title>
 <ellipse rx="27" ry="5" fill="#35547744"/>
 <path stroke="#53392b" fill="none" stroke-width="12" stroke-linecap="round" d="M-8-23v20h-3M8-23v20h3"/>
 <path d="M-13-45Q-23-39-21-24${reaching ? "" : "M13-45Q23-39 21-24"}" stroke="#1a503d" stroke-width="12" fill="none" stroke-linecap="round"/>
 <rect x="-16" y="-50" width="32" height="34" rx="5" fill="#194a39"/>
 <path fill="#cf934b" d="M-12-51H-7V-41H7V-51H12V-39L16-15H-16L-12-39Z"/>
 <path fill="#205042" d="M0-40-8-27H-3L-10-22H10L3-27H8Z"/>
 <circle cy="-62" r="17" fill="${skin}"/>
 <path fill="${cap}" d="M-19-66Q-20-85 0-85T19-66Z"/><rect x="-19" y="-70" width="45" height="6" rx="3" fill="#164233"/><path d="M0-82-5-73H5Z" fill="#ffefae"/>
 <path d="M-6-61v2m12-2v2m-10 5q4 4 8 0" fill="none" stroke="#2a1b1b" stroke-width="2.4" stroke-linecap="round"/>
 ${chip(staff[i][0] + (working ? "" : " · off"), working ? 66 : 88, working ? "#114739" : "#4d5a61")}</g>`;
}
const reasons = {
  "Out of stock": "Sold out",
  "Over budget": "Too much",
  "Quality for price": "Too worn",
  "Long wait": "Too slow",
  Closed: "Closed",
};
function guest(c, x, y, s, scale, reaching = false, checkout = false) {
  const n = style(c.name),
    sold = c.reason === "Sold",
    lost = c.reason && !sold;
  const late = c.wait > (c.limit + 10 * built(s, 3)) * 0.7;
  const bubble = sold
    ? "Yes!"
    : lost
      ? reasons[c.reason]
      : late
        ? "Hurry!"
        : c.help
          ? "Thanks!"
          : labels[c.i] + "?";
  const fill = sold ? "#14744f" : lost || late ? "#983625" : "#fffdf6";
  const color = sold || lost || late ? "#fff" : "#203e37";
  return `<g transform="translate(${x} ${y}) scale(${scale})" class="${c.reason ? "departing" : "waiting"}">
 <title>${names[n]} · ${labels[c.i]} · ${c.reason || "Waiting"}</title>
 <g class="${checkout && sold ? "checkout-departure" : ""}">
 <ellipse rx="33" ry="5" fill="#35547744"/>
 <g class="${checkout ? "checkout-customer" : "walker"}" style="animation-delay:calc(var(--elapsed,0s) - ${n * 0.35}s)">
 ${coatBody(n, lost || late, reaching, sold)}
 ${c.family > 1 ? `<g transform="translate(32 0) scale(.54)">${coatBody((n + 3) % 8, late)}</g>` : ""}
 ${sold ? `<g transform="translate(26 -31)">
 <g class="${checkout ? "checkout-handoff" : ""}">
 <g transform="${checkout && c.i < 4 ? "rotate(-69) translate(0 35) scale(.83)" : "scale(" + (c.i < 5 ? .72 : .54) + ")"}">${itemArt(c.i)}</g>
 </g></g><path stroke="${looks[n][1]}" stroke-width="12" stroke-linecap="round" fill="none" d="M12-46Q25-34 17-29"/><circle cx="17" cy="-29" r="6" fill="${looks[n][0]}"/>` : ""}
 ${reaching ? arm(0, 0, looks[n][1], looks[n][0], -1, -46) : ""}
 </g>
 <g transform="translate(0 -128)"><rect x="-57" width="114" height="30" rx="13" fill="${fill}" stroke="#3f555c40"/>
 <path fill="${fill}" d="M-9 29H9L0 36Z"/>
 <text y="20" fill="${color}" text-anchor="middle" font-weight="800" font-size="${sold ? 18 : 14}">${bubble}</text></g>
 ${chip(sold ? "+" + money(c.price) : names[n], sold ? 97 : 76, sold ? "#146247" : "#553c56")}</g></g>`;
}
// The foreground is a closer view of the same stock and staff as the yard.
export function shot(s) {
  const departures = s.departures || [];
  const sale = departures.find((entry) =>
    entry.reason === "Sold" && s.minute - entry.minute < 8
  ) ?? departures[0];
  const work = s.work,
    problem = s.mess?.find((m) => m.i < 0 || qty(s, m.i));
  const live = ["live", "event", "closing"].includes(s.phase);
  if (!live && !sale) return { kind: "wide" };
  if (
    work &&
    s.minute - work.minute < 10 &&
    (!sale || work.minute > sale.minute)
  )
    return { kind: "repair", job: work, actor: work.actor };
  if (sale && s.minute - sale.minute < 12)
    return {
      kind: "sale",
      c: sale,
      actor: [0, 6].includes(sale.clerk) ? sale.clerk : 7,
    };
  if (problem && (!s.queue.length || s.minute - problem.minute < 7))
    return {
      kind: "mess",
      job: problem,
      c:
        problem.kind === "aisle"
          ? s.queue.find((q) => q.i === problem.i)
          : undefined,
    };
  const c = s.queue[0];
  if (c)
    return {
      kind: c.help ? "help" : "browse",
      c,
      actor: c.help ? ([1, 2].includes(c.helper) ? c.helper : 7) : undefined,
    };
  return { kind: "wide" };
}
// Feet are the ground contact point. Scale the whole figure around them.
export function perspective(distance) {
  return 1.12 / (1 + Math.max(0, distance) / 630);
}
function arm(x, y, coat, skin, side = 1, shoulder = -43) {
  return `<g class="shoulder" transform="translate(${x + side * 12} ${y + shoulder}) scale(${side} 1)"><g class="reach"><path stroke="${coat}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" d="M0 0L13 12L29 2" fill="none"/><circle cx="30" cy="2" r="7" fill="${skin}"/></g></g>`;
}
function tool(i) {
  return [
    '<path fill="#203d41" d="M-15 0v-26h26v26z"/><path stroke="#acffcb" stroke-width="7" d="M-11-19H7"/><path fill="#b9bfaf" d="M-18-12H16V0H-18Z"/>',
    '<path fill="#ffda76" d="M-9-16L0-31L15-20L6-4Z"/>',
    '<path fill="none" stroke="#db9038" stroke-width="5" d="M-10-10q-13-22 9-22t10 22q-10 14-19 0Z"/>',
    '<path fill="#4796ab" d="M-13-26H9L21-36L12-9H-13Z"/>',
    '<path stroke="#935332" stroke-width="6" d="M0-5V-41"/><path stroke="#526674" stroke-width="10" d="M-10-40H13"/>',
    '<path stroke="#855133" stroke-width="5" d="M-7-48L4-10"/><path fill="#ae5538" d="M-9-15H15L18 0H-6Z"/>',
  ][i % 6];
}
function checkoutCounter(hasBooth, price) {
  return `<g class="checkout-counter" transform="translate(-184 3)">
 <ellipse cx="101" cy="1" rx="118" ry="15" fill="#25364b" opacity=".24"/>
 <path d="M8-47H185L211-28V-1L185 7H8Z" fill="#382621"/>
 <path d="M7-35H187V3H7Z" fill="url(#checkoutWood)"/>
 <path d="M187-35 211-28V-1L187 3Z" fill="#60382a"/>
 <path d="M17-31H176V-3H17Z" fill="none" stroke="#e7a869" stroke-opacity=".55"/>
 <path d="M21-24q21 4 46 0t48 1m-94 13q41-5 65-1m39-14h45m-42 16q27 3 42 0" fill="none" stroke="#45291f" stroke-width="2" opacity=".47"/>
 <path d="M-1-45 13-59H183L216-39 188-30H-1Z" fill="#d9a066" stroke="#693c29" stroke-width="2"/>
 <path d="M4-44H205L187-36H4Z" fill="#f5c68a"/>
 <path d="M33-58v-32h45l18 21-4 11Z" fill="#263c3d" stroke="#132629" stroke-width="2"/>
 <path d="M39-85h34v15H39Z" fill="#aedfbd"/>
 <text x="56" y="-74" fill="#204632" font-size="8" font-weight="800" text-anchor="middle">${price ? money(price) : "—"}</text>
 <path d="M51-64h25m-21 4h27" stroke="#708c7e" stroke-width="2" stroke-dasharray="3 3"/>
 ${price ? '<path class="checkout-receipt" d="M63-88v-15l18-2v16l-3-2-3 3-3-3-3 3-3-2Z" fill="#fff4d9" stroke="#ad8a60"/>' : ""}
 <g transform="translate(157 -50)"><ellipse rx="15" ry="5" fill="#5a3a2a40"/><path d="M-9 0l2-20h14l2 20Z" fill="#49332c"/><path d="M-6-3l1-14H5L6-3Z" fill="#ffd780"/><path d="M-11-21 0-29 11-21Z" fill="#5a3932"/></g>
 <text x="98" y="-11" text-anchor="middle" fill="#fff2d8" font-size="13" font-weight="750">${hasBooth ? "Sales booth" : "Checkout"}</text>
 </g>`;
}
export function people(s, width, y, manager, frame, station) {
  const { kind, actor, c, job } = frame,
    small = width === 600,
    middle = width / 2;
  const team = s.team
    .filter((e) => s.phase === "plan" || active(s, e))
    .map((e) => e.i);
  const cast = [7, ...team].filter((i) => i !== actor);
  const person = (i, x, h) =>
    i === 7
      ? `<g transform="translate(${x} ${h})">${manager.draw(i === actor)}${chip("You", 67, "#81401e")}</g>`
      : worker(i, active(s, { i }), x, h, 1, i === actor || active(s, { i }));
  const reach = (i, x, h) =>
    arm(
      x,
      h,
      i === 7 ? "url(#coat)" : "#194a39",
      i === 7 ? manager.skin : palette(i).skin,
      1,
      i === 7 ? -35 : -43,
    );
  const sale = kind === "sale",
    close = kind !== "wide",
    problem = kind === "mess";
  const stock = labels.map((_, i) => i).filter((i) => qty(s.snapshot || s, i));
  const atWork = cast
    .map((i, k) => {
      const place = [0, 1, 3, 6, s.sites.find((b) => b.left)?.i, 2, 0][i];
      const index = s.sites.findIndex((b) => b.i === place);
      const span = width / cast.length;
      const x = (k + 0.5) * span;
      const shift = Math.sin((s.minute + i * 23) / 8);
      const workingDay = ["live", "event", "closing"].includes(s.phase);
      const h = y - (close ? 254 : workingDay ? 60 + (k % 3) * 88 : 0);
      const dx =
        small && cast.length > 5
          ? 0
          : s.still || !workingDay
            ? 0
            : Math.min(35, span * 0.13) * shift;
      const working = i !== 7 && active(s, { i });
      const a = stock[(k + Math.floor(s.minute / 25)) % stock.length];
      const prop =
        working && [1, 2, 3].includes(i) && a !== undefined
          ? `<g transform="translate(33 0) scale(.5)">${itemArt(a)}</g>`
          : "";
      const hut =
        working && index >= 0 && workingDay
          ? station(s.sites[index], x, h, span)
          : "";
      const counter =
        working && [0, 6].includes(i)
          ? '<path fill="url(#timber)" d="M-3-25H40V1H-3Z"/><rect x="-4" y="-30" width="45" height="6" fill="#daa058"/>'
          : "";
      return `${hut}<g transform="translate(${x + dx} ${h}) scale(${perspective(y - h)})">
  ${person(i, -9, 0)}${prop}${counter}
  ${working ? `<g transform="translate(24 ${counter ? -27 : -10})">${tool(i)}</g>${reach(i, -9, 0)}` : ""}</g>`;
    })
    .join("");
  const crew = '<g data-crew>' + atWork + "</g>";
  if (!close) return crew;
  const i = job?.i ?? c.i;
  const age = s.minute - (job?.minute ?? c?.minute ?? s.minute);
  const angle = job
    ? problem
      ? job.kind === "wind"
        ? Math.min(78, age * 20)
        : Math.min(49, 16 + age * 9)
      : Math.max(0, 80 - age * 12)
    : 0;
  const available = i >= 0 && qty(s, i) > 0;
  const checking =
    c &&
    !job &&
    !c.reason &&
    available &&
    (c.help || !s.mess?.some((m) => m.i === i));
  const title = job
    ? problem
      ? i < 0
        ? job.kind === "snow"
          ? "Snow blocks the path"
          : "Watch the puddle!"
        : job.kind === "wind"
          ? "Wind knocked a tree over!"
          : "Tree left in the aisle"
      : i < 0
        ? "Clearing the path"
        : "Standing the tree up"
    : sale
      ? c.reason === "Sold"
        ? "Checkout · " + labels[i]
        : reasons[c.reason] + " · " + labels[i]
      : kind === "help"
        ? "Showing " + labels[i]
        : "Looking at " + labels[i];
  const zoom = sale ? (small ? 1.08 : 1.64) : perspective(0);
  const sold = sale && c.reason === "Sold";
  // Identity belongs to the visual transaction, not the current render tick.
  const saleKey = sold
    ? encodeURIComponent(JSON.stringify([c.minute, c.name, i, c.reason, c.price, c.clerk]))
    : "";
  const counter = sale ? checkoutCounter(built(s, 0), sold ? c.price : 0) : "";
  const path =
    job && i < 0
      ? `<ellipse rx="${problem ? 90 : Math.max(10, 90 - age * 10)}" ry="${job.kind === "snow" ? 27 : 9}" cy="-5" fill="${job.kind === "snow" ? "white" : "#639db6"}" stroke="#a4cddc"/>`
      : "";
  const extra = s.queue.filter((q) => q !== c);
  const slots = small ? [-197, 197] : sale ? [-218, 218] : [-278, 278];
  const leaving = problem;
  const distance = extra.length > 1 && small ? 17 : small ? 93 : 83;
  const guestX = sale
    ? 57
    : 66 + (s.still
      ? 0
      : leaving
        ? Math.min(distance, Math.max(0, age) * 12)
        : Math.max(0, 4 - (c?.wait || 0)) * 5);
  const actorX = sale ? -96 : -71;
  const actorY = sale ? -31 : 0;
  const others = extra
    .slice(0, slots.length)
    .map((q, k) => guest(q, slots[k], -42, s, perspective(90) / zoom))
    .join("");
  return (
    crew +
    `<g data-shot="${kind}" ${sold ? `data-sale-key="${saleKey}" style="--checkout-duration:${2.55 / s.speed}s"` : ""} transform="translate(${middle} ${y}) scale(${zoom})">
 <ellipse rx="${sale ? 216 : 162}" ry="23" fill="#617d8d35"/>
 <g transform="translate(0 ${sale ? -154 : -189})">${chip(title, 265, "#224744")}</g>
 ${others}${extra.length > slots.length ? `<g transform="translate(${slots.at(-1)} -188)">${chip("+" + (extra.length - slots.length) + " more", 96, "#533452")}</g>` : ""}
 ${checking ? `<g transform="translate(-86 0)"><path fill="url(#timber)" d="M-56 0V-68H-48V0M48 0V-68H56V0M-56-48H56V-35H-56Z"/>${qty(s, i) > 1 ? `<g transform="translate(-13 0) scale(.78)">${itemArt(i)}</g>` : ""}</g>` : ""}
 ${path}
 ${sale ? '<ellipse cx="-74" cy="-11" rx="165" ry="41" fill="#ffda83" opacity=".11"/>' : ""}
 ${actor === undefined ? "" : person(actor, actorX, actorY)}
 ${counter}
 ${(job && i >= 0) || checking ? `<g class="handled" transform="translate(${checking ? Math.min(15, -21 + c.wait * 6) : -25} 0) rotate(${checking ? Math.min(c.wait, 8) * 2 : angle})">${itemArt(i)}</g>` : ""}
 ${job && !problem && i < 0 ? `<g transform="translate(-30 0)">${tool(5)}</g>` : ""}
 ${actor === undefined ? "" : `<g class="${sold ? "checkout-clerk" : ""}">${reach(actor, actorX, actorY)}</g>`}
 ${c ? guest(c, guestX, 0, s, 1, checking, sale) : ""}
 ${problem ? `<g transform="translate(-84 -122)">${chip("Needs care", 120, "#983625")}</g>` : ""}
 </g>`
  );
}
