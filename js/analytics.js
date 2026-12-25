import * as store from "./store.js";
import { getPaidOrderIds } from "./bank.js";

export function getAnalytics() {
  if (store.hasDataError() || store.getBank() === null || store.getCatalog() === null) {
    return { ok: false, message: "Расчёт недоступен: данные магазина или банка повреждены" };
  }

  let products = store.getProducts();
  let active = 0;
  let archived = 0;
  for (let i = 0; i < products.length; i++) {
    if (products[i].isArchived) {
      archived += 1;
    } else {
      active += 1;
    }
  }

  let paidIds = getPaidOrderIds();
  let orders = store.getOrders();
  let paidCount = 0;
  let sales = 0;
  let units = 0;
  let groups = [];

  for (let i = 0; i < orders.length; i++) {
    let order = orders[i];
    if (paidIds.indexOf(order.id) === -1) {
      continue;
    }
    paidCount += 1;
    sales += order.total;
    for (let j = 0; j < order.items.length; j++) {
      let line = order.items[j];
      units += line.quantity;
      let group = null;
      for (let k = 0; k < groups.length; k++) {
        if (groups[k].productId === line.productId) {
          group = groups[k];
        }
      }
      if (group === null) {
        groups.push({ productId: line.productId, name: line.name, quantity: line.quantity });
      } else {
        group.quantity += line.quantity;
      }
    }
  }

  groups.sort(function (a, b) {
    if (b.quantity !== a.quantity) {
      return b.quantity - a.quantity;
    }
    return a.productId - b.productId;
  });

  let average = 0;
  if (paidCount > 0) {
    average = sales / paidCount;
  }

  return {
    ok: true,
    message: "",
    active: active,
    archived: archived,
    totalOrders: orders.length,
    paidCount: paidCount,
    unpaidCount: orders.length - paidCount,
    sales: sales,
    average: average,
    units: units,
    rating: groups.slice(0, 5)
  };
}