export function trimText(value) {
  return value.trim();
}

export function normalizeEmail(value) {
  return value.trim().toLowerCase();
}

export function isNameValid(value) {
  return value.trim().length >= 2;
}

export function isAddressValid(value) {
  return value.trim().length >= 5;
}

export function isEmailValid(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function isMoney(value) {
  return Number.isSafeInteger(value) && value > 0;
}

export function isQuantity(value) {
  return Number.isSafeInteger(value) && value > 0;
}

export function parseAmount(text) {
  let trimmed = text.trim();
  if (trimmed === "") {
    return null;
  }
  let value = Number(trimmed);
  if (!isMoney(value)) {
    return null;
  }
  return value;
}

export function parsePriceFilter(text) {
  let trimmed = text.trim();
  if (trimmed === "") {
    return { ok: true, value: null };
  }
  let value = Number(trimmed);
  if (!Number.isFinite(value) || value < 0) {
    return { ok: false, value: null };
  }
  return { ok: true, value: value };
}