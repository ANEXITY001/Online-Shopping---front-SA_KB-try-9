import { KEYS, ALL_CATEGORY, START_CATEGORIES, SEED_FILE, INITIAL_DEBIT, CREDIT_LIMIT } from "./constants.js";
import { saveKey, readKey, clearProjectKeys } from "./storage.js";

const state = {
  catalog: null,
  cart: [],
  orders: [],
  stages: [],
  bank: null,
  profile: null,
  isLoggedIn: false,
  isAdmin: false,
  dataError: false,
  category: ALL_CATEGORY,
  sort: "",
  search: "",
  min: null,
  max: null,
  selectedProductId: null,
  editingProductId: null
};

export function getCatalog() {
  return state.catalog;
}

export function getProducts() {
  if (state.catalog === null) {
    return [];
  }
  return state.catalog.products;
}

export function getCategories() {
  if (state.catalog === null) {
    return [];
  }
  return state.catalog.categories;
}

export function getCart() {
  return state.cart;
}

export function getOrders() {
  return state.orders;
}

export function getStages() {
  return state.stages;
}

export function getBank() {
  return state.bank;
}

export function getProfile() {
  return state.profile;
}

export function isLoggedIn() {
  return state.isLoggedIn;
}

export function isAdmin() {
  return state.isAdmin;
}

export function hasDataError() {
  return state.dataError;
}

export function getFilters() {
  return { category: state.category, sort: state.sort, search: state.search, min: state.min, max: state.max };
}

export function getSelectedProductId() {
  return state.selectedProductId;
}

export function getEditingProductId() {
  return state.editingProductId;
}

export function setCategory(name) {
  state.category = name;
}

export function setSort(value) {
  state.sort = value;
}

export function setSearchFilters(search, min, max) {
  state.search = search;
  state.min = min;
  state.max = max;
}

export function resetFilters() {
  state.category = ALL_CATEGORY;
  state.sort = "";
  state.search = "";
  state.min = null;
  state.max = null;
}

export function setSelectedProduct(id) {
  state.selectedProductId = id;
}

export function setEditingProduct(id) {
  state.editingProductId = id;
}

export function setLoggedIn(value) {
  state.isLoggedIn = value;
}

export function setAdmin(value) {
  state.isAdmin = value;
}

export function findProductById(id) {
  let products = getProducts();
  for (let i = 0; i < products.length; i++) {
    if (products[i].id === id) {
      return products[i];
    }
  }
  return null;
}

export function findOrderById(id) {
  for (let i = 0; i < state.orders.length; i++) {
    if (state.orders[i].id === id) {
      return state.orders[i];
    }
  }
  return null;
}

export function findCartItem(productId) {
  for (let i = 0; i < state.cart.length; i++) {
    if (state.cart[i].productId === productId) {
      return state.cart[i];
    }
  }
  return null;
}

export function getStage(orderId) {
  for (let i = 0; i < state.stages.length; i++) {
    if (state.stages[i].orderId === orderId) {
      return state.stages[i].fulfillmentStatus;
    }
  }
  return "NEW";
}

export function commitCatalog(next) {
  if (!saveKey(KEYS.catalog, next)) {
    return false;
  }
  state.catalog = next;
  if (state.category !== ALL_CATEGORY && next.categories.indexOf(state.category) === -1) {
    state.category = ALL_CATEGORY;
  }
  if (state.selectedProductId !== null && findProductById(state.selectedProductId) === null) {
    state.selectedProductId = null;
  }
  return true;
}

export function commitCart(next) {
  if (!saveKey(KEYS.cart, next)) {
    return false;
  }
  state.cart = next;
  return true;
}

export function commitOrders(next) {
  if (!saveKey(KEYS.orders, next)) {
    return false;
  }
  state.orders = next;
  return true;
}

export function commitStages(next) {
  if (!saveKey(KEYS.stages, next)) {
    return false;
  }
  state.stages = next;
  return true;
}

