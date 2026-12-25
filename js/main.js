import { parsePriceFilter } from "./validators.js";
import { STAGES } from "./constants.js";
import * as store from "./store.js";
import * as catalog from "./catalog.js";
import * as cart from "./cart.js";
import * as account from "./account.js";
import * as orders from "./orders.js";
import * as bank from "./bank.js";
import * as admin from "./admin.js";
import * as analytics from "./analytics.js";
import * as googleAuth from "./google.js";
import { formatMoney } from "./format.js";
import * as ui from "./ui.js";
import { createCatalogPage } from "./pages/catalog-page.js";
import { createCartPage } from "./pages/cart-page.js";
import { createCheckoutPage } from "./pages/checkout-page.js";
import { createAccountPage } from "./pages/account-page.js";
import { createOrdersPage } from "./pages/orders-page.js";
import { createBankPage } from "./pages/bank-page.js";
import { createAdminPage } from "./pages/admin-page.js";
import { createAnalyticsPage } from "./pages/analytics-page.js";

const root = document.querySelector("#app");

const googleInfo = { origin: googleAuth.getOrigin(), text: "", ok: false, showRetry: true };

let shell = null;
let catalogPage = null;
let cartPage = null;
let checkoutPage = null;
let accountPage = null;
let ordersPage = null;
let bankPage = null;
let adminPage = null;
let analyticsPage = null;

function stageVariant(stage) {
  if (stage === "COMPLETED") {
    return "success";
  }
  if (stage === "NEW") {
    return "neutral";
  }
  return "info";
}

function orderItems(list) {
  return list.map(function (order) {
    return {
      order: order,
      paid: bank.isOrderPaid(order.id),
      stage: store.getStage(order.id),
      stageVariant: stageVariant(store.getStage(order.id))
    };
  });
}

function refreshCatalog() {
  const filters = store.getFilters();
  catalogPage.update({
    categories: catalog.getCategoryNames(),
    activeCategory: filters.category,
    sort: filters.sort,
    products: catalog.getVisibleProducts(),
    selected: store.findProductById(store.getSelectedProductId())
  });
}

function refreshCart() {
  const state = cart.getCartState();
  const loggedIn = store.isLoggedIn();
  let hint = "Готово к оформлению";
  if (state.positions === 0) {
    hint = "Корзина пуста";
  } else if (!loggedIn) {
    hint = "Для оформления нужен учебный вход";
  } else if (state.blocked) {
    hint = "Есть недоступный товар";
  }
  const vm = {
    state: state,
    canCheckout: state.positions > 0 && loggedIn && !state.blocked,
    hint: hint
  };
  cartPage.update(vm);
  checkoutPage.update({ state: state });
  if (shell) {
    shell.setCartUnits(state.units);
  }
}

function refreshAccount() {
  const profile = store.getProfile();
  const loggedIn = store.isLoggedIn();
  accountPage.update({
    profile: profile,
    isLoggedIn: loggedIn,
    isAdmin: store.isAdmin(),
    orderCount: orders.countProfileOrders(),
    google: googleInfo
  });
  if (shell) {
    shell.setUser(loggedIn && profile ? profile.name : null, store.isAdmin());
    shell.setAdminVisible(store.isAdmin());
  }
}

function refreshBank() {
  const state = store.getBank();
  if (state === null) {
    bankPage.update({
      accounts: [
        { title: "DEBIT ACCOUNT", value: "—", note: "Счета недоступны", variant: "debit", meta: [] },
        { title: "CREDIT ACCOUNT", value: "—", note: "Счета недоступны", variant: "credit", meta: [] }
      ],
      transactions: []
    });
    return;
  }
  bankPage.update({
    accounts: [
      {
        title: "DEBIT ACCOUNT",
        value: formatMoney(state.debitBalance),
        note: "Собственные средства",
        variant: "debit",
        badge: "Активен",
        meta: []
      },
      {
        title: "CREDIT ACCOUNT",
        value: formatMoney(bank.getAvailableCredit()),
        note: "Доступный кредит",
        variant: "credit",
        badge: state.creditDebt > 0 ? "Есть задолженность" : "Без долга",
        meta: [
          { label: "Лимит", value: formatMoney(state.creditLimit) },
          { label: "Задолженность", value: formatMoney(state.creditDebt), warn: state.creditDebt > 0 }
        ]
      }
    ],
    transactions: state.transactions
  });
}

function refreshOrders() {
  ordersPage.update({ items: orderItems(orders.getProfileOrders()) });
}

