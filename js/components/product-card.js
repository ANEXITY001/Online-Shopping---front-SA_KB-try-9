import { formatMoney } from "../format.js";
import { createButton } from "./button.js";
import { createStatusBadge } from "./status-badge.js";

export function createProductCard(options) {
  const product = options.product;
  const card = document.createElement("article");
  card.className = "card product-card";
  card.dataset.productId = String(product.id);

  const head = document.createElement("div");
  head.className = "product-card__head";
  head.append(createStatusBadge({ text: "ID " + product.id, variant: "id" }));
  head.append(createStatusBadge({ text: product.category }));
  if (product.isArchived) {
    head.append(createStatusBadge({ text: "Архив", variant: "warning" }));
  }
  card.append(head);

  const name = document.createElement("h3");
  name.className = "product-card__name";
  name.textContent = product.name;
  card.append(name);

  const price = document.createElement("p");
  price.className = "product-card__price";
  price.textContent = formatMoney(product.price);
  card.append(price);

  const actions = document.createElement("div");
  actions.className = "product-card__actions";
  actions.append(createButton({
    text: "Подробнее",
    variant: "ghost",
    size: "sm",
    onClick: function () {
      options.onSelect(product.id);
    }
  }));
  actions.append(createButton({
    text: "В корзину",
    variant: "primary",
    size: "sm",
    disabled: product.isArchived,
    onClick: function () {
      options.onAdd(product.id);
    }
  }));
  card.append(actions);
  return card;
}