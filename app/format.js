// DealHunt formatting: money, discount maths and dates. One job only —
// turning deal numbers into the strings the pages show.

export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => d.was - d.price;

export const day = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }) + " UTC";

export const VERDICTS = {
  "new-low": { label: "NEW LOW", hint: "Cheapest ever seen" },
  strong: { label: "STRONG PRICE", hint: "A real cut, worth buying" },
  routine: { label: "ROUTINE SALE", hint: "Small or ordinary cut" },
};