function refreshAdmin() {
  if (!store.isAdmin()) {
    return;
  }
  const filters = adminPage.readOrderFilters();
  adminPage.update({
    products: store.getProducts(),
    categories: store.getCategories(),
    categoryRows: catalog.getCategoryCounts(),
    orderItems: admin.getAdminOrders(filters.payment, filters.stage).map(function (item) {
      return {
        order: item.order,
        paid: item.paid,
        stage: item.stage,
        stageVariant: stageVariant(item.stage)
      };
    })
  });
  analyticsPage.update(analytics.getAnalytics());
}

function refreshAll() {
  refreshCatalog();
  refreshCart();
  refreshAccount();
  refreshBank();
  refreshOrders();
  refreshAdmin();
}

function openGuestAccount(message) {
  refreshAccount();
  accountPage.notify(message, "error");
  shell.showScreen("account");
}

function selectProduct(productId) {
  const product = store.findProductById(productId);
  if (product === null) {
    catalogPage.notifyCard("Товар не найден", "error");
    return;
  }
  store.setSelectedProduct(productId);
  catalogPage.setId(productId);
  refreshCatalog();
  catalogPage.notifyDetails("", "");
  catalogPage.notifyCard("Выбран товар ID " + productId, "success");
}

function addProduct(productId) {
  store.setSelectedProduct(productId);
  const result = cart.addSelectedProduct();
  refreshAll();
  catalogPage.notifyCard(result.message, result.ok ? "success" : "error");
}

function applyResult(result, notify) {
  refreshAll();
  notify(result.message, result.ok ? "success" : "error");
}

function resetProductForm() {
  store.setEditingProduct(null);
  adminPage.setFormTitle(null);
  adminPage.clearProductForm();
}

function initGoogleLogin() {
  const result = googleAuth.startGoogleSignIn(accountPage.googleBox, function (response) {
    if (!response || !response.credential) {
      accountPage.notify("Google не передал данные входа", "error");
      return;
    }
    const outcome = account.applyGoogleCredential(response.credential);
    refreshAll();
    accountPage.notify(outcome.message, outcome.ok && outcome.bankOk ? "success" : "error");
    shell.showScreen("account");
  });
  googleInfo.text = result.message;
  googleInfo.ok = result.ok;
  googleInfo.showRetry = !result.loaded;
  refreshAccount();
}

