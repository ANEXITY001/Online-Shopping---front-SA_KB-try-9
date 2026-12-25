import { KEYS } from "./constants.js";

export function saveKey(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

export function readKey(key, fallback) {
  try {
    let text = localStorage.getItem(key);
    if (text === null) {
      return { ok: true, value: fallback, missing: true };
    }
    return { ok: true, value: JSON.parse(text), missing: false };
  } catch (error) {
    return { ok: false, value: fallback, missing: false };
  }
}

export function removeKey(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    return false;
  }
}

export function clearProjectKeys() {
  removeKey(KEYS.profile);
  removeKey(KEYS.catalog);
  removeKey(KEYS.cart);
  removeKey(KEYS.orders);
  removeKey(KEYS.bank);
  removeKey(KEYS.stages);
}