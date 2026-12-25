import { formatMoney } from "../format.js";
import { createButton } from "./button.js";
import { createStatusBadge } from "./status-badge.js";

export function createCartSummary(options) {
  const box = document.createElement("div");

  const totals = document.createElement("div");
  totals.className = "totals";
  totals.append(chip("Позиций", "Позиций: " + options.positions, false));
  totals.append(chip("Единиц", "Единиц: " + options.units, false));
  totals.append(chip("Сумма", "ИТОГО: " + formatMoney(options.total), true));
  box.append(totals);

  const badges = document.createElement("div");
  badges.className = "badge-row";
  if (options.hint) {
    badges.append(createStatusBadge({ text: options.hint, variant: options.canCheckout ? "success" : "warning" }));
  }
  box.append(badges);

  const actions = document.createElement("div");
  actions.className = "actions";
  actions.append(createButton({
    text: "Оформить заказ",
    variant: "primary",
    wide: true,
    onClick: options.onCheckout
  }));
  box.append(actions);
  return box;
}

function chip(label, value, accent) {
  const box = document.createElement("div");
  box.className = "total-chip" + (accent ? " total-chip--accent" : "");
  const name = document.createElement("span");
  name.textContent = label;
  const strong = document.createElement("strong");
  strong.textContent = value;
  box.append(name, strong);
  return box;
}