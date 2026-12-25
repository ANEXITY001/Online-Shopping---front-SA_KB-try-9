import { ALL_CATEGORY } from "./constants.js";
import { isNameValid, parseAmount } from "./validators.js";
import * as store from "./store.js";

export function getCategoryNames() {
  let names = [ALL_CATEGORY];
  let categories = store.getCategories();
  for (let i = 0; i < categories.length; i++) {
    names.push(categories[i]);
  }
  return names;
}

export function getVisibleProducts() {
  let filters = store.getFilters();
  let products = store.getProducts();
  let visible = [];
  for (let i = 0; i < products.length; i++) {
    let product = products[i];
    if (product.isArchived) {
      continue;
    }
    let matchesCategory = filters.category === ALL_CATEGORY || product.category === filters.category;
    let matchesSearch = product.name.toLowerCase().includes(filters.search);
    let matchesMin = filters.min === null || product.price >= filters.min;
    let matchesMax = filters.max === null || product.price <= filters.max;
    if (matchesCategory && matchesSearch && matchesMin && matchesMax) {
      visible.push(product);
    }
  }
  if (filters.sort === "asc") {
    visible.sort(function (a, b) {
      return a.price - b.price;
    });
  }
  if (filters.sort === "desc") {
    visible.sort(function (a, b) {
      return b.price - a.price;
    });
  }
  return visible;
}

function copyProduct(product) {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    price: product.price,
    isArchived: product.isArchived
  };
}

function copyList() {
  let list = [];
  let products = store.getProducts();
  for (let i = 0; i < products.length; i++) {
    list.push(copyProduct(products[i]));
  }
  return list;
}

function buildCatalog(products, categories, nextProductId) {
  return { products: products, categories: categories, nextProductId: nextProductId };
}

export function saveProduct(name, category, priceText) {
  let catalog = store.getCatalog();
  if (catalog === null) {
    return { ok: false, message: "Каталог недоступен" };
  }
  let trimmedName = name.trim();
  let price = parseAmount(priceText);
  if (!isNameValid(trimmedName)) {
    return { ok: false, message: "Название: минимум 2 символа" };
  }
  if (catalog.categories.indexOf(category) === -1) {
    return { ok: false, message: "Выберите существующую категорию" };
  }
  if (price === null) {
    return { ok: false, message: "Цена: целое положительное число рублей" };
  }

  let editingId = store.getEditingProductId();
  let list = copyList();
  let nextId = catalog.nextProductId;
  let savedId = 0;

  if (editingId === null) {
    savedId = nextId;
    nextId = nextId + 1;
    list.push({ id: savedId, name: trimmedName, category: category, price: price, isArchived: false });
  } else {
    let found = false;
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === editingId) {
        list[i].name = trimmedName;
        list[i].category = category;
        list[i].price = price;
        savedId = list[i].id;
        found = true;
      }
    }
    if (!found) {
      return { ok: false, message: "Товар с таким ID не найден" };
    }
  }

  if (!store.commitCatalog(buildCatalog(list, catalog.categories, nextId))) {
    return { ok: false, message: "Не удалось сохранить каталог" };
  }
  if (store.findCartItem(savedId) !== null) {
    return { ok: true, message: "Товар сохранён. Цена в корзине пересчитана по каталогу" };
  }
  return { ok: true, message: "Товар сохранён" };
}

export function toggleArchive(productId) {
  let catalog = store.getCatalog();
  if (catalog === null) {
    return { ok: false, message: "Каталог недоступен" };
  }
  let list = copyList();
  let found = false;
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === productId) {
      list[i].isArchived = !list[i].isArchived;
      found = true;
    }
  }
  if (!found) {
    return { ok: false, message: "Товар не найден" };
  }
  if (!store.commitCatalog(buildCatalog(list, catalog.categories, catalog.nextProductId))) {
    return { ok: false, message: "Не удалось сохранить каталог" };
  }
  return { ok: true, message: "Состояние товара изменено" };
}

