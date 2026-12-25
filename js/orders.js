import { PAYMENT_METHODS, ORDER_CREATED } from "./constants.js";
import { isNameValid, isAddressValid } from "./validators.js";
import * as store from "./store.js";
import { getCartState } from "./cart.js";

export function nextOrderId() {
  let orders = store.getOrders();
  let maxId = 0;
  for (let i = 0; i < orders.length; i++) {
    if (orders[i].id > maxId) {
      maxId = orders[i].id;
    }
  }
  return maxId + 1;
}

export function getProfileOrders() {
  let profile = store.getProfile();
  let orders = store.getOrders();
  let list = [];
  if (profile === null) {
    return list;
  }
  for (let i = orders.length - 1; i >= 0; i--) {
    if (orders[i].userEmail === profile.email) {
      list.push(orders[i]);
    }
  }
  return list;
}

export function countProfileOrders() {
  return getProfileOrders().length;
}

export function createOrder(recipient, address, paymentMethod) {
  let profile = store.getProfile();
  if (!store.isLoggedIn() || profile === null) {
    return { ok: false, message: "Сначала войдите в личный кабинет" };
  }
  let state = getCartState();
  if (state.positions === 0) {
    return { ok: false, message: "Добавьте товары в корзину" };
  }
  if (!isNameValid(recipient)) {
    return { ok: false, message: "Имя получателя: минимум 2 символа" };
  }
  if (!isAddressValid(address)) {
    return { ok: false, message: "Адрес доставки: минимум 5 символов" };
  }
  if (paymentMethod === null || PAYMENT_METHODS.indexOf(paymentMethod) === -1) {
    return { ok: false, message: "Выберите способ оплаты" };
  }
  if (state.blocked) {
    return { ok: false, message: "В корзине есть недоступный товар. Удалите позицию или восстановите товар" };
  }

  let items = [];
  for (let i = 0; i < state.lines.length; i++) {
    let line = state.lines[i];
    items.push({
      productId: line.product.id,
      name: line.product.name,
      price: line.product.price,
      quantity: line.quantity
    });
  }

  let order = {
    id: nextOrderId(),
    createdAt: new Date().toISOString(),
    userEmail: profile.email,
    items: items,
    total: state.total,
    paymentMethod: paymentMethod,
    status: ORDER_CREATED
  };

  if (!store.commitOrders(store.getOrders().concat([order]))) {
    return { ok: false, message: "Не удалось сохранить заказ. Корзина не очищена" };
  }
  return { ok: true, message: "Заказ №" + order.id + ". Учебный заказ создан. Оплата не выполнялась", order: order };
}