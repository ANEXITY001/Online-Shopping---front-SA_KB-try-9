import { NEXT_STAGE } from "./constants.js";
import * as store from "./store.js";
import { isOrderPaid } from "./bank.js";

export function toggleAdminMode() {
  if (!store.isLoggedIn() || store.getProfile() === null) {
    return { ok: false, message: "Сначала войдите в личный кабинет", isAdmin: false };
  }
  let next = !store.isAdmin();
  store.setAdmin(next);
  return { ok: true, message: "", isAdmin: next };
}

export function getAdminOrders(paymentFilter, stageFilter) {
  let orders = store.getOrders();
  let items = [];
  for (let i = orders.length - 1; i >= 0; i--) {
    let order = orders[i];
    let paid = isOrderPaid(order.id);
    let stage = store.getStage(order.id);
    if (paymentFilter === "PAID" && !paid) {
      continue;
    }
    if (paymentFilter === "UNPAID" && paid) {
      continue;
    }
    if (stageFilter !== "ALL" && stage !== stageFilter) {
      continue;
    }
    items.push({ order: order, paid: paid, stage: stage });
  }
  return items;
}

export function changeStage(orderId, target) {
  if (!store.isAdmin()) {
    return { ok: false, message: "Включите режим администратора" };
  }
  if (store.findOrderById(orderId) === null) {
    return { ok: false, message: "Заказ не найден" };
  }
  let current = store.getStage(orderId);
  if (target === current) {
    return { ok: false, message: "Стадия не изменилась" };
  }
  if (current === "COMPLETED") {
    return { ok: false, message: "Заказ завершён, обратные переходы запрещены" };
  }
  if (NEXT_STAGE[current] !== target) {
    return { ok: false, message: "Переход запрещён: только вперёд на один шаг" };
  }
  if (target === "PROCESSING" && !isOrderPaid(orderId)) {
    return { ok: false, message: "Заказ не оплачен, обработка недоступна" };
  }
  let list = [];
  let stages = store.getStages();
  let found = false;
  for (let i = 0; i < stages.length; i++) {
    if (stages[i].orderId === orderId) {
      list.push({ orderId: orderId, fulfillmentStatus: target });
      found = true;
    } else {
      list.push({ orderId: stages[i].orderId, fulfillmentStatus: stages[i].fulfillmentStatus });
    }
  }
  if (!found) {
    list.push({ orderId: orderId, fulfillmentStatus: target });
  }
  if (!store.commitStages(list)) {
    return { ok: false, message: "Не удалось сохранить стадию" };
  }
  return { ok: true, message: "Стадия обновлена: " + target };
}