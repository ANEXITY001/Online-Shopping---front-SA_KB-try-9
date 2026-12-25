import { formatMoney, formatDate } from "../format.js";
import { createButton } from "./button.js";
import { createStatusBadge } from "./status-badge.js";

export function createOrderCard(options) {
  const order = options.order;
  const card = document.createElement("article");
  card.className = "card order-card";
  card.dataset.orderId = String(order.id);

  const head = document.createElement("div");
  head.className = "order-card__head";
  const title = document.createElement("h3");
  title.className = "order-card__title";
  title.textContent = "Заказ №" + order.id;
  const date = document.createElement("span");
  date.className = "order-card__date";
  date.textContent = formatDate(order.createdAt);
  head.append(title, date);
  card.append(head);

  const badges = document.createElement("div");
  badges.className = "badge-row";
  badges.append(createStatusBadge({ text: order.userEmail }));
  badges.append(createStatusBadge({ text: order.paymentMethod, variant: "info" }));
  badges.append(createStatusBadge({
    text: options.paid ? "Оплачен · DEMO_PAID" : "Не оплачен · DEMO_CREATED",
    variant: options.paid ? "success" : "warning"
  }));
  badges.append(createStatusBadge({ text: "Стадия: " + options.stage, variant: options.stageVariant }));
  card.append(badges);

  const lines = document.createElement("ul");
  lines.className = "order-lines";
  for (let i = 0; i < order.items.length; i++) {
    const item = order.items[i];
    const li = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = item.name + " × " + item.quantity;
    const sum = document.createElement("strong");
    sum.textContent = formatMoney(item.price * item.quantity);
    li.append(label, sum);
    lines.append(li);
  }
  card.append(lines);

  const foot = document.createElement("div");
  foot.className = "order-card__foot";
  const label = document.createElement("span");
  label.className = "text-muted";
  label.textContent = "Итого";
  const total = document.createElement("span");
  total.className = "order-card__total";
  total.textContent = formatMoney(order.total);
  foot.append(label, total);
  card.append(foot);

  if (!options.paid && options.onPay) {
    const actions = document.createElement("div");
    actions.className = "actions";
    actions.append(createButton({
      text: "Оплатить",
      variant: "primary",
      onClick: function () {
        options.onPay(order.id);
      }
    }));
    card.append(actions);
  }

  if (options.onStageChange) {
    const controls = document.createElement("div");
    controls.className = "stage-row";
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Стадия обработки заказа №" + order.id);
    for (let i = 0; i < options.stages.length; i++) {
      const option = document.createElement("option");
      option.value = options.stages[i];
      option.textContent = options.stages[i];
      select.append(option);
    }
    select.value = options.stage;
    controls.append(select);
    controls.append(createButton({
      text: "Применить стадию",
      variant: "primary",
      size: "sm",
      disabled: options.stage === "COMPLETED",
      onClick: function () {
        options.onStageChange(order.id, select.value);
      }
    }));
    card.append(controls);
  }
  return card;
}