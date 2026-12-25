import { isQuantity } from "./validators.js";
import * as store from "./store.js";

export function getCartState() {
  let cart = store.getCart();
  let lines = [];
  let units = 0;
  let total = 0;
  let blocked = false;
  for (let i = 0; i < cart.length; i++) {
    let product = store.findProductById(cart[i].productId);
    let quantity = cart[i].quantity;
    if (product === null || !isQuantity(quantity)) {
      blocked = true;
      continue;
    }
    let sum = product.price * quantity;
    lines.push({ product: product, quantity: quantity, sum: sum });
    units += quantity;
    total += sum;
    if (product.isArchived) {
      blocked = true;
    }
  }
  return { lines: lines, positions: cart.length, units: units, total: total, blocked: blocked };
}

function copyCart() {
  let cart = store.getCart();
  let list = [];
  for (let i = 0; i < cart.length; i++) {
    list.push({ productId: cart[i].productId, quantity: cart[i].quantity });
  }
  return list;
}

export function addSelectedProduct() {
  let selectedId = store.getSelectedProductId();
  if (selectedId === null) {
    return { ok: false, message: "Сначала выберите товар через «Подробнее»" };
  }
  let product = store.findProductById(selectedId);
  if (product === null) {
    return { ok: false, message: "Товар больше не существует" };
  }
  if (product.isArchived) {
    return { ok: false, message: "Товар в архиве и недоступен для покупки" };
  }
  let list = copyCart();
  let found = false;
  for (let i = 0; i < list.length; i++) {
    if (list[i].productId === product.id) {
      list[i].quantity += 1;
      found = true;
    }
  }
  if (!found) {
    list.push({ productId: product.id, quantity: 1 });
  }
  if (!store.commitCart(list)) {
    return { ok: false, message: "Не удалось сохранить корзину" };
  }
  return { ok: true, message: "Товар добавлен в корзину" };
}

export function changeQuantity(productId, delta) {
  let list = [];
  let cart = store.getCart();
  let found = false;
  for (let i = 0; i < cart.length; i++) {
    let item = cart[i];
    if (item.productId !== productId) {
      list.push({ productId: item.productId, quantity: item.quantity });
      continue;
    }
    found = true;
    let quantity = item.quantity + delta;
    if (quantity > 0) {
      list.push({ productId: productId, quantity: quantity });
    }
  }
  if (!found) {
    return { ok: false, message: "Товара с таким ID нет в корзине" };
  }
  if (!store.commitCart(list)) {
    return { ok: false, message: "Не удалось сохранить корзину" };
  }
  return { ok: true, message: "" };
}

export function removeItem(productId) {
  if (store.findCartItem(productId) === null) {
    return { ok: false, message: "Товара с таким ID нет в корзине" };
  }
  let list = [];
  let cart = store.getCart();
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].productId !== productId) {
      list.push({ productId: cart[i].productId, quantity: cart[i].quantity });
    }
  }
  if (!store.commitCart(list)) {
    return { ok: false, message: "Не удалось сохранить корзину" };
  }
  return { ok: true, message: "Позиция удалена" };
}

export function clearCart() {
  if (!store.commitCart([])) {
    return { ok: false, message: "Не удалось сохранить корзину" };
  }
  return { ok: true, message: "" };
}