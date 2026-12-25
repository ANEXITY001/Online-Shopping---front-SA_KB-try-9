import { createStatusBadge } from "./status-badge.js";
import { createCell } from "./data-table.js";

export function createRatingRow(item) {
  const row = document.createElement("tr");
  row.append(createCell(createStatusBadge({ text: "ID " + item.productId, variant: "id" })));
  row.append(createCell(item.name));
  row.append(createCell(item.quantity + " шт.", true));
  return row;
}