function buildPages() {
  catalogPage = createCatalogPage({
    onApply: function () {
      const values = catalogPage.readFilters();
      const min = parsePriceFilter(values.min);
      const max = parsePriceFilter(values.max);
      if (!min.ok) {
        catalogPage.notifyFilter("Неверная минимальная цена", "error");
        return;
      }
      if (!max.ok) {
        catalogPage.notifyFilter("Неверная максимальная цена", "error");
        return;
      }
      if (min.value !== null && max.value !== null && min.value > max.value) {
        catalogPage.notifyFilter("Минимальная цена больше максимальной", "error");
        return;
      }
      store.setSearchFilters(values.search.trim().toLowerCase(), min.value, max.value);
      catalogPage.notifyFilter("", "");
      refreshCatalog();
    },
    onReset: function () {
      catalogPage.clearFilters();
      store.resetFilters();
      catalogPage.notifyFilter("", "");
      refreshCatalog();
    },
    onSort: function (direction) {
      store.setSort(direction);
      refreshCatalog();
    },
    onCategory: function (name) {
      store.setCategory(name);
      refreshCatalog();
    },
    onSelect: selectProduct,
    onAdd: addProduct,
    onDetails: function () {
      const product = store.findProductById(Number(catalogPage.readId().trim()));
      if (product === null) {
        store.setSelectedProduct(null);
        refreshCatalog();
        catalogPage.notifyDetails("Товар с таким ID не найден", "error");
        return;
      }
      store.setSelectedProduct(product.id);
      refreshCatalog();
      catalogPage.notifyDetails("", "");
    },
    onAddSelected: function () {
      applyResult(cart.addSelectedProduct(), catalogPage.notifyDetails);
    }
  });

  cartPage = createCartPage({
    onPlus: function () {
      applyResult(cart.changeQuantity(Number(cartPage.readId().trim()), 1), cartPage.notify);
    },
    onMinus: function () {
      applyResult(cart.changeQuantity(Number(cartPage.readId().trim()), -1), cartPage.notify);
    },
    onRemove: function () {
      applyResult(cart.removeItem(Number(cartPage.readId().trim())), cartPage.notify);
    },
    onClear: function () {
      applyResult(cart.clearCart(), cartPage.notify);
    },
    onPlusItem: function (id) {
      applyResult(cart.changeQuantity(id, 1), cartPage.notify);
    },
    onMinusItem: function (id) {
      applyResult(cart.changeQuantity(id, -1), cartPage.notify);
    },
    onRemoveItem: function (id) {
      applyResult(cart.removeItem(id), cartPage.notify);
    },
    onCheckout: function () {
      if (store.getCart().length === 0) {
        cartPage.notify("Добавьте товары в корзину", "error");
        return;
      }
      if (!store.isLoggedIn()) {
        cartPage.notify("Сначала войдите в личный кабинет", "error");
        return;
      }
      cartPage.notify("", "");
      checkoutPage.prefill(store.getProfile().name);
      checkoutPage.clearPayment();
      checkoutPage.setErrors({});
      checkoutPage.notify("", "");
      checkoutPage.update({ state: cart.getCartState() });
      shell.showScreen("checkout");
    }
  });

  checkoutPage = createCheckoutPage({
    onBack: function () {
      shell.showScreen("cart");
    },
    onSubmit: function () {
      const values = checkoutPage.readForm();
      const result = orders.createOrder(values.recipient, values.address, values.payment);
      if (!result.ok) {
        checkoutPage.setErrors({
          recipient: values.recipient.trim().length < 2 ? "Минимум 2 символа" : "",
          address: values.address.trim().length < 5 ? "Минимум 5 символов" : "",
          payment: values.payment === null ? "Выберите способ оплаты" : ""
        });
        checkoutPage.notify(result.message, "error");
        return;
      }
      checkoutPage.setErrors({});
      const cleared = cart.clearCart();
      cartPage.clearSuccess();
      refreshAll();
      checkoutPage.notify("", "");
      shell.showScreen("cart");
      if (!cleared.ok) {
        cartPage.notify(cleared.message, "error");
        return;
      }
      cartPage.notifySuccess(result.message);
    }
  });

  accountPage = createAccountPage({
    onRegister: function () {
      const values = accountPage.readRegister();
      const result = account.register(values.name, values.email);
      if (result.ok) {
        accountPage.clearRegister();
      }
      refreshAll();
      accountPage.notify(result.message, result.ok && result.bankOk ? "success" : "error");
      if (result.ok) {
        shell.showScreen("account");
      }
    },
    onLogin: function () {
      const result = account.login(accountPage.readLogin());
      if (result.ok) {
        accountPage.clearLogin();
      }
      refreshAll();
      accountPage.notify(result.message, result.ok && result.bankOk ? "success" : "error");
      if (result.ok) {
        shell.showScreen("account");
      }
    },
    onLogout: function () {
      account.logout();
      googleAuth.stopGoogleSession();
      refreshAll();
      accountPage.notify("", "");
      shell.showScreen("account");
    },
    onToggleAdmin: function () {
      const result = admin.toggleAdminMode();
      if (!result.ok) {
        accountPage.notify(result.message, "error");
        return;
      }
      refreshAll();
      shell.showScreen(result.isAdmin ? "admin" : "account");
    },
    onResetData: async function () {
      if (!confirm("Удалить учебные данные этого проекта?")) {
        return;
      }
      store.resetProjectData();
      googleAuth.stopGoogleSession();
      accountPage.clearAll();
      resetProductForm();
      const result = await store.loadCatalog();
      refreshAll();
      if (!result.ok) {
        catalogPage.notifyCard(result.message, "error");
      }
      accountPage.notifyReset("Учебные данные сброшены. Можно зарегистрироваться заново");
    },
    onCopyOrigin: function () {
      const origin = googleAuth.getOrigin();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(origin).then(function () {
          accountPage.setCopyLabel("Скопировано");
        }).catch(function () {
          accountPage.setCopyLabel(origin);
        });
        return;
      }
      accountPage.setCopyLabel(origin);
    },
    onRetryGoogle: initGoogleLogin
  });

  ordersPage = createOrdersPage({
    onPay: function (orderId) {
      applyResult(bank.payOrder(orderId), ordersPage.notify);
    }
  });

  bankPage = createBankPage({
    onOperation: function (key) {
      const value = bankPage.readAmount(key);
      let result;
      if (key === "topUp") {
        result = bank.topUp(value);
      } else if (key === "creditToDebit") {
        result = bank.creditToDebit(value);
      } else {
        result = bank.debitToCredit(value);
      }
      if (result.ok) {
        bankPage.clearAmount(key);
      }
      refreshAll();
      bankPage.notify(key, result.message, result.ok ? "success" : "error");
    }
  });

  adminPage = createAdminPage({
    onTabChange: function () {
      refreshAdmin();
    },
    onOrderFilterChange: function () {
      refreshAdmin();
    },
    onSaveProduct: function () {
      const values = adminPage.readProductForm();
      const result = catalog.saveProduct(values.name, values.category, values.price);
      if (result.ok) {
        resetProductForm();
      }
      refreshAll();
      adminPage.notifyProduct(result.message, result.ok ? "success" : "error");
    },
    onResetProductForm: function () {
      resetProductForm();
      adminPage.notifyProduct("", "");
    },
    onSelectProduct: function (productId) {
      const product = store.findProductById(productId);
      if (product === null) {
        adminPage.notifyProduct("Товар не найден", "error");
        return;
      }
      store.setEditingProduct(productId);
      adminPage.setFormTitle(productId);
      adminPage.fillProductForm(product);
      adminPage.notifyProduct("", "");
    },
    onArchiveProduct: function (productId) {
      applyResult(catalog.toggleArchive(productId), adminPage.notifyGeneral);
    },
    onDeleteProduct: function (productId) {
      if (!confirm("Удалить товар ID " + productId + " окончательно?")) {
        return;
      }
      applyResult(catalog.deleteProduct(productId), adminPage.notifyGeneral);
    },
    onAddCategory: function () {
      const result = catalog.addCategory(adminPage.readCategoryAdd());
      if (result.ok) {
        adminPage.clearCategoryAdd();
      }
      refreshAll();
      adminPage.notifyCategoryAdd(result.message, result.ok ? "success" : "error");
    },
    onRenameCategory: function () {
      const values = adminPage.readRename();
      const result = catalog.renameCategory(values.oldName, values.newName);
      if (result.ok) {
        adminPage.clearRename();
      }
      refreshAll();
      adminPage.notifyRename(result.message, result.ok ? "success" : "error");
    },
    onDeleteCategory: function (name) {
      applyResult(catalog.deleteCategory(name), adminPage.notifyCategoryList);
    },
    onStageChange: function (orderId, target) {
      applyResult(admin.changeStage(orderId, target), adminPage.notifyOrders);
    }
  });

  analyticsPage = createAnalyticsPage();
  adminPage.analyticsSlot.append(analyticsPage.node);
}

