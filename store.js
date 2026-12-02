import { products, cookies, cookiePrice, cookieBundles } from "./data.js";
export const wrap = (value, length) => ((value % length) + length) % length;
export function shortestStep(current, target, length) {
  let d = wrap(target - current, length);
  return d > length / 2 ? d - length : d;
}
export function sanitize(raw) {
  const items = {};
  for (const p of products) {
    const n = raw?.items?.[p.id];
    if (!Number.isSafeInteger(n) || n < 1) continue;
    items[p.id] = Math.min(n, 999);
  }
  return { items };
}
export const cookieCount = (state) =>
  products
    .filter((p) => p.category === "cookies")
    .reduce((n, p) => n + (state.items[p.id] || 0), 0);
export function priceCookies(quantity) {
  if (
    !Number.isSafeInteger(quantity) ||
    quantity < 0 ||
    quantity > 999 * cookies.length
  )
    throw new RangeError("Invalid cookie quantity");
  const costs = new Float64Array(quantity + 1),
    choices = new Uint8Array(quantity + 1);
  for (let count = 1; count <= quantity; count++) {
    costs[count] = costs[count - 1] + cookiePrice;
    choices[count] = 1;
    for (const bundle of cookieBundles) {
      if (count < bundle.size) continue;
      const candidate = costs[count - bundle.size] + bundle.price;
      if (candidate < costs[count]) {
        costs[count] = candidate;
        choices[count] = bundle.size;
      }
    }
  }
  const sets = Object.fromEntries(
    cookieBundles.map((bundle) => [bundle.size, 0]),
  );
  let singles = 0;
  for (let remaining = quantity; remaining > 0;) {
    const size = choices[remaining];
    if (size === 1) singles++;
    else sets[size]++;
    remaining -= size;
  }
  return {
    quantity,
    subtotal: quantity * cookiePrice,
    amount: costs[quantity],
    discount: quantity * cookiePrice - costs[quantity],
    sets,
    singles,
  };
}
export function pricing(state) {
  const cookiePricing = priceCookies(cookieCount(state));
  const subtotal = products.reduce(
    (sum, p) => sum + p.price * (state.items[p.id] || 0),
    0,
  );
  return {
    ...cookiePricing,
    subtotal,
    total: subtotal - cookiePricing.discount,
  };
}
export const total = (state) => pricing(state).total;
export function changeQuantity(state, id, delta) {
  const p = products.find((p) => p.id === id);
  if (!p || !Number.isSafeInteger(delta)) return false;
  const current = state.items[id] || 0,
    next = current + delta;
  if (next < 0 || !Number.isSafeInteger(next) || next > 999) return false;
  if (next === 0) delete state.items[id];
  else state.items[id] = next;
  return true;
}
