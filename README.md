# Online Shopping — Frontend v9.0 (Component-Based Architecture)

Интерфейс собран из переиспользуемых функций-компонентов и страниц.
Доменные модули (ТЗ №7) и дизайн-система (ТЗ №8) не изменялись:
компоненты используют те же CSS-классы, поэтому папка styles/ осталась прежней.

## Запуск
1. Открыть папку проекта в VS Code.
2. Live Server → правый клик по index.html → Open with Live Server.
3. Адрес: http://127.0.0.1:5500 · после замены файлов Ctrl+F5.
4. GitHub Pages: https://<логин>.github.io/<репозиторий>/

## Дерево проекта
index.html
products.json
styles/ main, tokens, base, layout, components, pages, responsive, utilities
js/
main.js запуск, действия, сборка моделей представления
ui.js оболочка: Header, Navigation, Footer, переключение экранов
format.js formatMoney / formatAverage / formatDate
constants.js validators.js storage.js store.js
catalog.js cart.js account.js orders.js bank.js admin.js analytics.js google.js
components/
button.js status-badge.js notification.js empty-state.js
form-field.js section-head.js data-table.js
product-card.js cart-item.js cart-summary.js order-card.js
bank-account-card.js transaction-row.js admin-product-row.js
metric-card.js rating-row.js
pages/
catalog-page.js cart-page.js checkout-page.js account-page.js
orders-page.js bank-page.js admin-page.js analytics-page.js


## Направление зависимостей
main → ui → pages → components → format
main → доменные модули → store → storage → constants
Компоненты не импортируют main, pages и модули записи данных.
Доменные модули не импортируют UI. Циклов нет.

## Контракты компонентов
| Компонент | Данные | Действие | Где используется |
|---|---|---|---|
| Button | text, kind, variant, size, wide, type, disabled, active | onClick | все разделы, навигация, чипы, вкладки |
| StatusBadge | text, variant | — | каталог, корзина, заказы, банк, админка |
| Notification | create + setNotification(text, type) | — | каталог, корзина, checkout, кабинет, банк, админка, аналитика |
| EmptyState | title, note | — | каталог, корзина, история, банк, админка, аналитика |
| FormField | id, label, type, choices, placeholder, value | setFieldError / setFieldChoices | каталог, корзина, checkout, кабинет, банк, админка |
| SectionHead | title, subtitle | — | все страницы |
| DataTable | columns, rows (tr) | — | банк, админка, аналитика |
| ProductCard | product | onSelect(id), onAdd(id) | CatalogPage |
| CartItem | line | onPlus(id), onMinus(id), onRemove(id) | CartPage |
| CartSummary | positions, units, total, canCheckout, hint | onCheckout | CartPage |
| OrderCard | order, paid, stage, stages | onPay(id), onStageChange(id, stage) | OrdersPage, AdminPage |
| BankAccountCard | title, value, note, variant, badge, meta | — | BankPage (Debit и Credit) |
| TransactionRow | transaction | — | BankPage |
| AdminProductRow | product | onSelect / onArchive / onDelete (id) | AdminPage |
| MetricCard | label, value, variant | — | AnalyticsPage, AccountPage |
| RatingRow | productId, name, quantity | — | AnalyticsPage |

## Карта переноса
| Было (ui.js v8) | Стало |
|---|---|
| el / btn / badge | components/button.js, status-badge.js |
| showMessage | components/notification.js |
| emptyState / notice | components/empty-state.js |
| buildTable | components/data-table.js |
| renderCatalog + карточка | pages/catalog-page.js + components/product-card.js |
| renderCart + строка | pages/cart-page.js + components/cart-item.js |
| итоги корзины | components/cart-summary.js |
| buildOrderCard | components/order-card.js |
| renderBank + карточки счетов | pages/bank-page.js + components/bank-account-card.js |
| строки операций | components/transaction-row.js |
| renderAdminProducts | pages/admin-page.js + components/admin-product-row.js |
| renderAnalytics | pages/analytics-page.js + components/metric-card.js, rating-row.js |
| formatMoney / formatAverage / formatDate | js/format.js |
| dom-объект и статическая разметка | pages/* создают элементы один раз |
| шапка, навигация, подвал из index.html | js/ui.js (Header, Navigation, Footer) |

## Правила обновления
Страница создаёт постоянную разметку и формы один раз; метод update(vm)
заменяет только списки (replaceChildren) и тексты. Введённые значения и фокус
не сбрасываются при обновлении соседних блоков. Обработчики форм и навигации
навешиваются один раз при создании; новые элементы списков получают свои
обработчики при создании. Каждый вызов компонента возвращает новый DOM-узел.
Пользовательские строки выводятся через textContent.

## Данные и правила
Шесть ключей без изменений: os_profile, os_catalog, os_cart, os_orders,
os_bank, os_order_admin. Debit 10 000, лимит 30 000, разовые 10% Math.round.
Оплата определяется операциями PAYMENT_DEBIT / PAYMENT_CREDIT.
Стадии NEW → PROCESSING → SHIPPED → COMPLETED. isLoggedIn и isAdmin временные.

## Учебный профиль
Алексей / student@example.com, адрес «Учебная, 10».
Админ-режим: Личный кабинет → «Режим администратора».