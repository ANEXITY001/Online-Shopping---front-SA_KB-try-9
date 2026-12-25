import { createNotification, setNotification } from "../components/notification.js";
import { createEmptyState } from "../components/empty-state.js";
import { createSectionHead } from "../components/section-head.js";
import { createOrderCard } from "../components/order-card.js";

export function createOrdersPage(actions) {
  const node = document.createElement("section");
  node.className = "view hidden";
  node.append(createSectionHead({
    title: "История заказов",
    subtitle: "Снимки товаров и цен на момент оформления"
  }));

  const note = createNotification();
  node.append(note);

  const list = document.createElement("div");
  list.className = "order-list";
  node.append(list);

  function update(vm) {
    if (vm.items.length === 0) {
      list.replaceChildren(createEmptyState({
        title: "У вас пока нет заказов",
        note: "Оформите заказ из корзины"
      }));
      return;
    }
    const cards = vm.items.map(function (item) {
      return createOrderCard({
        order: item.order,
        paid: item.paid,
        stage: item.stage,
        stageVariant: item.stageVariant,
        onPay: actions.onPay
      });
    });
    list.replaceChildren.apply(list, cards);
  }

  return {
    node: node,
    update: update,
    notify: function (text, type) {
      setNotification(note, text, type);
    }
  };
}