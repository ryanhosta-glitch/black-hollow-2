// Local coordinates put an item's base at (0,0), so the same drawing fits
// a display table, a customer's arms and a product card.
export const labels = [
  "Balsam fir",
  "Noble fir",
  "Blue spruce",
  "Aluminum",
  "Norfolk pine",
  "Water stand",
  "Mistletoe",
  "Pinecones",
  "Hot cocoa",
];
const repeat = (count, fn) =>
  Array.from({ length: count }, (_, i) => fn(i)).join("");
const palettes = [
  ["#145341", "#298155", "#70b56b"],
  ["#0a413e", "#146455", "#61a68a"],
  ["#22466a", "#447e91", "#91c7d1"],
  ["#77869f", "#c4d7ea", "#fffdfb"],
  ["#215739", "#5c9b46", "#a4c663"],
];
function tree(i) {
  const [dark, mid, light] = palettes[i];
  const [levels, rise, width] = [
    [5, 13, 35],
    [6, 13, 30],
    [6, 11, 39],
    [5, 12, 33],
    [5, 11, 29],
  ][i];
  const pot = i === 4;
  return `<path fill="#774a2a" d="M-4 0v-77h8V0Z"/>
 ${pot ? '<path d="M-15-22h30L11 0h-22Z" fill="#ab4732"/><path fill="#e27e48" d="M-13-19H4L1-2h-11Z"/><rect x="-18" y="-25" width="36" height="7" rx="2" fill="#ed9253"/>' : ""}
 ${i === 3 ? '<path d="M-18 0 0-9 18 0" stroke="#513b50" stroke-width="5"/>' : ""}
 ${repeat(levels, (k) => {
   const r = width * (1 - (0.72 * k) / (levels - 1)),
     y = -10 - rise * k - (pot ? 20 : 0);
   return `<g transform="translate(0 ${y}) scale(${r / 36} ${pot ? 0.66 : 1})">
 <path fill="${dark}" d="M0-31Q-12-12-37-1L-26-2-30 4-10 1-14 6 1 2 18 5 14 2 33 3 28-1 38-1Q12-13 0-31"/>
 <path fill="${mid}" d="M0-31Q-12-12-37-1L-19-6-25 0-9-6-11-1 4-8 21-3 17-9 31-5Q13-14 0-31"/>
 <path fill="${light}" d="M0-31Q-10-15-33-4L-8-13-16-7 4-17 12-15Z"/>
 ${i === 2 || i === 3 ? '<path fill="#f0fbff" opacity=".8" d="M-32-4-12-13-22-5-18-6-26-2ZM5-14 30-4 21-5 24-2Z"/>' : ""}
 ${i === 3 ? `<path d="M-22-4Q0 6 23-5" fill="none" stroke="#a0352c" stroke-width="2"/><circle cx="${k % 2 ? 11 : -13}" cy="-2" r="4" fill="${k % 2 ? "#e9a129" : "#c02739"}"/>` : ""}
 </g>`;
 })}
 ${i === 3 ? '<path fill="#ffbd27" stroke="#b57612" d="M0-100 3-93 11-93 5-87 7-79 0-83-7-79-5-87-11-93-3-93Z"/>' : ""}`;
}
function cone(x, y, angle) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})"><ellipse rx="12" ry="21" fill="#693724"/>${repeat(5, (j) => `<path fill="#a4572e" stroke="#e7a86a" stroke-width="1.6" d="M-10 ${j * 6 - 14}l5 5 5-4 5 4 5-5"/>`)}</g>`;
}
function sprig(x, y, rotation) {
  return `<g transform="translate(${x} ${y}) rotate(${rotation})"><path d="M0 0v44m0-31-15 14m15-7 13 7" fill="none" stroke="#50602c" stroke-width="3"/>${[-1, 1].map((side) => `<g transform="scale(${side} 1)"><path fill="#166044" d="M0 14Q-10-4-26 11Q-23 22 0 14M-8 20Q-33 22-24 38Q-13 39-8 20M0 28Q-21 34-11 48Q0 48 0 28"/><path fill="#6bac51" d="M0 14Q-10-4-26 11ZM-8 20Q-33 22-24 38Z M0 28Q-21 34-11 48Z"/></g>`).join("")}
 ${[
   [0, 31],
   [-5, 25],
   [5, 25],
 ]
   .map(
     ([x, y]) =>
       `<circle cx="${x}" cy="${y}" r="5" fill="#fffbe0" stroke="#c8ca97"/>`,
   )
   .join("")}</g>`;
}
export function itemArt(i) {
  if (i < 5) return tree(i);
  if (i === 5)
    return `<path fill="#a82d2e" d="M-27-29H27L38-4 24 0 12-15H-12L-25 0-39-4Z"/><path fill="#ed6350" d="M-27-29H26L15-18H-18L-38-4Z"/>
 <path d="M-23-40H23L17-7H-17Z" fill="#12604c"/><path d="M-21-40H0V-7H-17Z" fill="#27876a"/><ellipse cy="-39" rx="23" ry="7" fill="#83dcf0" stroke="#103d31" stroke-width="4"/>
 <path d="M-8-64H8V-37H-8Z" fill="#96582d"/><ellipse cy="-64" rx="8" ry="4" fill="#efc181"/><path fill="#b9eeff" d="M0-29Q-12-14 0-12Q12-14 0-29"/>`;
  if (i === 6)
    return `<path d="M-34-2V-72H34V-2" fill="none" stroke="#78442b" stroke-width="6"/>${sprig(0, -65, 28)}${sprig(0, -65, -28)}${sprig(0, -61, 0)}<path d="M0-66Q-29-89-21-60L-5-62-17-45-6-48 0-61 10-45 18-46 7-62 24-58Q32-87 0-66" fill="#c52739"/><circle cy="-65" r="6" fill="#f14741"/>`;
  if (i === 7)
    return `<path fill="#214c35" d="M-26-19-41-59-14-38 12-52 18-33 40-57 26-14Z"/>${cone(-19, -37, -31)}${cone(19, -40, 35)}${cone(1, -46, -6)}<path d="M-36-31H36L27 0H-27Z" fill="#ae6436"/><path d="M-30-10h60m-62-9h64m-69-10h74" stroke="#edbb73" stroke-width="5"/><path stroke="#b33032" stroke-width="9" d="M0-30V0"/>`;
  return `<path class="steam" d="M-12-54q9-8 0-15t0-14m15 28q10-10 0-18" fill="none" stroke="#81a2ba" stroke-linecap="round" stroke-width="4"/>
 <circle cx="23" cy="-25" r="14" fill="none" stroke="#ae3426" stroke-width="8"/><path fill="#ac2e24" d="M-31-45H23V-9Q18 2-23 0Q-31-3-31-15Z"/><path fill="#e45538" d="M-29-44H4V-2H-22Q-29-5-29-16Z"/><ellipse cx="-4" cy="-44" rx="26" ry="8" fill="#633421" stroke="#fff9de" stroke-width="4"/>
 ${repeat(3, (k) => `<rect x="${-24 + k * 13}" y="${-52 + (k % 2) * 4}" width="11" height="9" rx="3" fill="#fff4da"/>`)}
 <path stroke="#fff5d4" stroke-width="3" d="M-5-31v21M-15-26 5-15m-20 0L5-26"/>`;
}
