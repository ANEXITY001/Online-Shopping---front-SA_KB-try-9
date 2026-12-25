import { createButton } from "./components/button.js";
import { createStatusBadge } from "./components/status-badge.js";
import { createEmptyState } from "./components/empty-state.js";

const NAV_ITEMS = [
  { key: "catalog", label: "Каталог" },
  { key: "cart", label: "Корзина" },
  { key: "account", label: "Личный кабинет" },
  { key: "bank", label: "Банк" },
  { key: "history", label: "История заказов" },
  { key: "admin", label: "Админ-панель" }
];

const NAV_FOR_SCREEN = {
  catalog: "catalog",
  cart: "cart",
  checkout: "cart",
  account: "account",
  bank: "bank",
  history: "history",
  admin: "admin"
};

export function mountApp(options) {
  const root = options.root;

  const header = document.createElement("header");
  header.className = "header";

  const topbar = document.createElement("div");
  topbar.className = "topbar";

  const brand = document.createElement("button");
  brand.type = "button";
  brand.className = "brand";
  const mark = document.createElement("span");
  mark.className = "brand__mark";
  mark.textContent = "OS";
  const brandText = document.createElement("span");
  brandText.className = "brand__text";
  brandText.textContent = "Online Shopping";
  const brandSub = document.createElement("small");
  brandSub.textContent = "учебный магазин";
  brandText.append(brandSub);
  brand.append(mark, brandText);
  brand.addEventListener("click", options.onBrandClick);

  const status = document.createElement("div");
  status.className = "status";
  const userBadge = createStatusBadge({ text: "Гость", variant: "user" });
  const cartBadge = createButton({ text: "Корзина: 0 шт.", kind: "badge", variant: "cart", onClick: options.onCartClick });
  status.append(userBadge, cartBadge);
  topbar.append(brand, status);
  header.append(topbar);

  const nav = document.createElement("nav");
  nav.className = "nav";
  nav.setAttribute("aria-label", "Разделы магазина");
  const navButtons = {};
  NAV_ITEMS.forEach(function (item) {
    const button = createButton({
      text: item.label,
      kind: "nav",
      active: item.key === "catalog",
      onClick: function () {
        options.onNavigate(item.key);
      }
    });
    if (item.key === "admin") {
      button.classList.add("hidden");
    }
    navButtons[item.key] = button;
    nav.append(button);
  });
  header.append(nav);

  const main = document.createElement("main");
  const screenNodes = {};
  Object.keys(options.screens).forEach(function (name) {
    screenNodes[name] = options.screens[name].node;
    main.append(screenNodes[name]);
  });

  const footer = document.createElement("footer");
  footer.className = "footer";
  const left = document.createElement("span");
  left.textContent = "Online Shopping · Frontend v9.0";
  const right = document.createElement("span");
  right.textContent = "Все деньги, заказы и права — учебная имитация";
  footer.append(left, right);

  root.replaceChildren(header, main, footer);

  function showScreen(name) {
    Object.keys(screenNodes).forEach(function (key) {
      screenNodes[key].classList.toggle("hidden", key !== name);
    });
    const activeNav = NAV_FOR_SCREEN[name];
    Object.keys(navButtons).forEach(function (key) {
      navButtons[key].classList.toggle("active", key === activeNav);
    });
  }

  return {
    showScreen: showScreen,
    setUser: function (name, isAdmin) {
      if (name === null) {
        userBadge.textContent = "Гость";
        return;
      }
      userBadge.textContent = isAdmin ? name + " • админ" : name;
    },
    setCartUnits: function (units) {
      cartBadge.textContent = "Корзина: " + units + " шт.";
    },
    setAdminVisible: function (visible) {
      navButtons.admin.classList.toggle("hidden", !visible);
    }
  };
}

export function showFatal(root, message) {
  const box = createEmptyState({
    title: "Ошибка запуска",
    note: message
  });
  root.replaceChildren(box);
}