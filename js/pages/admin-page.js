import { createButton } from "../components/button.js";
import { createNotification, setNotification } from "../components/notification.js";
import { createEmptyState } from "../components/empty-state.js";
import { createFormField, fieldControl, setFieldChoices } from "../components/form-field.js";
import { createSectionHead } from "../components/section-head.js";
import { createDataTable } from "../components/data-table.js";
import { createAdminProductRow } from "../components/admin-product-row.js";
import { createOrderCard } from "../components/order-card.js";
import { STAGES } from "../constants.js";

const TABS = [
  { key: "products", label: "Товары" },
  { key: "categories", label: "Категории" },
  { key: "orders", label: "Заказы" },
  { key: "analytics", label: "Аналитика" }
];

export function createAdminPage(actions) {
  const node = document.createElement("section");
  node.className = "view hidden";
  node.append(createSectionHead({
    title: "Админ-панель",
    subtitle: "Учебный режим: права проверяет JavaScript"
  }));

  const tabs = document.createElement("div");
  tabs.className = "tabs";
  const blocks = {};
  const tabButtons = {};

  TABS.forEach(function (tab) {
    const button = createButton({
      text: tab.label,
      kind: "tab",
      active: tab.key === "products",
      onClick: function () {
        showTab(tab.key);
        actions.onTabChange(tab.key);
      }
    });
    tabButtons[tab.key] = button;
    tabs.append(button);
  });
  node.append(tabs);

  const generalNote = createNotification();
  node.append(generalNote);

  const productsBlock = document.createElement("div");
  const productCard = document.createElement("div");
  productCard.className = "card";
  const formTitle = document.createElement("h3");
  formTitle.textContent = "Новый товар";
  productCard.append(formTitle);

  const productForm = document.createElement("form");
  productForm.className = "form form--inline";
  productForm.noValidate = true;
  const nameField = createFormField({ id: "adm-name", label: "Название", placeholder: "Мышь", grow: true });
  const categoryField = createFormField({ id: "adm-category", label: "Категория", choices: [] });
  const priceField = createFormField({ id: "adm-price", label: "Цена, ₽", placeholder: "1200", inputMode: "numeric", narrow: true });
  productForm.append(nameField, categoryField, priceField);
  productForm.append(createButton({ text: "Сохранить", variant: "primary", type: "submit" }));
  productForm.append(createButton({ text: "Сбросить форму", variant: "ghost", onClick: actions.onResetProductForm }));
  productForm.addEventListener("submit", function (event) {
    event.preventDefault();
    actions.onSaveProduct();
  });
  productCard.append(productForm);
  const productNote = createNotification();
  productCard.append(productNote);
  productsBlock.append(productCard);

  const productsTable = document.createElement("div");
  productsBlock.append(productsTable);
  node.append(productsBlock);
  blocks.products = productsBlock;

  const categoriesBlock = document.createElement("div");
  categoriesBlock.className = "hidden";
  const categoryGrid = document.createElement("div");
  categoryGrid.className = "admin-grid";

  const addCard = document.createElement("div");
  addCard.className = "card";
  const addTitle = document.createElement("h3");
  addTitle.textContent = "Добавить категорию";
  addCard.append(addTitle);
  const addForm = document.createElement("form");
  addForm.className = "form";
  addForm.noValidate = true;
  const addField = createFormField({ id: "adm-cat-add", label: "Название категории", placeholder: "Аксессуары" });
  addForm.append(addField);
  addForm.append(createButton({ text: "Добавить", variant: "primary", type: "submit", wide: true }));
  addForm.addEventListener("submit", function (event) {
    event.preventDefault();
    actions.onAddCategory();
  });
  addCard.append(addForm);
  const addNote = createNotification();
  addCard.append(addNote);

  const renameCard = document.createElement("div");
  renameCard.className = "card";
  const renameTitle = document.createElement("h3");
  renameTitle.textContent = "Переименовать категорию";
  renameCard.append(renameTitle);
  const renameForm = document.createElement("form");
  renameForm.className = "form";
  renameForm.noValidate = true;
  const oldField = createFormField({ id: "adm-cat-old", label: "Текущая категория", choices: [] });
  const newField = createFormField({ id: "adm-cat-new", label: "Новое название", placeholder: "Для дома" });
  renameForm.append(oldField, newField);
  renameForm.append(createButton({ text: "Переименовать", variant: "primary", type: "submit", wide: true }));
  renameForm.addEventListener("submit", function (event) {
    event.preventDefault();
    actions.onRenameCategory();
  });
  renameCard.append(renameForm);
  const renameNote = createNotification();
  renameCard.append(renameNote);

  categoryGrid.append(addCard, renameCard);
  categoriesBlock.append(categoryGrid);
  const categoryList = document.createElement("div");
  categoryList.className = "category-list";
  categoriesBlock.append(categoryList);
  const listNote = createNotification();
  categoriesBlock.append(listNote);
  node.append(categoriesBlock);
  blocks.categories = categoriesBlock;

  const ordersBlock = document.createElement("div");
  ordersBlock.className = "hidden";
  const filterCard = document.createElement("div");
  filterCard.className = "card";
  const filterRow = document.createElement("div");
  filterRow.className = "row";
  const paymentField = createFormField({
    id: "adm-filter-payment",
    label: "Оплата",
    choices: [
      { value: "ALL", label: "Все" },
      { value: "PAID", label: "Оплаченные" },
      { value: "UNPAID", label: "Неоплаченные" }
    ]
  });
  const stageField = createFormField({
    id: "adm-filter-stage",
    label: "Стадия обработки",
    choices: [
      { value: "ALL", label: "Все стадии" },
      { value: "NEW", label: "NEW" },
      { value: "PROCESSING", label: "PROCESSING" },
      { value: "SHIPPED", label: "SHIPPED" },
      { value: "COMPLETED", label: "COMPLETED" }
    ]
  });
  filterRow.append(paymentField, stageField);
  filterCard.append(filterRow);
  ordersBlock.append(filterCard);
  const ordersNote = createNotification();
  ordersBlock.append(ordersNote);
  const ordersList = document.createElement("div");
  ordersList.className = "order-list";
  ordersBlock.append(ordersList);
  node.append(ordersBlock);
  blocks.orders = ordersBlock;

  const analyticsBlock = document.createElement("div");
  analyticsBlock.className = "hidden";
  node.append(analyticsBlock);
  blocks.analytics = analyticsBlock;

  const nameInput = fieldControl(nameField);
  const categorySelect = fieldControl(categoryField);
  const priceInput = fieldControl(priceField);
  const addInput = fieldControl(addField);
  const oldSelect = fieldControl(oldField);
  const newInput = fieldControl(newField);
  const paymentSelect = fieldControl(paymentField);
  const stageSelect = fieldControl(stageField);

  paymentSelect.addEventListener("change", actions.onOrderFilterChange);
  stageSelect.addEventListener("change", actions.onOrderFilterChange);

  function showTab(key) {
    Object.keys(blocks).forEach(function (name) {
      blocks[name].classList.toggle("hidden", name !== key);
      tabButtons[name].classList.toggle("active", name === key);
    });
  }

  function update(vm) {
    const choices = vm.categories.map(function (name) {
      return { value: name, label: name };
    });
    setFieldChoices(categoryField, choices);
    setFieldChoices(oldField, choices);

    if (vm.products.length === 0) {
      productsTable.replaceChildren(createEmptyState({
        title: "Товаров нет",
        note: "Добавьте первый товар через форму выше"
      }));
    } else {
      productsTable.replaceChildren(createDataTable({
        columns: [
          { label: "ID" },
          { label: "Название" },
          { label: "Категория" },
          { label: "Цена", numeric: true },
          { label: "Состояние" },
          { label: "Действия" }
        ],
        rows: vm.products.map(function (product) {
          return createAdminProductRow({
            product: product,
            onSelect: actions.onSelectProduct,
            onArchive: actions.onArchiveProduct,
            onDelete: actions.onDeleteProduct
          });
        })
      }));
    }

    if (vm.categoryRows.length === 0) {
      categoryList.replaceChildren(createEmptyState({ title: "Категорий нет", note: "Добавьте первую категорию" }));
    } else {
      categoryList.replaceChildren.apply(categoryList, vm.categoryRows.map(function (row) {
        const box = document.createElement("div");
        box.className = "category-row";
        const label = document.createElement("span");
        label.textContent = row.name + " — товаров: " + row.count;
        box.append(label);
        box.append(createButton({
          text: "Удалить",
          variant: "danger",
          size: "sm",
          onClick: function () {
            actions.onDeleteCategory(row.name);
          }
        }));
        return box;
      }));
    }

    if (vm.orderItems.length === 0) {
      ordersList.replaceChildren(createEmptyState({
        title: "Заказов не найдено",
        note: "Измените фильтры оплаты или стадии"
      }));
    } else {
      ordersList.replaceChildren.apply(ordersList, vm.orderItems.map(function (item) {
        return createOrderCard({
          order: item.order,
          paid: item.paid,
          stage: item.stage,
          stageVariant: item.stageVariant,
          stages: STAGES,
          onStageChange: actions.onStageChange
        });
      }));
    }
  }

  return {
    node: node,
    update: update,
    analyticsSlot: analyticsBlock,
    showTab: showTab,
    readProductForm: function () {
      return { name: nameInput.value, category: categorySelect.value, price: priceInput.value };
    },
    fillProductForm: function (product) {
      nameInput.value = product.name;
      categorySelect.value = product.category;
      priceInput.value = String(product.price);
    },
    clearProductForm: function () {
      nameInput.value = "";
      priceInput.value = "";
    },
    setFormTitle: function (editingId) {
      formTitle.textContent = editingId === null ? "Новый товар" : "Редактирование товара ID " + editingId;
    },
    readCategoryAdd: function () {
      return addInput.value;
    },
    clearCategoryAdd: function () {
      addInput.value = "";
    },
    readRename: function () {
      return { oldName: oldSelect.value, newName: newInput.value };
    },
    clearRename: function () {
      newInput.value = "";
    },
    readOrderFilters: function () {
      return { payment: paymentSelect.value, stage: stageSelect.value };
    },
    notifyGeneral: function (text, type) {
      setNotification(generalNote, text, type);
    },
    notifyProduct: function (text, type) {
      setNotification(productNote, text, type);
    },
    notifyCategoryAdd: function (text, type) {
      setNotification(addNote, text, type);
    },
    notifyRename: function (text, type) {
      setNotification(renameNote, text, type);
    },
    notifyCategoryList: function (text, type) {
      setNotification(listNote, text, type);
    },
    notifyOrders: function (text, type) {
      setNotification(ordersNote, text, type);
    }
  };
}