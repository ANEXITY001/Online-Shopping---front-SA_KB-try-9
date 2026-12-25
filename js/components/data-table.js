export function createDataTable(options) {
  const wrap = document.createElement("div");
  wrap.className = "table-wrap";

  const table = document.createElement("table");
  table.className = "table";

  const head = document.createElement("thead");
  const headRow = document.createElement("tr");
  for (let i = 0; i < options.columns.length; i++) {
    const th = document.createElement("th");
    th.textContent = options.columns[i].label;
    if (options.columns[i].numeric) {
      th.className = "num";
    }
    headRow.append(th);
  }
  head.append(headRow);
  table.append(head);

  const body = document.createElement("tbody");
  body.replaceChildren.apply(body, options.rows);
  table.append(body);
  wrap.append(table);
  return wrap;
}

export function createCell(text, numeric) {
  const td = document.createElement("td");
  if (numeric) {
    td.className = "num";
  }
  if (text instanceof Node) {
    td.append(text);
  } else {
    td.textContent = text;
  }
  return td;
}