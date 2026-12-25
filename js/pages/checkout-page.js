import { createButton } from "../components/button.js";
import { createNotification, setNotification } from "../components/notification.js";
import { createFormField, fieldControl, setFieldError } from "../components/form-field.js";
import { createSectionHead } from "../components/section-head.js";
import { formatMoney } from "../format.js";

export function createCheckoutPage(actions) {
  const node = document.createElement("section");
  node.className = "view hidden";
  node.append(createSectionHead({
    title: "Оформление заказа",
    subtitle: "Заказ создаётся без списания средств"
  }));

  const grid = document.createElement("div");
  grid.className = "checkout-grid";

  const summary = document.createElement("div");
  summary.className = "card summary";
  grid.append(summary);

  const form = document.createElement("form");
  form.className = "card form";
  form.noValidate = true;

  const recipientField = createFormField({ id: "co-recipient", label: "Имя получателя", placeholder: "Алексей" });
  const addressField = createFormField({ id: "co-address", label: "Адрес доставки", placeholder: "Учебная, 10" });
  form.append(recipientField, addressField);

  const paymentBox = document.createElement("fieldset");
  paymentBox.className = "field";
  const legend = document.createElement("legend");
  legend.textContent = "Способ оплаты";
  paymentBox.append(legend);
  const paymentRow = document.createElement("div");
  paymentRow.className = "payment-row";
  const radios = [];
  ["Debit", "Credit"].forEach(function (method, index) {
    const label = document.createElement("label");
    label.className = "radio";
    const input = document.createElement("input");
    input.type = "radio";
    input.name = "payment";
    input.value = method;
    input.id = "co-payment-" + index;
    label.append(input, document.createTextNode(" " + method));
    paymentRow.append(label);
    radios.push(input);
  });
  paymentBox.append(paymentRow);
  form.append(paymentBox);

  const note = createNotification();
  form.append(note);

  const buttons = document.createElement("div");
  buttons.className = "actions";
  buttons.append(createButton({ text: "Подтвердить заказ", variant: "primary", type: "submit" }));
  buttons.append(createButton({ text: "Назад в корзину", variant: "ghost", onClick: actions.onBack }));
  form.append(buttons);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    actions.onSubmit();
  });

  grid.append(form);
  node.append(grid);

  const recipientInput = fieldControl(recipientField);
  const addressInput = fieldControl(addressField);

  function update(vm) {
    const title = document.createElement("h3");
    title.textContent = "Состав заказа";
    const parts = [title];
    for (let i = 0; i < vm.state.lines.length; i++) {
      const line = vm.state.lines[i];
      const row = document.createElement("div");
      row.className = "summary__line";
      const label = document.createElement("span");
      label.textContent = line.product.name + " × " + line.quantity + (line.product.isArchived ? " · недоступен" : "");
      const sum = document.createElement("strong");
      sum.textContent = formatMoney(line.sum);
      row.append(label, sum);
      parts.push(row);
    }
    const total = document.createElement("div");
    total.className = "summary__total";
    const totalLabel = document.createElement("span");
    totalLabel.textContent = "Итого";
    const totalValue = document.createElement("span");
    totalValue.textContent = formatMoney(vm.state.total);
    total.append(totalLabel, totalValue);
    parts.push(total);
    summary.replaceChildren.apply(summary, parts);
  }

  return {
    node: node,
    update: update,
    prefill: function (name) {
      recipientInput.value = name;
    },
    readForm: function () {
      let payment = null;
      for (let i = 0; i < radios.length; i++) {
        if (radios[i].checked) {
          payment = radios[i].value;
        }
      }
      return { recipient: recipientInput.value, address: addressInput.value, payment: payment };
    },
    clearPayment: function () {
      for (let i = 0; i < radios.length; i++) {
        radios[i].checked = false;
      }
    },
    setErrors: function (errors) {
      setFieldError(recipientField, errors.recipient);
      setFieldError(addressField, errors.address);
      setFieldError(paymentBox, errors.payment);
    },
    notify: function (text, type) {
      setNotification(note, text, type);
    }
  };
}