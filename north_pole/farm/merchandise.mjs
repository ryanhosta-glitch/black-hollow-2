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
// Each tree has its own crown spacing, branch posture and foliage texture.
const conifers = [
  { name: "balsam", colors: ["#112f28", "#246044", "#56865b"], height: 107,
    spread: 31, rise: 9, levels: 9, sweep: -3 },
  { name: "noble", colors: ["#163b38", "#39705f", "#7caa93"], height: 118,
    spread: 36, rise: 15, levels: 6, sweep: 8 },
  { name: "spruce", colors: ["#233c55", "#4a7788", "#a2c0cb"], height: 110,
    spread: 39, rise: 11, levels: 8, sweep: 0 },
  null,
  { name: "norfolk", colors: ["#325637", "#619648", "#a2ba65"], height: 89,
    spread: 31, rise: 14, levels: 5, sweep: 1 },
];
function bough(span, sweep, colors, style, k) {
  const [shade, green, tips] = colors;
  const brush = style === "spruce" ? 4 : style === "norfolk" ? 3 : 5;
  return [-1, 1].map((side) => {
    const x = span * (side === 1 ? 1 - (k % 3) * .055 : 1);
    const needles = repeat(6, (n) => {
      const t = (n + 1) / 7, px = x * t,
        py = -sweep * t * t, d = brush * (1 - t * .27);
      return `M${px - 5} ${py + 1}l${7 + n * .45} ${-d - 3}m${-5 - n * .45} ${d + 1}l${8 + n * .35} ${d - 1}`;
    });
    return `<g transform="scale(${side} 1)">
 <path fill="${shade}" d="M0-7Q${x * .43} -8 ${x} ${-sweep}l-7 3 4 2-11 1 3 3Q${x * .25} 9 0 4Z"/>
 <path fill="${green}" d="M0-6Q${x * .41} -10 ${x} ${-sweep}l-9 3 4 1-12 2 4 2Q${x * .41} 2 0 2Z"/>
 <path d="${needles}" stroke="${tips}" stroke-width="${style === "spruce" ? 1 : 1.25}" stroke-linecap="round" opacity=".88" fill="none"/>
 </g>`;
  }).join("");
}
function aluminumTree() {
  return `<g data-tree-art="aluminum"><path d="M-18 0 0-9 18 0" stroke="#3b4354" stroke-width="4" fill="none"/>
 <path d="M0-6v-97" stroke="#acbcc7" stroke-width="4"/>
 ${repeat(8, (k) => {
   const span = 36 - k * 3.6;
   return `<g transform="translate(0 ${-13 - k * 10})">
 ${[-1, 1].map((side) => `<g transform="scale(${side} 1)">
 <path d="M0 0 ${span} -10" stroke="#8898ab" stroke-width="2.4"/>
 <path d="${repeat(9, (n) => {
   const x = span * (n + 1) / 10;
   return `M${x} ${-10 * x / span}l${4 + n * .35} -9m${-4 - n * .35} 9l${8 + n * .29} 5`;
 })}" fill="none" stroke="${k % 2 ? "#edf3fc" : "#b8d1e3"}" stroke-width="1.7"/>
 <path d="M${span - 4}-14v8m-4-4h8" stroke="#fff8db" stroke-width="1"/>
 </g>`).join("")}</g>`;
 })}</g>`;
}
function tree(i) {
  if (i === 3) return aluminumTree();
  const { name, colors, height, spread, rise, levels, sweep } = conifers[i];
  const potted = i === 4;
  return `<g data-tree-art="${name}">
 <path fill="#664633" d="M-3 0 ${-1.2} ${-height + 5}h2.4L3 0Z"/>
 <path d="M1 -2V${-height + 14}" stroke="#a47d57" stroke-width="1.2"/>
 ${repeat(levels, (k) => {
   const span = spread * (1 - k * .81 / levels);
   return `<g transform="translate(0 ${-12 - rise * k - (potted ? 15 : 0)})">
 ${bough(span, sweep, colors, name, k)}
 ${name === "balsam" ? `<path fill="${colors[1]}" d="M-7-4Q1-10 13-4Q4 2-9 3Z"/>` : ""}
 </g>`;
 })}
 <path fill="${colors[1]}" d="M-6 ${-height + 15} 0 ${-height} 6 ${-height + 15} 0 ${-height + 11}Z"/>
 ${potted ? '<path d="M-14-17H14L10 0H-10Z" fill="#a9553c"/><path d="M-12-15H0L-2-2H-9Z" fill="#ca7759"/><ellipse cy="-17" rx="15" ry="4" fill="#6e4231" stroke="#d29169" stroke-width="3"/>' : ""}
 </g>`;
}
const treeArt = conifers.map((_, i) => tree(i));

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
  if (i < treeArt.length) return treeArt[i];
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
