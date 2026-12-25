export function createMetricCard(options) {
  const card = document.createElement("div");
  card.className = "metric" + (options.variant ? " metric--" + options.variant : "");

  const label = document.createElement("span");
  label.className = "metric__label";
  label.textContent = options.label;

  const value = document.createElement("strong");
  value.className = "metric__value";
  value.textContent = options.value;

  card.append(label, value);
  return card;
}