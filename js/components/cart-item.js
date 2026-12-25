import { formatMoney } from "../format.js";
import { createButton } from "./button.js";
import { createStatusBadge } from "./status-badge.js";

export function createCartItem(options) {
  const line = options.line;
  const productId = line.product.id;

  const row = document.createElement("article");
  row.className = "card cart-item" + (line.product.isArchived ? " cart-item--blocked" : "");
  row.dataset.productId = String(productId);

  const head = document.createElement("div");
  head.className = "cart-item__head";
  head.append(createStatusBadge({ text: "ID " + productId, variant: "id" }));

  const name = document.createElement("span");
  name.className = "cart-item__name";
  name.textContent = line.product.name;
  head.append(name);

  const unit = document.createElement("span");
  unit.className = "cart-item__unit";
  unit.textContent = formatMoney(line.product.price) + " за шт.";
  head.append(unit);

  if (line.product.isArchived) {
    head.append(createStatusBadge({ text: "Недоступен · архив", variant: "warning" }));
  }
  row.append(head);

  const foot = document.createElement("div");
  foot.className = "cart-item__foot";

  const stepper = document.createElement("div");
  stepper.className = "stepper";
  stepper.append(createButton({
    text: "−",
    variant: "ghost",
    size: "sm",
    title: "Уменьшить количество",
    onClick: function () {
      options.onMinus(productId);
    }
  }));
  const value = document.createElement("span");
  value.className = "stepper__value";
  value.textContent = String(line.quantity);
  stepper.append(value);
  stepper.append(createButton({
    text: "+",
    variant: "ghost",
    size: "sm",
    title: "Увеличить количество",
    onClick: function () {
      options.onPlus(productId);
    }
  }));
  foot.append(stepper);

  const sum = document.createElement("span");
  sum.className = "cart-item__sum";
  sum.textContent = formatMoney(line.sum);
  foot.append(sum);

  foot.append(createButton({
    text: "Удалить",
    variant: "danger",
    size: "sm",
    onClick: function () {
      options.onRemove(productId);
    }
  }));
  row.append(foot);
  return row;
}