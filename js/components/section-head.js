export function createSectionHead(options) {
  const box = document.createElement("div");
  box.className = "section-head";

  const title = document.createElement("h2");
  title.textContent = options.title;
  box.append(title);

  if (options.subtitle) {
    const sub = document.createElement("p");
    sub.className = "section-sub";
    sub.textContent = options.subtitle;
    box.append(sub);
  }
  return box;
}