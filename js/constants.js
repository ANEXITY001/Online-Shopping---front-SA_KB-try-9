export const KEYS = {
  profile: "os_profile",
  catalog: "os_catalog",
  cart: "os_cart",
  orders: "os_orders",
  bank: "os_bank",
  stages: "os_order_admin"
};

export const ALL_CATEGORY = "Все товары";
export const START_CATEGORIES = ["Электроника", "Одежда", "Дом"];
export const SEED_FILE = "./products.json";

export const INITIAL_DEBIT = 10000;
export const CREDIT_LIMIT = 30000;
export const CREDIT_RATE = 0.1;

export const PAYMENT_METHODS = ["Debit", "Credit"];
export const STAGES = ["NEW", "PROCESSING", "SHIPPED", "COMPLETED"];
export const NEXT_STAGE = {
  NEW: "PROCESSING",
  PROCESSING: "SHIPPED",
  SHIPPED: "COMPLETED"
};

export const ORDER_CREATED = "DEMO_CREATED";
export const ORDER_PAID = "DEMO_PAID";

export const GOOGLE_CLIENT_ID = "469964262613-3rqati8cq3ftbpss71q45q7a9d6rhft8.apps.googleusercontent.com";