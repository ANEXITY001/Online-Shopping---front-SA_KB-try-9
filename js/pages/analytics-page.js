import { createNotification, setNotification } from "../components/notification.js";
import { createEmptyState } from "../components/empty-state.js";
import { createMetricCard } from "../components/metric-card.js";
import { createDataTable } from "../components/data-table.js";
import { createRatingRow } from "../components/rating-row.js";
import { formatMoney, formatAverage } from "../format.js";

export function createAnalyticsPage() {
  const node = document.createElement("div");

  const note = createNotification();
  node.append(note);

  const metrics = document.createElement("div");
  metrics.className = "metrics-grid";
  node.append(metrics);

  const title = document.createElement("h3");
  title.textContent = "Популярные товары";
  node.append(title);

  const rating = document.createElement("div");
  node.append(rating);

  function update(data) {
    if (!data.ok) {
      setNotification(note, data.message, "error");
      const box = document.createElement("div");
      box.className = "notice notice--error full-span";
      box.textContent = "Нет достоверных данных для расчёта";
      metrics.replaceChildren(box);
      rating.replaceChildren(createEmptyState({
        title: "Продаж пока нет",
        note: "Аналитика недоступна"
      }));
      return;
    }
    setNotification(note, "", "");

    metrics.replaceChildren(
      createMetricCard({ label: "Активные товары", value: String(data.active), variant: "success" }),
      createMetricCard({ label: "Архивные товары", value: String(data.archived), variant: "warning" }),
      createMetricCard({ label: "Всего заказов", value: String(data.totalOrders) }),
      createMetricCard({ label: "Оплаченные", value: String(data.paidCount), variant: "success" }),
      createMetricCard({ label: "Неоплаченные", value: String(data.unpaidCount), variant: "warning" }),
      createMetricCard({ label: "Сумма продаж", value: formatMoney(data.sales), variant: "accent" }),
      createMetricCard({ label: "Средний чек", value: formatAverage(data.average), variant: "accent" }),
      createMetricCard({ label: "Продано единиц", value: String(data.units) })
    );

    if (data.rating.length === 0) {
      rating.replaceChildren(createEmptyState({
        title: "Продаж пока нет",
        note: "Оплатите заказ, чтобы увидеть рейтинг"
      }));
      return;
    }
    rating.replaceChildren(createDataTable({
      columns: [{ label: "ID" }, { label: "Товар" }, { label: "Продано", numeric: true }],
      rows: data.rating.map(createRatingRow)
    }));
  }

  return { node: node, update: update };
}