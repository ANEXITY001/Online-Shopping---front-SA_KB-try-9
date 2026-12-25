const KIND_CLASS = {
  chip: "chip",
  tab: "tab",
  nav: "nav-btn",
  badge: "badge"
};

export function createButton(options) {
  const node = document.createElement("button");
  node.type = options.type === "submit" ? "submit" : "button";

  const base = KIND_CLASS[options.kind] || "btn";
  let className = base;
  if (options.variant) {
    className += " " + base + "--" + options.variant;
  }
  if (base === "btn" && options.size) {
    className += " btn--" + options.size;
  }
  if (base === "btn" && options.wide) {
    className += " btn--wide";
  }
  if (options.active) {
    className += " active";
  }
  node.className = className;
  node.textContent = options.text;

  if (options.disabled) {
    node.disabled = true;
  }
  if (options.title) {
    node.title = options.title;
  }
  if (options.onClick) {
    node.addEventListener("click", options.onClick);
  }
  return node;
}