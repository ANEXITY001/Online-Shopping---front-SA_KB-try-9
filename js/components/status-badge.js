export function createStatusBadge(options) {
  const node = document.createElement("span");
  node.className = "badge" + (options.variant ? " badge--" + options.variant : "");
  node.textContent = options.text;
  return node;
}