function navigate(key) {
  if (key === "bank") {
    if (!store.isLoggedIn()) {
      openGuestAccount("Сначала войдите в личный кабинет");
      return;
    }
    refreshBank();
    shell.showScreen("bank");
    return;
  }
  if (key === "history") {
    if (!store.isLoggedIn()) {
      openGuestAccount("Сначала войдите в личный кабинет");
      return;
    }
    ordersPage.notify("", "");
    refreshOrders();
    shell.showScreen("history");
    return;
  }
  if (key === "admin") {
    if (!store.isLoggedIn() || !store.isAdmin()) {
      openGuestAccount("Войдите и включите режим администратора");
      return;
    }
    adminPage.notifyGeneral("", "");
    refreshAdmin();
    shell.showScreen("admin");
    return;
  }
  if (key === "account") {
    refreshAccount();
    shell.showScreen("account");
    return;
  }
  if (key === "cart") {
    refreshCart();
    shell.showScreen("cart");
    return;
  }
  refreshCatalog();
  shell.showScreen("catalog");
}

async function start() {
  buildPages();

  shell = ui.mountApp({
    root: root,
    screens: {
      catalog: catalogPage,
      cart: cartPage,
      checkout: checkoutPage,
      account: accountPage,
      bank: bankPage,
      history: ordersPage,
      admin: adminPage
    },
    onNavigate: navigate,
    onCartClick: function () {
      navigate("cart");
    },
    onBrandClick: function () {
      navigate("catalog");
    }
  });

  store.loadSessionData();
  adminPage.setFormTitle(null);
  const result = await store.loadCatalog();
  refreshAll();
  shell.showScreen("catalog");

  if (!result.ok) {
    catalogPage.notifyCard(result.message, "error");
  }
  if (store.hasDataError()) {
    accountPage.notify("Часть сохранённых данных повреждена и не загружена", "error");
  }
}

try {
  start().catch(function (error) {
    ui.showFatal(root, error.message);
  });
} catch (error) {
  ui.showFatal(root, error.message);
}

window.addEventListener("load", function () {
  if (accountPage) {
    initGoogleLogin();
  }
});