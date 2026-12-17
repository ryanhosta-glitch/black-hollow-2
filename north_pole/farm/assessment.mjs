import { money, date } from "./engine.mjs";
import { esc } from "./scene.mjs";
export const tips = {
  Multiplication:
    "Change the price to cents, multiply by the number of items, then move the decimal back two places.",
  "Inventory reconciliation":
    "Add what arrived and subtract what was sold or removed. The answer is a count.",
  "Employee wages":
    "Multiply the hourly wage by the minutes worked and divide by 60.",
  Addition:
    "Line up decimal points. Add cents first and carry each 100 cents as one dollar.",
  "Sales tax":
    "Town tax is 6.25% of sales before tax. Multiply by 0.0625. Round to the nearest cent. If the third decimal digit is 5 or more, round up.",
  "Pay sales tax":
    "The drawer includes the tax paid by shoppers. Subtract the town’s share once. The rest belongs to the farm.",
  Commission:
    "Multiply sales before tax by 0.05 to find your 5% commission. Round to the nearest cent. Half a cent rounds up.",
  "Pay commission":
    "Subtract the commission from farm cash. That same amount goes into your earnings.",
  Percentages:
    "Multiply the price by the percent number and divide by 100. Round to the nearest cent, half up.",
  Subtraction:
    "Subtract all costs from income. Use a minus sign if costs are higher.",
  Reconciliation:
    "Start with yesterday’s cash. Add money received, then subtract cash paid. Stock costs are paid when ordered.",
};
const accuracy = (a) =>
  a.length
    ? Math.round(
        (100 * a.filter((p) => p.answers[0] === p.value).length) / a.length,
      ) + "%"
    : "—";
export function report(s) {
  return (
    "<h2>Math skills · " +
    esc(s.look.name) +
    "</h2><p>First answers only. Sales and earnings do not affect these scores.</p><table><tr><th>Skill</th><th>Problems</th><th>First try</th><th>Days 1–15</th><th>16–31</th></tr>" +
    Object.keys(tips)
      .map((k) => {
        const a = s.math.filter((p) => p.skill === k);
        return (
          "<tr><td>" +
          k +
          "</td><td>" +
          a.length +
          "</td><td>" +
          accuracy(a) +
          "</td><td>" +
          accuracy(a.filter((p) => p.day <= 15)) +
          "</td><td>" +
          accuracy(a.filter((p) => p.day > 15)) +
          "</td></tr>"
        );
      })
      .join("") +
    "</table>" +
    s.math
      .map(
        (p) =>
          "<p>" +
          date(p.day) +
          " · " +
          esc(p.skill) +
          " · " +
          esc(p.q) +
          " → " +
          p.answers.map(p.skill === "Inventory reconciliation" ? (v) => v / 100 : money).join(" → ") +
          (p.ok ? " ✓" : " · retry") +
          "</p>",
      )
      .join("")
  );
}
export function csv(s) {
  const quote = (v) =>
    '"' +
    String(v)
      .replace(/^[=+@\-]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  return [
    "Day,Skill,Problem,Expected cents,First cents,Correct first,All attempts cents,Complete,Expected items,First items,All attempted item counts",
    ...s.math.map((p) => {
      const items = p.skill === "Inventory reconciliation";
      return [
        p.day,
        quote(p.skill),
        quote(p.q),
        items ? "" : p.value,
        items ? "" : p.answers[0],
        p.answers[0] === p.value,
        items ? "" : quote(p.answers.join(" / ")),
        p.ok,
        items ? p.value / 100 : "",
        items && p.answers.length ? p.answers[0] / 100 : "",
        items ? quote(p.answers.map((v) => v / 100).join(" / ")) : "",
      ].join(",");
    }),
  ].join("\r\n");
}
