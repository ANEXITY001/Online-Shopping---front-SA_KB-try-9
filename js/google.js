import { GOOGLE_CLIENT_ID } from "./constants.js";

let initialized = false;

export function getOrigin() {
  return window.location.origin;
}

export function isSecureContext() {
  return window.location.protocol === "https:" || window.location.protocol === "http:";
}

export function isClientIdValid() {
  const clientId = GOOGLE_CLIENT_ID.trim();
  if (clientId === "" || clientId.indexOf("ВСТАВЬТЕ") === 0) {
    return false;
  }
  return /^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$/i.test(clientId);
}

export function googleLoaded() {
  return typeof google !== "undefined" && google.accounts && google.accounts.id;
}

export function startGoogleSignIn(container, onCredential) {
  if (!isSecureContext()) {
    return { ok: false, loaded: false, message: "Google работает только по http:// или https://. Запустите проект через Live Server или откройте GitHub Pages." };
  }
  if (!isClientIdValid()) {
    return { ok: false, loaded: false, message: "Client ID не указан или неверен. Вставьте его в js/constants.js." };
  }
  if (!googleLoaded()) {
    return { ok: false, loaded: false, message: "Скрипт Google не загрузился. Проверьте интернет и блокировщики, затем нажмите «Повторить»." };
  }
  if (!initialized) {
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID.trim(),
      callback: onCredential,
      auto_select: false,
      cancel_on_tap_outside: true
    });
    initialized = true;
  }
  google.accounts.id.renderButton(container, {
    theme: "outline",
    size: "large",
    shape: "rectangular",
    text: "signup_with",
    locale: "ru",
    width: 320
  });
  return { ok: true, loaded: true, message: "Готово. Origin: " + getOrigin() };
}

export function stopGoogleSession() {
  if (googleLoaded()) {
    google.accounts.id.disableAutoSelect();
  }
}