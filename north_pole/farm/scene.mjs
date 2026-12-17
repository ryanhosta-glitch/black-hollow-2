import { buildings, skies, qty } from "./engine.mjs";
export const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const time = (m) =>
  String(Math.floor(m / 60)).padStart(2, "0") +
  ":" +
  String(m % 60).padStart(2, "0");
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
import { icon, weather } from "./art.mjs";
import { itemArt, labels } from "./merchandise.mjs";
import { shot, people, perspective } from "./people.mjs";
const gradient = (name, colors, x = 0) =>
  `<linearGradient id="${name}" x2="${x}" y2="1">${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const pine = (x, y, k, id = "fir") =>
  `<use href="#${id}" transform="translate(${x} ${y}) scale(${k})"/>`;
function definitions(s, night, dusk) {
  const sky = night
    ? ["#142344", "#3a5074", "#c69a9b"]
    : dusk
      ? ["#7187b6", "#ffc4a0", "#fff2c5"]
      : s.forecast[0] === 0
        ? ["#72b9d7", "#c0e1e9", "#fff1cb"]
        : ["#8caec8", "#c3dbe5", "#ffecd5"];
  return `<defs>
 ${gradient("sky", sky)}${gradient("peak", ["#94b0c9", "#d8e3e9"], 0.7)}
 ${gradient("ridge", ["#6993ad", "#c4dbdd"])}
 ${gradient("firInk", ["#4c9985", "#185955", "#103941"], 0.75)}
 ${gradient("ice", ["#fffefa", "#ebf5ff", "#90b4ce"], 0.65)}
 ${gradient("snow", night ? ["#a6bacf", "#7090b2"] : ["#fffdf4", "#e3f1fb", "#bed6e7"])}
 ${gradient("timber", ["#bc7140", "#8f4526", "#54271e"], 0.24)}
 ${gradient("checkoutWood", ["#b37649", "#935733", "#5d3527"], 0.14)}
 ${gradient("paint", [s.look.paint, s.look.paint, "#552c25"], 0.7)}
 ${gradient("coat", [s.look.coat, s.look.coat, "#362431"], 0.8)}
 ${gradient("pane", ["#fff6ba", "#ffa441"])}
 <radialGradient id="sunshine"><stop stop-color="#fff5c4"/><stop offset="1" stop-color="#ffdda3" stop-opacity="0"/></radialGradient>
 <g id="fir"><ellipse rx="38" ry="5" fill="#406c8a" opacity=".2"/><path d="M-4 0l2-46h5l2 46" fill="#603e2c"/>
 ${many(
   5,
   (
     i,
   ) => `<g transform="translate(0 ${-7 - i * 19}) scale(${1 - i * 0.166} ${1 - i * 0.105})">
 <path fill="url(#firInk)" d="M0-55Q-18-17-44-9L-30-7l-4 5 19-3-3 4L0-4Q9 2 20-1l-3-4Q29-1 38-4l-6-5 13 1Q16-23 0-55"/>
 <path fill="#072f3c" opacity=".32" d="M0-55Q18-19 45-8L31-9l6 5-20-1 3 4-20-3 5-10-7 2 8-16Z"/>
 <path fill="url(#ice)" d="M0-55Q-16-25-41-12Q-33-6-24-13Q-19-8-10-15Q-6-10 1-15Q11-9 15-14Q24-8 29-12Q38-7 42-11Q13-30 0-55"/>
 <path fill="#fff" opacity=".86" d="M0-55Q-15-26-38-13L-20-19-21-15-6-24 2-20 6-25 19-19Z"/></g>`,
 )}
 </g>
 <g id="farFir"><path d="M0 0h-18l8-13h-5l8-15h-4L0-66l11 38H7l9 15h-5L18 0Z"/></g>
 <g id="window"><rect width="13" height="16" fill="url(#pane)" stroke="#623831" stroke-width="2"/><path d="M6 0v16M0 8h13" stroke="#8c4f35"/><path d="M-2 16h17" stroke="white" stroke-width="3"/></g>
 </defs>`;
}
function mountains(night, m) {
  const sun = night ? 846 : 240 + (m - 420) * 1.13,
    y = night ? 40 : 32 + Math.abs(720 - m) * 0.065;
  return `<path fill="url(#sky)" d="M0 0h1200v174H0z"/>
 ${night ? many(58, (i) => `<circle cx="${(i * 123) % 1200}" cy="${(i * 41) % 88}" r="1.2" fill="#fffced"/>`) : ""}
 <circle cx="${sun}" cy="${y}" r="102" fill="url(#sunshine)" opacity=".75"/><circle cx="${sun}" cy="${y}" r="23" fill="#fffbdc"/>
 <g fill="#fff8ee" opacity=".5"><path d="M110 66q28-4 39-14 15 4 28-4 28-7 45 6l88 12ZM515 45l41-5q24-16 53-2l76 7ZM647 68l32-8q39-18 79 1l70 7Z"/></g>
 ${[
   [195, 46, 210],
   [372, 75, 169],
   [550, 91, 142],
   [732, 72, 174],
   [929, 18, 222],
   [1105, 55, 179],
 ]
   .map(
     ([
       x,
       h,
       r,
     ]) => `<g transform="translate(${x} ${h}) scale(${r / 200} ${(170 - h) / 150})">
 <path fill="url(#peak)" d="M-203 150L-110 73-97 75-71 54-55 51-17 9 0 0 25 29 47 34 78 67 98 64 210 150Z"/>
 <path fill="url(#ridge)" d="M0 0L25 29 47 34 78 67 98 64 210 150H-14L15 91-9 108 8 56-5 59Z"/>
 <path fill="#fff8ec" d="M-113 76L-71 54-55 51-17 9 0 0 25 29 47 34 78 67 98 64 126 89 93 75 72 82 40 52 48 73 21 53 0 18-24 65-20 41-66 94-53 68-90 94Z"/>
 <path fill="#d2e4f3" d="M0 0L25 29 47 34 78 67 98 64 126 89 93 75 72 82 40 52 48 73 21 53 0 18Z"/></g>`,
   )
   .join("")}
 <path fill="#89abb9" d="M0 87Q387 142 602 135T1200 75V189H0Z"/>
 ${many(2, (j) => `<g fill="${j ? "#39696e" : "#618d95"}">${many(83, (i) => pine(i * 15, 159 + j * 15 - 30 * Math.cos(i / 13), 0.25 + j * 0.2 + ((i * 17) % 23) / 60, "farFir"))}</g>`)}
 <path fill="url(#snow)" d="M0 147Q307 126 533 159T1200 125V300H0Z"/>
 <g transform="translate(760 104) scale(.73)"><path fill="#9c4134" d="M0 9h67v50H0z"/><path fill="#622e2a" d="M67 9l29 21v29H67z"/><path fill="#414354" d="M-7 34L15 0H71L100 34Z"/><path fill="url(#ice)" d="M-9 29L12-5H73L102 29 74 16 61 29Z"/><path fill="#75332a" d="M23 59V34H47V59"/><path stroke="#ffeac8" stroke-width="2" fill="none" d="M23 34L47 59M23 59L47 34M23 59V34H47V59"/><use href="#window" x="76" y="35"/></g>
 ${many(15, (i) => pine(630 + i * 20, 160 + 6 * Math.sin(i), i === 7 || i === 8 || i === 9 ? 0.13 : 0.18 + ((i * 9) % 17) / 48))}
 <path fill="url(#snow)" d="M0 173Q225 131 550 168T1200 145V300H0Z"/>
 <path fill="#fffdf7" opacity=".85" d="M330 165Q604 207 1200 160V197Q645 179 330 165"/>
 ${[
   [-4, 232, 1.94],
   [57, 207, 1.39],
   [128, 185, 0.92],
   [191, 179, 0.62],
   [219, 178, 0.39],
   [1030, 166, 0.67],
   [1071, 188, 1.12],
   [1135, 210, 1.6],
   [1194, 218, 2],
 ]
   .map((a) => pine(...a))
   .join("")}`;
}
function site(b, i, l) {
  const glass = b.i === 6;
  return `<g transform="translate(${158 + i * 114} 115)">
 <ellipse cx="49" cy="85" rx="65" ry="8" fill="#497495" opacity=".21"/>
 <g opacity="${b.left ? 0.65 : 1}">
 ${l.style === "Cabin" ? '<path fill="#693b38" d="M15-12h11v26H15Z"/><path stroke="white" stroke-width="5" d="M13-12h15"/>' : ""}
 <path fill="${glass ? "#77b8ba" : "url(#paint)"}" d="M0 15H100V85H0Z"/>
 ${many(10, (j) => `<path d="M${j * 10} 31v53" stroke="#fff" opacity="${glass ? 0.66 : 0.15}" stroke-width="2"/>`)}
 <path fill="#422628" opacity=".52" d="M0 24h100v60H85V37H0Z"/>
 <path fill="#433635" d="M-8 30L10 0H85L108 31Z"/><path fill="url(#ice)" d="M-10 22L8-5H86L109 23Q90 30 80 24Q57 30 40 23Q23 28-10 22"/>
 <rect x="0" y="29" width="100" height="18" rx="4" fill="#253d39"/><text x="50" y="42" text-anchor="middle" font-size="10" font-weight="700" fill="#fff9db">${b.left ? "Building…" : buildings[b.i][0]}</text>
 <use href="#window" x="9" y="56"/><use href="#window" x="63" y="56"/>
 <rect x="31" y="51" width="24" height="34" fill="#512c21" stroke="#ffecc4" stroke-width="2"/>
 <circle cx="49" cy="69" r="2" fill="#ffcf78"/>
 ${b.i === 5 ? '<path d="M-4 48h94" stroke="#fbebcb" stroke-width="8"/><path d="M-4 48h94" stroke="#c64d41" stroke-dasharray="9 9" stroke-width="8"/>' : ""}</g></g>`;
}
export const managerAvatars = ["🧑🏽", "👩🏻", "👨🏿", "👩🏾", "🧑🏼"];
const managerSkinColors = ["#edb07c", "#ffdab4", "#74432e", "#af694b", "#f6c799"];
const managerSkin = (avatar) => managerSkinColors[managerAvatars.indexOf(avatar)] ?? managerSkinColors[0];

export function managerPreview(avatar, coat) {
  return '<svg viewBox="-32 -81 64 89" role="img" aria-label="Manager preview">' +
    manager(managerSkin(avatar), coat, false) + "</svg>";
}

function manager(skin, coat, reaching) {
  return `<g transform="translate(0 0)"><ellipse rx="28" ry="6" fill="#426785" opacity=".23"/>
 <path stroke="#31384a" stroke-width="11" stroke-linecap="round" d="M-7-17v14h-3m17-14v14h3"/>
 <path fill="${coat}" stroke="#422b36" stroke-opacity=".2" d="M-13-39Q-23-34-22-18L-16-17-17-11Q0-7 17-11L16-17${reaching ? " 13-39" : " 22-18Q23-34 13-39"}Z"/>
 <path stroke="#ffc569" stroke-width="2" stroke-dasharray="2 4" d="M0-28v16"/><circle cy="-49" r="18" fill="${skin}"/>
 <path d="M-7-49v2m14-2v2M-4-41q4 4 8 0" stroke="#392d2a" stroke-width="2.5" stroke-linecap="round" fill="none"/>
 <path fill="${coat}" d="M-19-54a19 18 0 0 1 38 0Z"/><circle cy="-72" r="6" fill="#fff3d1"/>
 <rect x="-20" y="-59" width="40" height="7" rx="3" fill="#fff5de"/><path stroke="#f9b040" stroke-width="7" stroke-linecap="round" d="M-13-35q14 5 26 0M-7-31v11"/>
