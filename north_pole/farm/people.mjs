import { active, staff, money, built } from "./engine.mjs";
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
function coatBody(n, sad) {
  const [, coat, , trim] = looks[n];
  return `<path d="M-8-27v24h-4M8-27v24h4" stroke="#373349" stroke-width="11" fill="none" stroke-linecap="round"/>
 <path d="M-14-49Q-25-41-23-25M14-49Q24-40 22-26" stroke="${coat}" stroke-width="11" fill="none" stroke-linecap="round"/>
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
function worker(i, working, x, y, scale) {
  const { skin, cap } = palette(i);
  return `<g class="employee" transform="translate(${x} ${y}) scale(${scale})"><title>${staff[i][0]} · ${staff[i][1]}${working ? "" : " · Off shift"}</title>
 <ellipse rx="27" ry="5" fill="#35547744"/>
 <path stroke="#53392b" fill="none" stroke-width="12" stroke-linecap="round" d="M-8-23v20h-3M8-23v20h3"/>
 <path d="M-13-45Q-23-39-21-24M13-45Q23-39 21-24" stroke="#1a503d" stroke-width="12" fill="none" stroke-linecap="round"/>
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
function guest(c, x, y, s, scale) {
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
 <ellipse rx="33" ry="5" fill="#35547744"/>
 <g class="walker" style="animation-delay:calc(var(--elapsed,0s) - ${n * 0.35}s)">
 ${coatBody(n, lost || late)}
 ${c.family > 1 ? `<g transform="translate(32 0) scale(.54)">${coatBody((n + 3) % 8, late)}</g>` : ""}
 ${sold ? `<g transform="translate(26 -13) scale(${c.i < 5 ? 0.73 : 0.54})">${itemArt(c.i)}</g><circle cx="17" cy="-32" r="6" fill="${looks[n][3]}"/>` : ""}
 </g>
 <g transform="translate(0 -128)"><rect x="-57" width="114" height="30" rx="13" fill="${fill}" stroke="#3f555c40"/>
 <path fill="${fill}" d="M-9 29H9L0 36Z"/>
 <text y="20" fill="${color}" text-anchor="middle" font-weight="800" font-size="${sold ? 18 : 14}">${bubble}</text></g>
 ${chip(sold ? "+" + money(c.price) : names[n], sold ? 97 : 76, sold ? "#146247" : "#553c56")}</g>`;
}
export function people(s, width, y, manager) {
  const small = width < 1000,
    live = ["live", "event", "closing"].includes(s.phase);
  const team = s.team.filter((e) => s.phase === "plan" || active(s, e));
  const crewWidth = small ? 215 : 425;
  const spacing = Math.min(83, crewWidth / (team.length + 1));
  const scale = Math.min(1, spacing / 71);
  const managerScale = Math.max(0.77, scale);
  const staffArt = team
    .map((e, j) => {
      const perRow = small ? 4 : 7;
      const slot = small && team.length > 3 ? 49 : spacing;
      const pos =
        small && team.length > 3
          ? (j % perRow) * slot + 26
          : (j + 1.5) * spacing;
      const row = small && team.length > 3 ? (j < 4 ? -68 : 0) : 0;
      return worker(
        e.i,
        active(s, e),
        pos,
        y + row,
        small && team.length > 3 ? 0.51 : scale,
      );
    })
    .join("");
  const managerX = small && team.length > 3 ? 177 : spacing * 0.5;
  const crew = `<g class="crew"><g transform="translate(${managerX} ${y}) scale(${managerScale})">${manager}${chip("You", 65, "#81401e")}</g>${staffArt}</g>`;
  const waiting = live ? s.queue : [];
  const completed = s.departures || [];
  const capacity = small ? 3 : 6;
  const recent = completed.slice(0, Math.max(1, capacity - waiting.length));
  const line = waiting.slice(0, capacity - recent.length);
  const guests = [...recent, ...line];
  const slot = (width - crewWidth - 10) / capacity;
  const customers = guests
    .map((c, i) =>
      guest(c, crewWidth + slot * (i + 0.5), y, s, Math.min(1, slot / 121)),
    )
    .join("");
  const overflow = waiting.length - line.length;
  return (
    crew +
    customers +
    (overflow
      ? `<g transform="translate(${width - 53} ${y - 184})">${chip("+" + overflow + " more", 94, "#533452")}</g>`
      : "")
  );
}
