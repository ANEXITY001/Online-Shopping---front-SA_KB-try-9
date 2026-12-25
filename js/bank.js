import { CREDIT_RATE, PAYMENT_METHODS } from "./constants.js";
import { parseAmount, isMoney } from "./validators.js";
import * as store from "./store.js";

export function isPaymentTransaction(transaction) {
  return transaction.type === "PAYMENT_DEBIT" || transaction.type === "PAYMENT_CREDIT";
}

export function getPaidOrderIds() {
  let ids = [];
  let bank = store.getBank();
  if (bank === null) {
    return ids;
  }
  for (let i = 0; i < bank.transactions.length; i++) {
    let transaction = bank.transactions[i];
    if (!isPaymentTransaction(transaction) || transaction.orderId === null) {
      continue;
    }
    if (store.findOrderById(transaction.orderId) === null) {
      continue;
    }
    if (ids.indexOf(transaction.orderId) === -1) {
      ids.push(transaction.orderId);
    }
  }
  return ids;
}

export function isOrderPaid(orderId) {
  return getPaidOrderIds().indexOf(orderId) !== -1;
}

export function getAvailableCredit() {
  let bank = store.getBank();
  if (bank === null) {
    return null;
  }
  return bank.creditLimit - bank.creditDebt;
}

function nextTransactionId(bank) {
  let maxId = 0;
  for (let i = 0; i < bank.transactions.length; i++) {
    if (bank.transactions[i].id > maxId) {
      maxId = bank.transactions[i].id;
    }
  }
  return maxId + 1;
}

function buildBank(bank, newDebit, newDebt, type, amount, interest, orderId) {
  let transaction = {
    id: nextTransactionId(bank),
    createdAt: new Date().toISOString(),
    type: type,
    amount: amount,
    interest: interest,
    orderId: orderId,
    debitAfter: newDebit,
    debtAfter: newDebt
  };
  return {
    userEmail: bank.userEmail,
    debitBalance: newDebit,
    creditLimit: bank.creditLimit,
    creditDebt: newDebt,
    transactions: bank.transactions.concat([transaction])
  };
}

function requireBank() {
  let bank = store.getBank();
  if (!store.isLoggedIn() || bank === null) {
    return null;
  }
  return bank;
}

export function topUp(amountText) {
  let bank = requireBank();
  if (bank === null) {
    return { ok: false, message: "Сначала войдите в личный кабинет" };
  }
  let amount = parseAmount(amountText);
  if (amount === null) {
    return { ok: false, message: "Введите целое положительное число рублей" };
  }
  let newDebit = bank.debitBalance + amount;
  if (!Number.isSafeInteger(newDebit)) {
    return { ok: false, message: "Сумма слишком большая" };
  }
  let next = buildBank(bank, newDebit, bank.creditDebt, "TOP_UP", amount, 0, null);
  if (!store.commitBank(next)) {
    return { ok: false, message: "Не удалось сохранить счета" };
  }
  return { ok: true, message: "Пополнение выполнено" };
}

export function creditToDebit(amountText) {
  let bank = requireBank();
  if (bank === null) {
    return { ok: false, message: "Сначала войдите в личный кабинет" };
  }
  let amount = parseAmount(amountText);
  if (amount === null) {
    return { ok: false, message: "Введите целое положительное число рублей" };
  }
  let interest = Math.round(amount * CREDIT_RATE);
  if (amount + interest > bank.creditLimit - bank.creditDebt) {
    return { ok: false, message: "Недостаточно доступного кредита с учётом процентов" };
  }
  let newDebit = bank.debitBalance + amount;
  let newDebt = bank.creditDebt + amount + interest;
  if (!Number.isSafeInteger(newDebit) || !Number.isSafeInteger(newDebt)) {
    return { ok: false, message: "Сумма слишком большая" };
  }
  let next = buildBank(bank, newDebit, newDebt, "CREDIT_TO_DEBIT", amount, interest, null);
  if (!store.commitBank(next)) {
    return { ok: false, message: "Не удалось сохранить счета" };
  }
  return { ok: true, message: "Перевод выполнен" };
}

export function debitToCredit(amountText) {
  let bank = requireBank();
  if (bank === null) {
    return { ok: false, message: "Сначала войдите в личный кабинет" };
  }
  let amount = parseAmount(amountText);
  if (amount === null) {
    return { ok: false, message: "Введите целое положительное число рублей" };
  }
  if (bank.creditDebt === 0) {
    return { ok: false, message: "Задолженности нет" };
  }
  if (amount > bank.creditDebt) {
    return { ok: false, message: "Сумма больше задолженности" };
  }
  if (amount > bank.debitBalance) {
    return { ok: false, message: "Недостаточно средств на Debit" };
  }
  let next = buildBank(bank, bank.debitBalance - amount, bank.creditDebt - amount, "DEBIT_TO_CREDIT", amount, 0, null);
  if (!store.commitBank(next)) {
    return { ok: false, message: "Не удалось сохранить счета" };
  }
  return { ok: true, message: "Погашение выполнено" };
}

export function payOrder(orderId) {
  let bank = requireBank();
  let profile = store.getProfile();
  if (bank === null || profile === null) {
    return { ok: false, message: "Сначала войдите в личный кабинет" };
  }
  let order = store.findOrderById(orderId);
  if (order === null || order.userEmail !== profile.email) {
    return { ok: false, message: "Заказ не найден" };
  }
  if (isOrderPaid(orderId)) {
    return { ok: false, message: "Заказ уже оплачен" };
  }
  if (PAYMENT_METHODS.indexOf(order.paymentMethod) === -1) {
    return { ok: false, message: "Неверный способ оплаты" };
  }
  let total = order.total;
  if (!isMoney(total)) {
    return { ok: false, message: "Неверная сумма заказа" };
  }

  let newDebit = bank.debitBalance;
  let newDebt = bank.creditDebt;
  let interest = 0;
  let type = "";

  if (order.paymentMethod === "Debit") {
    if (total > bank.debitBalance) {
      return { ok: false, message: "Недостаточно средств на Debit" };
    }
    newDebit = bank.debitBalance - total;
    type = "PAYMENT_DEBIT";
  } else {
    interest = Math.round(total * CREDIT_RATE);
    if (total + interest > bank.creditLimit - bank.creditDebt) {
      return { ok: false, message: "Недостаточно доступного кредита с учётом процентов" };
    }
    newDebt = bank.creditDebt + total + interest;
    type = "PAYMENT_CREDIT";
  }

  let next = buildBank(bank, newDebit, newDebt, type, total, interest, orderId);
  if (!store.commitBank(next)) {
    return { ok: false, message: "Не удалось сохранить оплату" };
  }
  return { ok: true, message: "Учебная оплата выполнена" };
}