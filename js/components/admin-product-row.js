import { formatMoney } from "../format.js";
import { createButton } from "./button.js";
import { createStatusBadge } from "./status-badge.js";
import { createCell } from "./data-table.js";

export function createAdminProductRow(options) {
  const product = options.product;
  const row = document.createElement("tr");
  row.dataset.productId = String(product.id);

  const id = createCell(String(product.id));
  id.className = "mono";
  row.append(id);
  row.append(createCell(product.name));
  row.append(createCell(product.category));
  row.append(createCell(formatMoney(product.price), true));
  row.append(createCell(createStatusBadge({
    text: product.isArchived ? "Архив" : "Активен",
    variant: product.isArchived ? "warning" : "success"
  })));

  const group = document.createElement("div");
  group.className = "actions-cell";
  group.append(createButton({
    text: "Выбрать",
    variant: "ghost",
    size: "sm",
    onClick: function () {
      options.onSelect(product.id);
    }
  }));
  group.append(createButton({
    text: product.isArchived ? "Вернуть" : "Архив",
    variant: "ghost",
    size: "sm",
    onClick: function () {
      options.onArchive(product.id);
    }
  }));
  group.append(createButton({
    text: "Удалить",
    variant: "danger",
    size: "sm",
    onClick: function () {
      options.onDelete(product.id);
    }
  }));
  row.append(createCell(group));
  return row;
}