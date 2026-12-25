import { createButton } from "../components/button.js";
import { createNotification, setNotification } from "../components/notification.js";
import { createEmptyState } from "../components/empty-state.js";
import { createFormField, fieldControl } from "../components/form-field.js";
import { createSectionHead } from "../components/section-head.js";
import { createCartItem } from "../components/cart-item.js";
import { createCartSummary } from "../components/cart-summary.js";

export function createCartPage(actions) {
  const node = document.createElement("section");
  node.className = "view hidden";
  node.append(createSectionHead({
    title: "Корзина",
    subtitle: "Цены берутся из текущего каталога"
  }));

  const list = document.createElement("div");
  list.className = "cart-list";
  node.append(list);

  const card = document.createElement("div");
  card.className = "card";
  const idField = createFormField({ id: "cart-id", label: "ID товара в корзине", placeholder: "7", inputMode: "numeric", narrow: true });
  const row = document.createElement("div");
  row.className = "row";
  row.append(idField);
  row.append(createButton({ text: "+", variant: "ghost", onClick: actions.onPlus }));
  row.append(createButton({ text: "−", variant: "ghost", onClick: actions.onMinus }));
  row.append(createButton({ text: "Удалить", variant: "danger", onClick: actions.onRemove }));
  row.append(createButton({ text: "Очистить корзину", variant: "ghost", onClick: actions.onClear }));
  card.append(row);

  const note = createNotification();
  const success = createNotification();
  card.append(note, success);

  const summary = document.createElement("div");
  card.append(summary);
  node.append(card);

  const idInput = fieldControl(idField);

  function update(vm) {
    if (vm.state.positions === 0) {
      list.replaceChildren(createEmptyState({
        title: "Корзина пуста",
        note: "Добавьте товары из каталога"
      }));
    } else {
      const rows = vm.state.lines.map(function (line) {
        return createCartItem({
          line: line,
          onPlus: actions.onPlusItem,
          onMinus: actions.onMinusItem,
          onRemove: actions.onRemoveItem
        });
      });
      list.replaceChildren.apply(list, rows);
    }
    summary.replaceChildren(createCartSummary({
      positions: vm.state.positions,
      units: vm.state.units,
      total: vm.state.total,
      canCheckout: vm.canCheckout,
      hint: vm.hint,
      onCheckout: actions.onCheckout
    }));
  }

  return {
    node: node,
    update: update,
    readId: function () {
      return idInput.value;
    },
    notify: function (text, type) {
      setNotification(note, text, type);
    },
    notifySuccess: function (text) {
      setNotification(success, text, "success");
    },
    clearSuccess: function () {
      setNotification(success, "", "");
    }
  };
}