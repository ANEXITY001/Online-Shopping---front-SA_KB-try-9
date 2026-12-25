import { createStatusBadge } from "./status-badge.js";

export function createBankAccountCard(options) {
  const card = document.createElement("article");
  card.className = "card bank-card bank-card--" + options.variant;

  const title = document.createElement("h4");
  title.textContent = options.title;
  card.append(title);

  const value = document.createElement("p");
  value.className = "bank-card__value";
  value.textContent = options.value;
  card.append(value);

  const note = document.createElement("p");
  note.className = "bank-card__note";
  note.textContent = options.note;
  card.append(note);

  if (options.badge) {
    const row = document.createElement("div");
    row.className = "badge-row";
    row.append(createStatusBadge({ text: options.badge, variant: options.variant === "debit" ? "success" : "warning" }));
    card.append(row);
  }

  if (options.meta && options.meta.length > 0) {
    const list = document.createElement("dl");
    list.className = "bank-card__meta";
    for (let i = 0; i < options.meta.length; i++) {
      const row = document.createElement("div");
      const dt = document.createElement("dt");
      dt.textContent = options.meta[i].label;
      const dd = document.createElement("dd");
      dd.textContent = options.meta[i].value;
      if (options.meta[i].warn) {
        dd.className = "warn";
      }
      row.append(dt, dd);
      list.append(row);
    }
    card.append(list);
  }
  return card;
}