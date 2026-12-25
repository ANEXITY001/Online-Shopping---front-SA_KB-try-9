import { createButton } from "../components/button.js";
import { createNotification, setNotification } from "../components/notification.js";
import { createEmptyState } from "../components/empty-state.js";
import { createFormField, fieldControl } from "../components/form-field.js";
import { createSectionHead } from "../components/section-head.js";
import { createBankAccountCard } from "../components/bank-account-card.js";
import { createDataTable } from "../components/data-table.js";
import { createTransactionRow } from "../components/transaction-row.js";

const OPERATIONS = [
  { key: "topUp", id: "bank-topup", title: "Пополнить Debit", button: "Пополнить", placeholder: "5000" },
  { key: "creditToDebit", id: "bank-c2d", title: "Credit → Debit", button: "Перевести", placeholder: "2000" },
  { key: "debitToCredit", id: "bank-d2c", title: "Debit → Credit", button: "Погасить", placeholder: "1000" }
];

export function createBankPage(actions) {
  const node = document.createElement("section");
  node.className = "view hidden";
  node.append(createSectionHead({
    title: "Банк",
    subtitle: "Учебные счета: реальных списаний нет"
  }));

  const cards = document.createElement("div");
  cards.className = "bank-cards";
  node.append(cards);

  const ops = document.createElement("div");
  ops.className = "bank-ops";
  const inputs = {};
  const notes = {};

  OPERATIONS.forEach(function (operation) {
    const card = document.createElement("div");
    card.className = "card bank-op";
    const title = document.createElement("h4");
    title.textContent = operation.title;
    card.append(title);

    const form = document.createElement("form");
    form.className = "form";
    form.noValidate = true;
    const field = createFormField({
      id: operation.id,
      label: "Сумма, ₽",
      placeholder: operation.placeholder,
      inputMode: "numeric"
    });
    form.append(field);
    form.append(createButton({ text: operation.button, variant: "primary", type: "submit", wide: true }));
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      actions.onOperation(operation.key);
    });
    card.append(form);

    const note = createNotification();
    card.append(note);
    ops.append(card);
    inputs[operation.key] = fieldControl(field);
    notes[operation.key] = note;
  });
  node.append(ops);

  const historyTitle = document.createElement("h3");
  historyTitle.textContent = "История операций";
  node.append(historyTitle);

  const history = document.createElement("div");
  node.append(history);

  function update(vm) {
    cards.replaceChildren.apply(cards, vm.accounts.map(createBankAccountCard));

    if (vm.transactions.length === 0) {
      history.replaceChildren(createEmptyState({
        title: "Операций пока нет",
        note: "Пополните счёт или оплатите заказ"
      }));
      return;
    }
    const rows = [];
    for (let i = vm.transactions.length - 1; i >= 0; i--) {
      rows.push(createTransactionRow(vm.transactions[i]));
    }
    history.replaceChildren(createDataTable({
      columns: [
        { label: "№" },
        { label: "Дата" },
        { label: "Тип" },
        { label: "Сумма", numeric: true },
        { label: "Проценты", numeric: true },
        { label: "Заказ" },
        { label: "Debit после", numeric: true },
        { label: "Долг после", numeric: true }
      ],
      rows: rows
    }));
  }

  return {
    node: node,
    update: update,
    readAmount: function (key) {
      return inputs[key].value;
    },
    clearAmount: function (key) {
      inputs[key].value = "";
    },
    notify: function (key, text, type) {
      setNotification(notes[key], text, type);
    }
  };
}