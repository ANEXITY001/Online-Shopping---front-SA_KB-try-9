import { createButton } from "../components/button.js";
import { createNotification, setNotification } from "../components/notification.js";
import { createEmptyState } from "../components/empty-state.js";
import { createFormField, fieldControl } from "../components/form-field.js";
import { createSectionHead } from "../components/section-head.js";
import { createProductCard } from "../components/product-card.js";
import { createStatusBadge } from "../components/status-badge.js";
import { formatMoney } from "../format.js";

export function createCatalogPage(actions) {
  const node = document.createElement("section");
  node.className = "view hidden";
  node.append(createSectionHead({
    title: "Каталог товаров",
    subtitle: "Поиск, категории и сортировка работают по общему каталогу"
  }));

  const toolbar = document.createElement("div");
  toolbar.className = "card toolbar";
  const chips = document.createElement("div");
  chips.className = "chip-row";
  toolbar.append(chips);

  const searchField = createFormField({ id: "cat-search", label: "Поиск по названию", placeholder: "лампа", grow: true });
  const minField = createFormField({ id: "cat-min", label: "Цена от, ₽", placeholder: "1500", inputMode: "numeric", narrow: true });
  const maxField = createFormField({ id: "cat-max", label: "Цена до, ₽", placeholder: "4500", inputMode: "numeric", narrow: true });

  const row = document.createElement("div");
  row.className = "row";
  row.append(searchField, minField, maxField);
  row.append(createButton({ text: "Применить", variant: "primary", onClick: actions.onApply }));
  row.append(createButton({ text: "Сбросить фильтры", variant: "ghost", onClick: actions.onReset }));
  toolbar.append(row);

  const filterNote = createNotification();
  toolbar.append(filterNote);
  node.append(toolbar);

  const bar = document.createElement("div");
  bar.className = "catalog-bar";
  const sortRow = document.createElement("div");
  sortRow.className = "chip-row";
  const ascBtn = createButton({ text: "По возрастанию", kind: "chip", onClick: function () { actions.onSort("asc"); } });
  const descBtn = createButton({ text: "По убыванию", kind: "chip", onClick: function () { actions.onSort("desc"); } });
  sortRow.append(ascBtn, descBtn);
  const counter = document.createElement("p");
  counter.className = "counter";
  bar.append(sortRow, counter);
  node.append(bar);

  const grid = document.createElement("div");
  grid.className = "catalog-grid";
  node.append(grid);

  const cardNote = createNotification();
  node.append(cardNote);

  const details = document.createElement("div");
  details.className = "section";
  const detailsTitle = document.createElement("h3");
  detailsTitle.textContent = "Информация о товаре";
  details.append(detailsTitle);

  const detailsCard = document.createElement("div");
  detailsCard.className = "card";
  const idField = createFormField({ id: "cat-id", label: "ID товара", placeholder: "7", inputMode: "numeric", narrow: true });
  const detailsRow = document.createElement("div");
  detailsRow.className = "row";
  detailsRow.append(idField);
  detailsRow.append(createButton({ text: "Подробнее", variant: "ghost", onClick: actions.onDetails }));
  detailsRow.append(createButton({ text: "Добавить в корзину", variant: "primary", onClick: actions.onAddSelected }));
  detailsCard.append(detailsRow);

  const info = document.createElement("div");
  info.className = "panel";
  detailsCard.append(info);
  const detailsNote = createNotification();
  detailsCard.append(detailsNote);
  details.append(detailsCard);
  node.append(details);

  const searchInput = fieldControl(searchField);
  const minInput = fieldControl(minField);
  const maxInput = fieldControl(maxField);
  const idInput = fieldControl(idField);
  let chipSignature = "";

  function update(vm) {
    const signature = vm.categories.join("|") + "#" + vm.activeCategory;
    if (signature !== chipSignature) {
      chipSignature = signature;
      const buttons = vm.categories.map(function (name) {
        return createButton({
          text: name,
          kind: "chip",
          active: name === vm.activeCategory,
          onClick: function () {
            actions.onCategory(name);
          }
        });
      });
      chips.replaceChildren.apply(chips, buttons);
    }

    ascBtn.classList.toggle("active", vm.sort === "asc");
    descBtn.classList.toggle("active", vm.sort === "desc");
    counter.textContent = "Всего товаров: " + vm.products.length;

    if (vm.products.length === 0) {
      grid.replaceChildren(createEmptyState({
        title: "Товары не найдены",
        note: "Измените запрос или сбросьте фильтры"
      }));
    } else {
      const cards = vm.products.map(function (product) {
        return createProductCard({ product: product, onSelect: actions.onSelect, onAdd: actions.onAdd });
      });
      grid.replaceChildren.apply(grid, cards);
    }

    if (!vm.selected) {
      const hint = document.createElement("span");
      hint.className = "text-muted";
      hint.textContent = "Товар не выбран";
      info.replaceChildren(hint);
    } else {
      const head = document.createElement("div");
      head.className = "product-info__title";
      head.append(createStatusBadge({ text: "ID " + vm.selected.id, variant: "id" }));
      const name = document.createElement("strong");
      name.textContent = vm.selected.name;
      head.append(name);
      head.append(createStatusBadge({ text: vm.selected.category }));
      head.append(createStatusBadge({
        text: vm.selected.isArchived ? "Архив · покупка недоступна" : "Активен",
        variant: vm.selected.isArchived ? "warning" : "success"
      }));
      const price = document.createElement("p");
      price.className = "product-info__price";
      price.textContent = formatMoney(vm.selected.price);
      info.replaceChildren(head, price);
    }
  }

  return {
    node: node,
    update: update,
    readFilters: function () {
      return { search: searchInput.value, min: minInput.value, max: maxInput.value };
    },
    clearFilters: function () {
      searchInput.value = "";
      minInput.value = "";
      maxInput.value = "";
    },
    readId: function () {
      return idInput.value;
    },
    setId: function (id) {
      idInput.value = String(id);
    },
    notifyFilter: function (text, type) {
      setNotification(filterNote, text, type);
    },
    notifyCard: function (text, type) {
      setNotification(cardNote, text, type);
    },
    notifyDetails: function (text, type) {
      setNotification(detailsNote, text, type);
    }
  };
}