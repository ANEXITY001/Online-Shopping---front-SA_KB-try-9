export function formatMoney(value) {
  return value.toLocaleString("ru-RU") + " ₽";
}

export function formatAverage(value) {
  return value.toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " ₽";
}

export function formatDate(value) {
  return new Date(value).toLocaleString("ru-RU");
}