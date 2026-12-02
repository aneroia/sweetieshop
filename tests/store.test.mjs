import test from "node:test";
import assert from "node:assert/strict";
import { cookies } from "../data.js";
import {
  wrap,
  shortestStep,
  sanitize,
  changeQuantity,
  cookieCount,
  total,
  pricing,
  priceCookies,
} from "../store.js";
test("carousel wraps both ends without a long rotation", () => {
  assert.equal(wrap(-1, 6), 5);
  assert.equal(wrap(6, 6), 0);
  assert.equal(shortestStep(0, 5, 6), -1);
  assert.equal(shortestStep(5, 0, 6), 1);
  assert.equal(wrap(25, 6), 1);
});
test("legacy carts preserve all cookies without a box-size constraint", () => {
  const s = sanitize({
    size: 6,
    items: {
      [cookies[0].id]: 4,
      [cookies[1].id]: 8,
      unknown: 1,
      "raspberry-cake": 100,
      "pistachio-choux": 1.5,
    },
  });
  assert.equal(cookieCount(s), 12);
  assert.equal(s.items[cookies[1].id], 8);
  assert.equal(s.items.unknown, undefined);
  assert.equal(s.items["raspberry-cake"], 100);
  assert.equal(s.items["pistachio-choux"], undefined);
  assert.deepEqual(sanitize(null), { items: {} });
  assert.deepEqual(sanitize({ size: 100, items: { pistachio: -2 } }), {
    items: {},
  });
});
test("one cookie, five cookies and more than six are valid purchases", () => {
  const s = sanitize(null);
  assert.equal(changeQuantity(s, cookies[0].id, 1), true);
  assert.equal(total(s), 320);
  assert.equal(changeQuantity(s, cookies[0].id, 4), true);
  assert.equal(cookieCount(s), 5);
  assert.equal(total(s), 1472);
  assert.equal(changeQuantity(s, cookies[1].id, 2), true);
  assert.equal(cookieCount(s), 7);
  assert.equal(total(s), 1952);
  assert.equal(changeQuantity(s, "raspberry-cake", 1), true);
  assert.equal(total(s), 1952 + 890);
  assert.equal(changeQuantity(s, "bad-id", 1), false);
  assert.equal(changeQuantity(s, cookies[0].id, 0.5), false);
  assert.equal(changeQuantity(s, cookies[0].id, -10), false);
});
test("all flavors cost 320 and discounts apply only to cookies", () => {
  assert.ok(cookies.every((p) => p.price === 320));
  const s = sanitize({
    items: { [cookies[0].id]: 2, [cookies[1].id]: 2, "raspberry-cake": 1 },
  });
  assert.equal(pricing(s).subtotal, 1280 + 890);
  assert.equal(pricing(s).discount, 128);
  assert.equal(total(s), 1152 + 890);
  changeQuantity(s, cookies[1].id, -1);
  assert.equal(pricing(s).discount, 0);
  assert.equal(total(s), 960 + 890);
});
test("sets and individual remainders produce the best valid price", () => {
  assert.equal(priceCookies(0).amount, 0);
  assert.equal(priceCookies(3).discount, 0);
  assert.equal(priceCookies(4).amount, 1152);
  assert.equal(priceCookies(6).amount, 1632);
  assert.deepEqual(priceCookies(10).sets, { 4: 1, 6: 1 });
  assert.equal(priceCookies(10).amount, 2784);
  assert.equal(priceCookies(12).amount, 3264);
  for (let n = 0; n <= 40; n++) {
    let best = n * 320;
    for (let fours = 0; fours * 4 <= n; fours++)
      for (let sixes = 0; fours * 4 + sixes * 6 <= n; sixes++) {
        best = Math.min(
          best,
          fours * 1152 + sixes * 1632 + (n - fours * 4 - sixes * 6) * 320,
        );
      }
    assert.equal(priceCookies(n).amount, best, `quantity ${n}`);
  }
  assert.throws(() => priceCookies(-1), RangeError);
  assert.throws(() => priceCookies(1.5), RangeError);
});
