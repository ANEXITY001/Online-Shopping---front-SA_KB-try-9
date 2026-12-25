export function createFormField(options) {
  const wrap = document.createElement("div");
  wrap.className = "field" + (options.grow ? " field--grow" : "") + (options.narrow ? " field--num" : "");

  const label = document.createElement("label");
  label.htmlFor = options.id;
  label.textContent = options.label;
  wrap.append(label);

  let control;
  if (options.choices) {
    control = document.createElement("select");
    fillChoices(control, options.choices);
  } else {
    control = document.createElement("input");
    control.type = options.type || "text";
    if (options.placeholder) {
      control.placeholder = options.placeholder;
    }
    if (options.inputMode) {
      control.inputMode = options.inputMode;
    }
    if (options.value !== undefined) {
      control.value = options.value;
    }
  }
  control.id = options.id;
  wrap.append(control);
  return wrap;
}

function fillChoices(select, choices) {
  select.replaceChildren();
  for (let i = 0; i < choices.length; i++) {
    const option = document.createElement("option");
    option.value = choices[i].value;
    option.textContent = choices[i].label;
    select.append(option);
  }
}

export function fieldControl(field) {
  return field.querySelector("input, select");
}

export function setFieldChoices(field, choices) {
  const select = fieldControl(field);
  const signature = choices.map(function (item) {
    return item.value;
  }).join("|");
  if (select.dataset.signature === signature) {
    return;
  }
  const kept = select.value;
  fillChoices(select, choices);
  select.dataset.signature = signature;
  const values = choices.map(function (item) {
    return item.value;
  });
  if (values.indexOf(kept) !== -1) {
    select.value = kept;
  }
}

export function setFieldError(field, text) {
  let error = field.querySelector(".message");
  if (!text) {
    if (error) {
      error.remove();
    }
    return;
  }
  if (!error) {
    error = document.createElement("p");
    error.className = "message";
    field.append(error);
  }
  error.textContent = text;
}