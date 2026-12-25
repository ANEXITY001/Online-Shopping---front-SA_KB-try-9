import { createButton } from "../components/button.js";
import { createNotification, setNotification } from "../components/notification.js";
import { createFormField, fieldControl } from "../components/form-field.js";
import { createSectionHead } from "../components/section-head.js";
import { createMetricCard } from "../components/metric-card.js";

export function createAccountPage(actions) {
  const node = document.createElement("section");
  node.className = "view hidden";

  const authBlock = document.createElement("div");
  authBlock.append(createSectionHead({
    title: "Личный кабинет",
    subtitle: "Учебный профиль: один на браузер"
  }));

  const authGrid = document.createElement("div");
  authGrid.className = "auth-grid";

  const registerCard = document.createElement("div");
  registerCard.className = "card";
  const registerTitle = document.createElement("h3");
  registerTitle.textContent = "Регистрация";
  registerCard.append(registerTitle);

  const registerForm = document.createElement("form");
  registerForm.className = "form";
  registerForm.noValidate = true;
  const nameField = createFormField({ id: "acc-reg-name", label: "Имя", placeholder: "Алексей" });
  const emailField = createFormField({ id: "acc-reg-email", label: "Email", type: "email", placeholder: "student@example.com" });
  registerForm.append(nameField, emailField);
  registerForm.append(createButton({ text: "Зарегистрироваться", variant: "primary", type: "submit", wide: true }));
  registerForm.addEventListener("submit", function (event) {
    event.preventDefault();
    actions.onRegister();
  });
  registerCard.append(registerForm);

  const divider = document.createElement("div");
  divider.className = "divider";
  const dividerText = document.createElement("span");
  dividerText.textContent = "или";
  divider.append(dividerText);
  registerCard.append(divider);

  const googleBox = document.createElement("div");
  googleBox.className = "google-box";
  googleBox.id = "googleBox";
  registerCard.append(googleBox);

  const googleNote = document.createElement("p");
  googleNote.className = "google-note";
  googleNote.textContent = "Вход через Google (OAuth) — необязательный. Имя и email приходят от Google и сохраняются локально как учебный профиль.";
  registerCard.append(googleNote);

  const hint = document.createElement("div");
  hint.className = "auth-hint";
  const hintLabel = document.createElement("span");
  hintLabel.className = "auth-hint-label";
  hintLabel.textContent = "Текущий origin (его добавляют в Cloud Console):";
  const hintRow = document.createElement("div");
  hintRow.className = "auth-hint-row";
  const originValue = document.createElement("code");
  const copyBtn = createButton({ text: "Копировать", variant: "ghost", size: "sm", onClick: actions.onCopyOrigin });
  hintRow.append(originValue, copyBtn);
  const hintStatus = document.createElement("p");
  hintStatus.className = "auth-hint-status";
  const retryBtn = createButton({ text: "Повторить загрузку Google", variant: "ghost", size: "sm", onClick: actions.onRetryGoogle });
  hint.append(hintLabel, hintRow, hintStatus, retryBtn);
  registerCard.append(hint);

  const loginCard = document.createElement("div");
  loginCard.className = "card";
  const loginTitle = document.createElement("h3");
  loginTitle.textContent = "Вход";
  loginCard.append(loginTitle);

  const loginForm = document.createElement("form");
  loginForm.className = "form";
  loginForm.noValidate = true;
  const loginEmailField = createFormField({ id: "acc-login-email", label: "Email", type: "email", placeholder: "student@example.com" });
  loginForm.append(loginEmailField);
  loginForm.append(createButton({ text: "Войти", variant: "primary", type: "submit", wide: true }));
  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    actions.onLogin();
  });
  loginCard.append(loginForm);

  const authNote = createNotification();
  const resetNote = createNotification();
  loginCard.append(authNote, resetNote);

  const resetRow = document.createElement("div");
  resetRow.className = "actions";
  resetRow.append(createButton({ text: "Сбросить учебные данные", variant: "danger", wide: true, onClick: actions.onResetData }));
  loginCard.append(resetRow);

  authGrid.append(registerCard, loginCard);
  authBlock.append(authGrid);
  node.append(authBlock);

  const profileBlock = document.createElement("div");
  profileBlock.className = "hidden";
  profileBlock.append(createSectionHead({
    title: "Личный кабинет",
    subtitle: "Профиль и учебный доступ"
  }));
  const profileCard = document.createElement("div");
  profileCard.className = "card";
  const profileInfo = document.createElement("div");
  profileInfo.className = "panel";
  const profileMetrics = document.createElement("div");
  profileMetrics.className = "metrics-grid";
  const profileActions = document.createElement("div");
  profileActions.className = "actions";
  const adminBtn = createButton({ text: "Режим администратора", variant: "primary", onClick: actions.onToggleAdmin });
  profileActions.append(adminBtn);
  profileActions.append(createButton({ text: "Выйти", variant: "ghost", onClick: actions.onLogout }));
  profileCard.append(profileInfo, profileMetrics, profileActions);
  profileBlock.append(profileCard);
  node.append(profileBlock);

  const nameInput = fieldControl(nameField);
  const emailInput = fieldControl(emailField);
  const loginEmailInput = fieldControl(loginEmailField);

  function update(vm) {
    originValue.textContent = vm.google.origin;
    hintStatus.textContent = vm.google.text;
    hintStatus.classList.toggle("ok", vm.google.ok);
    retryBtn.classList.toggle("hidden", !vm.google.showRetry);

    if (!vm.isLoggedIn || !vm.profile) {
      authBlock.classList.remove("hidden");
      profileBlock.classList.add("hidden");
      return;
    }
    authBlock.classList.add("hidden");
    profileBlock.classList.remove("hidden");

    const rows = [
      { label: "Имя", value: vm.profile.name },
      { label: "Email", value: vm.profile.email }
    ];
    if (vm.profile.provider === "google") {
      rows.push({ label: "Способ входа", value: "Google (OAuth)" });
    }
    rows.push({ label: "Доступ", value: vm.isAdmin ? "Режим администратора включён" : "Покупатель" });

    const parts = rows.map(function (item) {
      const line = document.createElement("div");
      line.className = "profile-line";
      const label = document.createElement("span");
      label.textContent = item.label;
      const value = document.createElement("strong");
      value.textContent = item.value;
      line.append(label, value);
      return line;
    });
    if (vm.orderCount === 0) {
      const empty = document.createElement("p");
      empty.className = "text-muted";
      empty.textContent = "У вас пока нет заказов";
      parts.push(empty);
    }
    profileInfo.replaceChildren.apply(profileInfo, parts);
    profileMetrics.replaceChildren(createMetricCard({
      label: "Оформлено заказов",
      value: String(vm.orderCount),
      variant: "accent"
    }));
    adminBtn.textContent = vm.isAdmin ? "Выключить режим администратора" : "Режим администратора";
  }

  return {
    node: node,
    update: update,
    googleBox: googleBox,
    readRegister: function () {
      return { name: nameInput.value, email: emailInput.value };
    },
    clearRegister: function () {
      nameInput.value = "";
      emailInput.value = "";
    },
    readLogin: function () {
      return loginEmailInput.value;
    },
    clearLogin: function () {
      loginEmailInput.value = "";
    },
    clearAll: function () {
      nameInput.value = "";
      emailInput.value = "";
      loginEmailInput.value = "";
    },
    notify: function (text, type) {
      setNotification(authNote, text, type);
    },
    notifyReset: function (text) {
      setNotification(resetNote, text, "success");
    },
    setCopyLabel: function (text) {
      copyBtn.textContent = text;
    }
  };
}