export function createEmptyState(options) {
  const box = document.createElement("div");
  box.className = "empty-state full-span";

  const title = document.createElement("strong");
  title.textContent = options.title;
  box.append(title);

  if (options.note) {
    const note = document.createElement("span");
    note.textContent = options.note;
    box.append(note);
  }
  return box;
}