export function commitBank(next) {
  if (!saveKey(KEYS.bank, next)) {
    return false;
  }
  state.bank = next;
  return true;
}

export function commitProfile(next) {
  if (!saveKey(KEYS.profile, next)) {
    return false;
  }
  state.profile = next;
  return true;
}

function readArray(key) {
  let result = readKey(key, []);
  if (!result.ok || !Array.isArray(result.value)) {
    state.dataError = true;
    return [];
  }
  return result.value;
}

export function loadSessionData() {
  let result = readKey(KEYS.profile, null);
  if (result.ok) {
    state.profile = result.value;
  } else {
    state.profile = null;
    state.dataError = true;
  }
  state.cart = readArray(KEYS.cart);
  state.orders = readArray(KEYS.orders);
  state.stages = readArray(KEYS.stages);
}

export async function loadCatalog() {
  let result = readKey(KEYS.catalog, null);
  if (!result.ok) {
    state.catalog = null;
    state.dataError = true;
    return { ok: false, message: "Сохранённый каталог повреждён. Начальные товары не подставлены." };
  }
  if (!result.missing) {
    let data = result.value;
    if (!Array.isArray(data.products) || !Array.isArray(data.categories) || !Number.isSafeInteger(data.nextProductId)) {
      state.catalog = null;
      state.dataError = true;
      return { ok: false, message: "Сохранённый каталог имеет неверный формат. Он не перезаписан." };
    }
    state.catalog = data;
    return { ok: true, message: "" };
  }
  try {
    const response = await fetch(SEED_FILE);
    if (!response.ok) {
      throw new Error("HTTP error: " + response.status);
    }
    const data = await response.json();
    let list = [];
    let maxId = 0;
    for (let i = 0; i < data.products.length; i++) {
      let item = data.products[i];
      list.push({ id: item.id, name: item.name, category: item.category, price: item.price, isArchived: false });
      if (item.id > maxId) {
        maxId = item.id;
      }
    }
    let initial = { products: list, categories: START_CATEGORIES.slice(), nextProductId: maxId + 1 };
    if (!saveKey(KEYS.catalog, initial)) {
      state.catalog = null;
      return { ok: false, message: "Не удалось сохранить начальный каталог" };
    }
    state.catalog = initial;
    return { ok: true, message: "" };
  } catch (error) {
    state.catalog = null;
    return { ok: false, message: "Не удалось загрузить товары. Откройте проект через локальный сервер" };
  }
}

export function loadBank() {
  let result = readKey(KEYS.bank, null);
  if (!result.ok) {
    state.bank = null;
    state.dataError = true;
    return { ok: false, message: "Сохранённые счета повреждены. Стартовые средства не выданы повторно" };
  }
  if (result.missing) {
    let initial = {
      userEmail: state.profile.email,
      debitBalance: INITIAL_DEBIT,
      creditLimit: CREDIT_LIMIT,
      creditDebt: 0,
      transactions: []
    };
    if (!saveKey(KEYS.bank, initial)) {
      state.bank = null;
      return { ok: false, message: "Не удалось сохранить счета" };
    }
    state.bank = initial;
    return { ok: true, message: "" };
  }
  let data = result.value;
  if (data.userEmail !== state.profile.email || !Array.isArray(data.transactions)) {
    state.bank = null;
    state.dataError = true;
    return { ok: false, message: "Счета повреждены или принадлежат другому профилю" };
  }
  state.bank = data;
  return { ok: true, message: "" };
}

export function clearBankSession() {
  state.bank = null;
}

export function resetProjectData() {
  clearProjectKeys();
  state.catalog = null;
  state.cart = [];
  state.orders = [];
  state.stages = [];
  state.bank = null;
  state.profile = null;
  state.isLoggedIn = false;
  state.isAdmin = false;
  state.dataError = false;
  state.selectedProductId = null;
  state.editingProductId = null;
  resetFilters();
}