</g>`;
}

function display(i, n, x, y, tall, moved, depth, cover, spacing, distance) {
  const scale = i === 1 ? 0.97 : i < 5 ? 1 : 0.83;
  const label = labels[i];
  const tree = i < 5;
  const pos = tree ? -4 : -19;
  const count = Math.min(n - Number(moved), tree ? 1 : 3);
  return `<g transform="translate(${x} ${y})" class="merchandise" data-product="${i}" data-count="${n}">
 <title>${label} · ${n} for sale</title>
 <g class="stock-art" transform="scale(${perspective(distance)})"><ellipse rx="54" ry="8" fill="#24446535"/>
 ${tree ? "" : '<path d="M-44-23h88L51-12H-51Z" fill="#f0b56b"/><path fill="url(#timber)" d="M-51-12H51V1H-51Z"/><path stroke="#ffdaa4" d="M-48-10h96"/>'}
 ${
   tree
     ? many(depth, (k) => {
         const r = depth - 1 - k,
           size = Math.max(0, Math.min(3, n - Number(moved) - 1 - 3 * r));
         if (!size) return "";
         const gap = Math.min(122, spacing / 3);
         return `<g class="tree-row" transform="translate(0 ${(-40 * (r + 1)) / perspective(distance)}) scale(${perspective(distance + 65 * (r + 1)) / perspective(distance)})">${many(size, (j) => `<g transform="translate(${(j - (size - 1) / 2) * gap} 0)"><ellipse rx="42" ry="8" fill="#20476644"/><use href="#stock${i}"/>${cover ? `<path d="M-25-28L0-47L25-28L10-30L4-26L-8-32Z" fill="white" opacity="${cover}"/>` : ""}</g>`)}</g>`;
       })
     : ""
 }
 ${many(count - 1, (j) => `<g transform="translate(${j ? 31 : -31} ${pos - 3}) scale(${tree ? 0.74 : 0.48})"><use href="#stock${i}"/></g>`)}
 ${count ? `<g transform="translate(0 ${pos}) scale(${scale} ${tall && tree ? scale * 1.13 : scale})"><use href="#stock${i}"/></g>` : ""}
 ${tree && count && cover ? `<path fill="white" opacity="${cover}" d="M-33-18L0-42L33-18L18-21L7-16L-4-23L-16-18Z"/>` : ""}
 ${moved ? `<g transform="translate(-33 -3) rotate(76) scale(.69)"><use href="#stock${i}"/></g>` : ""}
 </g><rect x="-56" y="0" width="112" height="24" rx="6" fill="#163d36" stroke="#faeccd" stroke-width="1.5"/>
 <text fill="#ffffef" y="16" font-size="13" font-weight="700" text-anchor="middle">${label}</text>
 <g transform="translate(34 -${(tree ? 72 : 65) * perspective(distance)})"><circle r="16" fill="#fbd886" stroke="#fffae9" stroke-width="2"/><text text-anchor="middle" y="5" fill="#563c22" font-size="14" font-weight="800">${n}</text></g></g>`;
}
export function scene(s, archive = false, compact = false) {
  const l = s.look,
    f = s.snapshot || s,
    w = s.forecast[0],
    m = s.minute,
    night = m > 1050 || m < 390,
    dusk = !night && (m < 485 || m > 945);
  const available = labels
    .map((name, i) => ({ name, i, n: qty(f, i) }))
    .filter((x) => x.n);
  const width = compact ? 600 : 1200;
  const playing = ["live", "closing", "event"].includes(s.phase);
  const rows = compact
    ? Math.ceil(available.length / 5)
    : Number(available.length > 0);
  const frame = shot(s),
    action = playing || s.departures?.length;
  const depth = Math.min(
    3,
    Math.max(
      0,
      ...available.filter((p) => p.i < 5).map((p) => Math.ceil((p.n - 1) / 3)),
    ),
  );
  const base = (compact ? 104 : 184) + depth * 42;
  const day = Math.min(1, Math.max(0, (m - s.start) / 180));
  const cover = w === 1 ? 0.18 + 0.82 * day : w === 4 ? 0 : w === 3 ? 0.75 : 0;
  const melt = w === 4 ? day : 0;
  const lineY = base + rows * 135 + (action ? (compact ? 328 : 356) : 130);
  const height = lineY + (action ? 57 : 40);
  const stock = available
    .map(({ i, n }, k) => {
      const col = compact ? k % 5 : k,
        row = compact ? Math.floor(k / 5) : 0;
      const count = compact
        ? Math.min(5, available.length - row * 5)
        : available.length;
      const spacing = Math.min(width / count - 2, 380);
      return display(
        i,
        n,
        width / 2 + (col - (count - 1) / 2) * spacing,
        base + 101 + row * 135,
        l.display === "Tall",
        s.mess?.some((t) => t.i === i),
        depth,
        cover,
        spacing,
        lineY - (base + 101 + row * 135),
      );
    })
    .join("");
  const inventory = available.map((p) => p.n + " " + p.name).join(", ");
  const pathColor =
    l.path === "Brick"
      ? "#cc987b"
      : l.path === "Gravel"
        ? "#bcb9ad"
        : "#b9d4e5";
  const zoom =
    !playing || s.still || frame.kind === "wide" || frame.kind === "sale"
      ? 1
      : compact
        ? 1.025
        : frame.job ? 1.38 : 1.23;
  const skin = managerSkin(l.skin);
  const used = new Set();
  const cast = people(
    s,
    width,
    lineY,
    {
      skin,
      draw: (reaching) => manager(skin, "url(#coat)", reaching),
    },
    frame,
    (b, x, y, span) => {
      if (used.has(b)) return "";
      used.add(b);
      return `<g transform="translate(${x} ${y - 30}) scale(${Math.min(1.35 * perspective(lineY - y + 30), span / 126)}) translate(-208 -200)">${site(b, 0, l)}</g>`;
    },
  );
  const illustration = `<svg class="panorama" viewBox="0 0 ${width} ${height}" data-zoom="${zoom}" role="img" aria-label="Black Hollow farm · ${f.sites.length} improvements · ${inventory || "Empty lot"} · ${s.queue.length} waiting">
 <g data-yard>
 ${definitions(s, night, dusk)}
 <defs>${available.map(({ i }) => `<g id="stock${i}">${itemArt(i)}</g>`).join("")}</defs>
 <rect width="${width}" height="${height}" fill="url(#snow)"/>
 <g transform="scale(${width / 1200})">
 ${mountains(night, m)}
 ${l.fence === "None" ? "" : many(28, (i) => `<path stroke="${l.fence === "Pine" ? "#9c6740" : "#254441"}" stroke-width="6" d="M${i * 45} 175h45m-45-11v31"/>`)}
 <g transform="translate(0 -24)">${f.sites
   .filter((b) => !used.has(b))
   .map(
     (b, i) =>
       `<g transform="translate(120 40) scale(.8)">${site(b, i, l)}</g>`,
   )
   .join("")}</g>
 <g transform="translate(1072 34) rotate(-2) scale(.86)">
 <ellipse cy="70" rx="129" ry="8" fill="#365476" opacity=".19"/>
 <path stroke="#563321" stroke-width="14" d="M-82 0v65M82 0v65"/><path stroke="#bb7441" stroke-width="4" d="M-85 0v65M79 0v65"/>
 <rect x="-116" width="232" height="51" rx="7" fill="#512d20"/><rect x="-116" width="232" height="46" rx="7" fill="url(#timber)"/>
 <rect x="-109" y="6" width="218" height="34" rx="3" fill="none" stroke="#e5ac72"/>
 <path fill="url(#ice)" d="M-119 6Q-117-12-76-5Q-58-12-26-6Q15-8 51-4Q116-13 119 5Q92 9 50 4Q28 10-7 5Q-65 9-119 6"/>
 <text y="30" font-size="${l.sign.length > 23 ? 13 : 15}" font-family="Fraunces,serif" font-weight="650" text-anchor="middle" fill="#fff4d6">${esc(l.sign)}</text></g>
 </g>
 ${
   melt
     ? `<g opacity="${melt}"><path fill="#9f996a" d="M0 ${base - depth * 42 + 50}q${width / 4} -80 ${width / 2} -30t${width / 2} 0V${height}H0Z"/>
 ${many(43, (k) => `<ellipse fill="${k % 4 ? "#ebf4f7" : "#79a3b4"}" cx="${(k * 173) % width}" cy="${height - ((k * 73) % (height - base))}" rx="${(1 - melt) * 90 + 34 + (k % 6) * 14}" ry="${(1 - melt) * 23 + 7 + (k % 4) * 4}"/>`)}</g>`
     : ""
 }
 <path fill="none" stroke="${melt ? "#cdb889" : "#abc5d7"}" stroke-width="65" opacity=".32" d="M${width * 0.18} ${base - depth * 42}Q${width * 0.7} ${base + 170} ${width * 0.5} ${height}"/>
 ${action ? `<path d="M0 ${lineY - 30}Q${width * .46} ${lineY - 126} ${width} ${lineY - 38}V${height}H0Z" fill="#a0bacd" opacity=".20"/>
 ${many(24, (k) => `<path d="M${(k * 97) % width} ${lineY - 27 + (k * 11) % 49}q9-4 19-2" stroke="${k % 2 ? "#fdfcfa" : "#698da8"}" stroke-width="2" opacity=".27" fill="none"/>`)}` : ""}
 <g transform="translate(0 ${lineY})">
 <path fill="${pathColor}" d="M0-57Q${width / 2}-78 ${width}-53v69H0Z"/>
 <path fill="#fff" opacity=".52" d="M0-42Q${width / 2}-60 ${width}-48V4Q${width / 2}-7 0 12Z"/>
 ${many(30, (i) => `<ellipse fill="#617d8d" opacity=".18" cx="${(i * 127) % width}" cy="${-44 + ((i * 29) % 47)}" rx="${3 + (i % 9)}" ry="2"/>`)}
 <path fill="url(#snow)" d="M0 13Q${width / 2}-2 ${width} 14V${height - lineY}H0Z"/>
 </g>
 ${night ? `<rect width="${width}" height="${height}" fill="#0c2048" opacity=".28"/>` : ""}
 ${!compact && available.length ? `${pine(0, base + 120, 1.35)}${pine(width, base + 127, 1.52)}` : ""}
 ${cover ? many(12, (k) => `<ellipse fill="#fff" cx="${(k * width) / 11}" cy="${height}" rx="82" ry="${cover * (26 + (k % 4) * 9)}"/>`) : ""}
 ${stock}
 ${l.garden === "None" ? "" : many(width / 120, (i) => `<text x="${i * 120 + 81}" y="${lineY - 40}" font-size="21">${l.garden === "Holly" ? "🌿" : "🌷"}</text>`)}
 </g><g data-cast>${cast}</g><g data-atmosphere>
 ${l.decor === "None" ? "" : many(Math.ceil(width / 39), (i) => `<circle cx="${i * 39}" cy="${6 + 20 * Math.abs(Math.sin(i * 0.4))}" r="5" fill="${i % 2 && l.decor === "Berry lights" ? "#d64034" : "#ffeb89"}"/>`)}
 ${[1, 2, 3].includes(w) ? many(78, (i) => `<circle class="flake" style="--drift:${height + 25}px;animation-delay:calc(var(--elapsed, 0s) - ${i * 0.37}s);animation-duration:${w === 2 ? 1 : 6}s" cx="${(i * 137) % width}" cy="-15" r="${0.9 + (i % 3)}" fill="white"/>`) : ""}</g></svg>`;
  return (
    (archive
      ? illustration
          .replaceAll('id="', 'id="archive-')
          .replaceAll("url(#", "url(#archive-")
          .replaceAll('href="#', 'href="#archive-')
      : illustration) +
    `<div class="clock">${icon("clock")} ${time(m)} <span>${s.phase === "plan" ? "Morning" : s.phase === "live" ? "Open" : s.phase === "event" ? "Emergency" : "Closed"}</span> ${weather(w)} ${skies[w]}</div>`
  );
}
