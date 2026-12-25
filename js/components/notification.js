export function createNotification() {
  const node = document.createElement("p");
  node.className = "message";
  node.setAttribute("role", "status");
  node.setAttribute("aria-live", "polite");
  return node;
}

export function setNotification(node, text, type) {
  node.textContent = text || "";
  if (type === "success") {
    node.classList.add("ok");
  } else {
    node.classList.remove("ok");
  }
}