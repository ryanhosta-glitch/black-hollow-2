// Shared line drawings use the foreground colour of their control.
const strokes = {
  Morning:
    "M3 17h18M6 21h12M7 17a5 5 0 0 1 10 0M12 3v5M4 8l2 2m14-2-2 2M2 13h2m16 0h2",
  Market:
    "M3 10l2-6h14l2 6q-2 4-6 1-3 3-6 0-4 3-6-1ZM5 13v7h14v-7M10 20v-5h4v5",
  Team: "M15 21v-2a6 6 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M16 4q6 3 0 7m1 3q5 1 4 7",
  Build: "M3 20l10-10-2-2-2 1-3-3 3-3q6-2 11 5l-3 3-2-1 1 2-10 10z",
  Advertise: "M3 9h5l11-5v16L8 15H3zM8 9v6l2 6H6l-2-6M22 10v4",
  Design:
    "M12 3a9 9 0 1 0 0 18q3 0 2-3t3-3c7 0 4-12-5-12ZM7 13h.2M9 8h.2M14 7h.2M17 10h.2",
  Reports: "M3 3v18h18M8 16v-5m5 5V6m5 10v-3",
  "Open farm": "M3 8h18v12H3zM7 8l5-5 5 5M8 14h8m-3-3 3 3-3 3",
  book: "M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14",
  files: "M4 3h12l4 4v14H4zM8 3v6h8V3M8 21v-7h8v7",
  sound: "M3 9h4l5-5v16l-5-5H3zm13 0q3 3 0 6m3-9q6 6 0 12",
  mute: "M3 9h4l5-5v16l-5-5H3zm13 0 6 6m0-6-6 6",
  motion: "M2 7h8m-6 5h4m-7 5h9m3-13v16l9-8z",
  calendar: "M3 5h18v16H3zM7 3v5m10-5v5M3 11h18M8 15h1m4 0h1",
  wallet: "M20 8H5a2 2 0 0 1 0-4h12v4M3 6v12q0 2 2 2h15V8M21 12h-6v4h6z",
  coins:
    "M15 6a6 3 0 1 1-12 0 6 3 0 1 1 12 0ZM3 6v9q0 3 6 3M3 11q1 3 6 2M15 6v3m6 6a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z",
  star: "M12 2l3 6.5 7 .9-5.2 5 .9 7L12 18l-6 3.4 1.2-7-5.2-5 7-.9Z",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2",
  news: "M5 7H2v12q0 2 2 2h15q2 0 2-2V3H6v15q0 3-2 3M10 7h7m-7 5h7m-7 5h4",
  trophy:
    "M7 3h10v6a5 5 0 0 1-10 0zM7 5H2q0 7 6 6m9-6h5q0 7-6 6m-4 3v6m-5 1h10",
  pine: "M12 2l-6 8h3l-5 7h16l-5-7h3zM12 17v5",
};
export function icon(key) {
  const d = strokes[key];
  return typeof d === "string"
    ? `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
    : "";
}
export function weather(i) {
  const sun =
    '<g fill="#ffb838" stroke="#eda225" stroke-width="2.4" stroke-linecap="round"><circle cx="20" cy="20" r="9"/>' +
    Array.from(
      { length: 8 },
      (_, n) => `<path transform="rotate(${n * 45} 20 20)" d="M20 3v3"/>`,
    ).join("") +
    "</g>";
  const cloud =
    '<path d="M9 29a7 7 0 1 1 1-14 10 10 0 0 1 19 3 6 6 0 1 1 1 11Z" fill="#d2e4ee" stroke="#7096ac" stroke-width="1.4"/>';
  return `<svg class="weather" viewBox="0 0 40 40" aria-hidden="true">${[sun, cloud + '<path d="M12 32l-1 3m9-3-1 3m9-3-1 3" stroke="#4283b4" stroke-width="3" stroke-linecap="round"/>', '<path d="M4 14h18a5 5 0 1 0-5-5M2 21h29a4 4 0 1 0-4-4M7 28h14a4 4 0 1 1-4 4" fill="none" stroke="#548895" stroke-width="3" stroke-linecap="round"/>', '<g stroke="#4082ac" fill="none" stroke-width="2.4" stroke-linecap="round">' + [0, 60, 120, 180, 240, 300].map((n) => `<path transform="rotate(${n} 20 20)" d="M20 20V3m-5 4 5 5 5-5"/>`).join("") + "</g>", '<g transform="translate(10) scale(.7)">' + sun + '</g><g transform="translate(0 5)">' + cloud + "</g>"][i]}</svg>`;
}
// A shopper keeps the same colours as the line moves.
export function shopper(name) {
  return Array.from(name).reduce(
    (id, letter) => (id * 31 + letter.codePointAt(0)) % 7,
    0,
  );
}
export function palette(i) {
  const skin = [
    "#f5b98d",
    "#ba7249",
    "#774333",
    "#f4ad74",
    "#c37f52",
    "#905337",
    "#f6c295",
    "#f0bc88",
  ][i];
  const cap = [
    "#b43939",
    "#236764",
    "#e7a039",
    "#5f5486",
    "#127777",
    "#9c5035",
    "#426a96",
    "#ac3430",
  ][i];
  return { skin, cap };
}
export function portrait(i) {
  const { skin, cap } = palette(i);
  return `<svg class="portrait" viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="35" fill="#e7d8af"/><path fill="#214d44" d="M9 59Q36 30 63 59A35 35 0 0 1 9 59"/><path fill="${i === 7 ? "#ede6d9" : "#462e27"}" d="M14 36a22 22 0 0 1 44 0v16H14Z"/><rect x="18" y="19" width="36" height="37" rx="16" fill="${skin}"/><path d="M29 36v2m14-2v2" stroke="#382323" stroke-width="3" stroke-linecap="round"/><path fill="${cap}" d="M15 29Q15 9 36 9T57 29Z"/><circle cx="36" cy="9" r="6" fill="${cap}"/><rect x="13" y="23" width="46" height="9" rx="4" fill="${cap}"/><path stroke="#fff" opacity=".4" d="M16 26h40"/>${i === 7 ? '<path fill="#fffdf0" d="M17 38Q25 49 36 41Q48 49 55 38Q55 60 36 65Q17 60 17 38"/><path d="M22 37a6 5 0 1 0 12 0 6 5 0 1 0-12 0m12 0h4a6 5 0 1 0 12 0 6 5 0 1 0-12 0" fill="none" stroke="#623d29" stroke-width="1.5"/>' : ""}<path d="M31 46q5 5 10 0" stroke="#6b3629" stroke-linecap="round" fill="none" stroke-width="2"/></svg>`;
}
export function product(i) {
  const green = ["#216549", "#1d534c", "#447489", "#97a4ba", "#488745"][i];
  const tree =
    `<path stroke="#815034" stroke-width="5" d="M28 47V27"/>` +
    [0, 1, 2]
      .map(
        (n) =>
          `<g transform="translate(28 ${42 - n * 10}) scale(${1 - n * 0.18} 1)"><path d="M0-18L-18 0Q0 5 18 0Z" fill="${green}"/><path d="M0-18L18 0Q11 2 0 2Z" fill="#102b32" opacity=".29"/><path d="M0-18L-16-1-6-5Z" fill="white" opacity=".28"/></g>`,
      )
      .join("") +
    (i === 4
      ? '<path d="M18 40h20l-3 10H21Z" fill="#c16a41"/>'
      : i === 3
        ? '<circle cx="21" cy="28" r="3" fill="#bd4033"/><circle cx="34" cy="36" r="3" fill="#e4a233"/>'
        : "");
  const objects = [
    '<path d="M12 32L6 44h44l-6-12Z" fill="#903e2a"/><path fill="#ce5a38" d="M13 22h30l-5 20H18Z"/><ellipse cx="28" cy="22" rx="15" ry="5" fill="#782e1e"/><rect x="23" y="8" width="10" height="16" fill="#945e37"/>',
    '<path fill="#266c48" d="M27 31Q-2 32 6 10Q26 10 27 31M30 31Q29 5 50 8Q53 29 30 31M29 32Q35 48 50 45Q47 30 29 32M25 33Q6 28 5 45Q24 48 25 33"/><g fill="#c54132"><circle cx="23" cy="27" r="5"/><circle cx="33" cy="26" r="5"/><circle cx="28" cy="35" r="5"/></g>',
    '<g transform="rotate(25 28 28)"><ellipse cx="28" cy="28" rx="14" ry="21" fill="#734127"/><path d="M17 17l11 6 11-6M14 25l14 6 14-6M15 33l13 6 13-6" stroke="#c08348" fill="none" stroke-width="4"/></g>',
    '<circle cx="41" cy="32" r="9" stroke="#a63623" stroke-width="5" fill="none"/><path fill="#bd4632" d="M10 20h31v17q0 9-9 9H19q-9 0-9-9Z"/><ellipse cx="25.5" cy="20" rx="15" ry="4" fill="#663d26" stroke="#fff"/><path d="M16 25v14M21 13q-5-4 0-8m8 8q-5-4 0-8" fill="none" stroke="white" stroke-width="3" opacity=".7"/>',
  ];
  return `<svg class="product" viewBox="0 0 56 56" aria-hidden="true"><ellipse cx="28" cy="48" rx="21" ry="3" fill="#183f4326"/>${i < 5 ? tree : objects[i - 5]}</svg>`;
}