export function deleteProduct(productId) {
  let catalog = store.getCatalog();
  if (catalog === null) {
    return { ok: false, message: "Каталог недоступен" };
  }
  if (store.findCartItem(productId) !== null) {
    return { ok: false, message: "Товар есть в корзине. Удалите позицию или используйте архив" };
  }
  let orders = store.getOrders();
  for (let i = 0; i < orders.length; i++) {
    for (let j = 0; j < orders[i].items.length; j++) {
      if (orders[i].items[j].productId === productId) {
        return { ok: false, message: "Товар встречается в заказах. Используйте архив" };
      }
    }
  }
  let list = [];
  let products = store.getProducts();
  for (let i = 0; i < products.length; i++) {
    if (products[i].id !== productId) {
      list.push(copyProduct(products[i]));
    }
  }
  if (!store.commitCatalog(buildCatalog(list, catalog.categories, catalog.nextProductId))) {
    return { ok: false, message: "Не удалось сохранить каталог" };
  }
  return { ok: true, message: "Товар удалён. ID больше не используется" };
}

function hasDuplicate(categories, name, exceptName) {
  for (let i = 0; i < categories.length; i++) {
    if (categories[i] !== exceptName && categories[i].toLowerCase() === name.toLowerCase()) {
      return true;
    }
  }
  return false;
}

export function addCategory(name) {
  let catalog = store.getCatalog();
  if (catalog === null) {
    return { ok: false, message: "Каталог недоступен" };
  }
  let trimmed = name.trim();
  if (!isNameValid(trimmed)) {
    return { ok: false, message: "Название: минимум 2 символа" };
  }
  if (hasDuplicate(catalog.categories, trimmed, null)) {
    return { ok: false, message: "Такая категория уже есть" };
  }
  let categories = catalog.categories.concat([trimmed]);
  if (!store.commitCatalog(buildCatalog(catalog.products, categories, catalog.nextProductId))) {
    return { ok: false, message: "Не удалось сохранить каталог" };
  }
  return { ok: true, message: "Категория добавлена" };
}

export function renameCategory(oldName, newName) {
  let catalog = store.getCatalog();
  if (catalog === null) {
    return { ok: false, message: "Каталог недоступен" };
  }
  let trimmed = newName.trim();
  if (!isNameValid(trimmed)) {
    return { ok: false, message: "Название: минимум 2 символа" };
  }
  if (catalog.categories.indexOf(oldName) === -1) {
    return { ok: false, message: "Категория не найдена" };
  }
  if (hasDuplicate(catalog.categories, trimmed, oldName)) {
    return { ok: false, message: "Такая категория уже есть" };
  }
  let categories = [];
  for (let i = 0; i < catalog.categories.length; i++) {
    if (catalog.categories[i] === oldName) {
      categories.push(trimmed);
    } else {
      categories.push(catalog.categories[i]);
    }
  }
  let list = copyList();
  for (let i = 0; i < list.length; i++) {
    if (list[i].category === oldName) {
      list[i].category = trimmed;
    }
  }
  if (store.getFilters().category === oldName) {
    store.setCategory(trimmed);
  }
  if (!store.commitCatalog(buildCatalog(list, categories, catalog.nextProductId))) {
    return { ok: false, message: "Не удалось сохранить каталог" };
  }
  return { ok: true, message: "Категория переименована, товары обновлены" };
}

export function getCategoryCounts() {
  let categories = store.getCategories();
  let products = store.getProducts();
  let rows = [];
  for (let i = 0; i < categories.length; i++) {
    let count = 0;
    for (let j = 0; j < products.length; j++) {
      if (products[j].category === categories[i]) {
        count += 1;
      }
    }
    rows.push({ name: categories[i], count: count });
  }
  return rows;
}

export function deleteCategory(name) {
  let catalog = store.getCatalog();
  if (catalog === null) {
    return { ok: false, message: "Каталог недоступен" };
  }
  let products = store.getProducts();
  for (let i = 0; i < products.length; i++) {
    if (products[i].category === name) {
      return { ok: false, message: "Категория содержит товары. Сначала перенесите их" };
    }
  }
  let categories = [];
  for (let i = 0; i < catalog.categories.length; i++) {
    if (catalog.categories[i] !== name) {
      categories.push(catalog.categories[i]);
    }
  }
  if (!store.commitCatalog(buildCatalog(catalog.products, categories, catalog.nextProductId))) {
    return { ok: false, message: "Не удалось сохранить каталог" };
  }
  return { ok: true, message: "Категория удалена" };
}