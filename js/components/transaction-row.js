import { formatMoney, formatDate } from "../format.js";
import { createStatusBadge } from "./status-badge.js";
import { createCell } from "./data-table.js";

export function createTransactionRow(transaction) {
  const row = document.createElement("tr");
  const isPayment = transaction.type === "PAYMENT_DEBIT" || transaction.type === "PAYMENT_CREDIT";
  row.append(createCell(String(transaction.id)));
  row.append(createCell(formatDate(transaction.createdAt)));
  row.append(createCell(createStatusBadge({ text: transaction.type, variant: isPayment ? "success" : "info" })));
  row.append(createCell(formatMoney(transaction.amount), true));
  row.append(createCell(formatMoney(transaction.interest), true));
  row.append(createCell(transaction.orderId === null ? "—" : "№" + transaction.orderId));
  row.append(createCell(formatMoney(transaction.debitAfter), true));
  row.append(createCell(formatMoney(transaction.debtAfter), true));
  return row;
}