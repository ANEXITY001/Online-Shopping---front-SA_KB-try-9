import { isNameValid, isEmailValid, normalizeEmail } from "./validators.js";
import * as store from "./store.js";

export function register(name, email) {
  let trimmedName = name.trim();
  let normalized = normalizeEmail(email);
  if (!isNameValid(trimmedName)) {
    return { ok: false, message: "Имя: минимум 2 символа" };
  }
  if (normalized === "" || !isEmailValid(normalized)) {
    return { ok: false, message: "Введите корректный email" };
  }
  let profile = store.getProfile();
  if (profile !== null) {
    return { ok: false, message: "Профиль уже создан: " + profile.email + ". Войдите по этому email" };
  }
  if (!store.commitProfile({ name: trimmedName, email: normalized })) {
    return { ok: false, message: "Не удалось сохранить профиль" };
  }
  store.setLoggedIn(true);
  let bankResult = store.loadBank();
  return { ok: true, message: bankResult.message, bankOk: bankResult.ok };
}

export function login(email) {
  let normalized = normalizeEmail(email);
  let profile = store.getProfile();
  if (profile === null || normalized !== profile.email) {
    return { ok: false, message: "Профиль не найден" };
  }
  store.setLoggedIn(true);
  let bankResult = store.loadBank();
  return { ok: true, message: bankResult.message, bankOk: bankResult.ok };
}

export function logout() {
  store.setLoggedIn(false);
  store.setAdmin(false);
  store.clearBankSession();
  return { ok: true, message: "" };
}

export function decodeGoogleToken(token) {
  let payload = token.split(".")[1];
  let json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
  let bytes = Uint8Array.from(json, function (char) {
    return char.charCodeAt(0);
  });
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function applyGoogleCredential(credential) {
  let data = null;
  try {
    data = decodeGoogleToken(credential);
  } catch (error) {
    return { ok: false, message: "Не удалось прочитать ответ Google. Попробуйте ещё раз" };
  }
  if (data === null || typeof data.email !== "string" || data.email === "") {
    return { ok: false, message: "Google не передал email профиля" };
  }
  let email = normalizeEmail(data.email);
  let profile = store.getProfile();
  if (profile !== null && profile.email !== email) {
    return { ok: false, message: "Профиль уже создан: " + profile.email + ". Войдите по этому email" };
  }
  if (profile === null) {
    let name = data.name;
    if (typeof name !== "string" || name.trim().length < 2) {
      name = email.split("@")[0];
    }
    if (!store.commitProfile({ name: name, email: email, provider: "google" })) {
      return { ok: false, message: "Не удалось сохранить профиль" };
    }
  }
  store.setLoggedIn(true);
  let bankResult = store.loadBank();
  return { ok: true, message: bankResult.message, bankOk: bankResult.ok };
}