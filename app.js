import {
  cookies,
  products,
  money,
  period,
  cookiePrice,
  cookieBundles,
} from "./data.js";
import {
  wrap,
  shortestStep,
  sanitize,
  cookieCount,
  total,
  pricing,
  changeQuantity,
} from "./store.js";
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const storageKey = "sweetie-cart-v1";
const plusIcon =
  '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>';
let state;
try {
  state = sanitize(JSON.parse(localStorage.getItem(storageKey)));
} catch {
  state = sanitize(null);
}
let turns = 0,
  selected = 0,
  toastTimer,
  lastFocus,
  swipeStart = null,
  suppressClick = false;
const orbit = $("#orbit"),
  cart = $("#cart");
const mobileWheel = matchMedia("(max-width: 1023px)");
// Stack invisible alternatives in the same grid cell to reserve the tallest
// text at the current width and font size, including after fonts load or zoom.
function prepareFlavorText(selector, field) {
  const element = $(selector);
  const current = document.createElement("span");
  element.replaceChildren(current);
  for (const cookie of cookies) {
    const sizer = document.createElement("span");
    sizer.className = "flavor-text-sizer";
    sizer.setAttribute("aria-hidden", "true");
    sizer.textContent = cookie[field];
    element.append(sizer);
  }
  return current;
}
const flavorTitle = prepareFlavorText("#cookie-title", "name");
const flavorDescription = prepareFlavorText(
  "#cookie-description",
  "description",
);
$("#collection-period").textContent = period();
$$("[data-bundle-summary]").forEach(
  (element) =>
    (element.textContent = cookieBundles
      .map(
        (bundle) =>
          `${bundle.size} шт. — ${money(bundle.price)} (−${bundle.discountPercent}%)`,
      )
      .join(" · ")),
);
const slots = cookies.map((p, i) => {
  const slot = document.createElement("button");
  slot.className = "cookie-slot";
  slot.style.setProperty("--angle", `${i * 60}deg`);
  slot.type = "button";
  slot.setAttribute("aria-label", `Выбрать: ${p.name}`);
  slot.innerHTML = `<span class="cookie-photo"><img class="whole" src="${p.image}" alt="${p.name}, целое печенье" width="1254" height="1254" draggable="false"><img class="bitten" src="${p.bitten}" alt="" width="1254" height="1254" draggable="false" decoding="async"></span>`;
  slot.addEventListener("click", (event) => {
    if (suppressClick) return;
    if (i !== selected) select(shortestStep(selected, i, cookies.length));
    else {
      $(".bite-toggle").click();
      fillingHint.reveal(event);
    }
  });
  orbit.append(slot);
  return slot;
});
const fillingHint = createFillingHint(slots);

function createFillingHint(cookieSlots) {
  const sticker = document.createElement("span");
  sticker.className = "filling-hint";
  sticker.setAttribute("aria-hidden", "true");
  sticker.innerHTML =
    '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17V9a2 2 0 0 1 4 0v7l2-1 6 3-2 10H12l-6-8a2 2 0 0 1 3-2l3 3"/><path d="M14 2V.8M7.5 4 6 2.5M20.5 4 22 2.5"/></svg>';
  const idleMs = 10_000;
  let activeSlot, timer;
  let hidden = false,
    hovered = false,
    touching = false,
    inView = false;
  let touchTaps = 0,
    lastActivity = performance.now(),
    nextPulseAt = 0;

  function pulse() {
    sticker.classList.remove("pulse");
    void sticker.offsetWidth;
    sticker.classList.add("pulse");
  }
  sticker.addEventListener("animationend", () =>
    sticker.classList.remove("pulse"),
  );

  function schedule() {
    clearTimeout(timer);
    if (hovered || touching || !inView || document.hidden) return;
    const deadline = hidden ? lastActivity + idleMs : nextPulseAt;
    timer = setTimeout(
      () => {
        if (hovered || touching || !inView || document.hidden) return;
        const now = performance.now();
        if (hidden) {
          if (now - lastActivity < idleMs) {
            schedule();
            return;
          }
          hidden = false;
          touchTaps = 0;
          sticker.classList.remove("is-hidden");
        } else if (now < nextPulseAt) {
          schedule();
          return;
        }
        pulse();
        nextPulseAt = now + idleMs;
        schedule();
      },
      Math.max(0, deadline - performance.now()),
    );
  }
  function activity() {
    lastActivity = performance.now();
    nextPulseAt = lastActivity + idleMs;
    sticker.classList.remove("pulse");
    schedule();
  }
  function hide() {
    hidden = true;
    sticker.classList.add("is-hidden");
    activity();
  }
  for (const slot of cookieSlots) {
    slot.addEventListener("pointerenter", (event) => {
      if (
        slot !== activeSlot ||
        event.pointerType !== "mouse" ||
        !matchMedia("(hover: hover) and (pointer: fine)").matches
      )
        return;
      hovered = true;
      hide();
    });
    slot.addEventListener("pointerleave", () => {
      if (slot !== activeSlot || !hovered) return;
      hovered = false;
      activity();
    });
    slot.addEventListener(
      "pointerdown",
      () => {
        if (slot !== activeSlot) return;
        touching = true;
        activity();
      },
      { passive: true },
    );
    slot.addEventListener(
      "pointermove",
      () => {
        if (slot === activeSlot) activity();
      },
      { passive: true },
    );
    slot.addEventListener("keydown", () => {
      if (slot === activeSlot) activity();
    });
  }
  function release() {
    if (!touching) return;
    touching = false;
    activity();
  }
  document.addEventListener("pointerup", release, { passive: true });
  document.addEventListener("pointercancel", release, { passive: true });
  document.addEventListener("visibilitychange", () => {
    clearTimeout(timer);
    sticker.classList.remove("pulse");
    if (!document.hidden) schedule();
  });
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries.find((item) => item.target === activeSlot);
      if (!entry) return;
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.25;
      if (!inView) {
        clearTimeout(timer);
        sticker.classList.remove("pulse");
      } else schedule();
    },
    { threshold: [0, 0.25] },
  );

  return {
    select(slot) {
      if (activeSlot) observer.unobserve(activeSlot);
      activeSlot = slot;
      slot.querySelector(".cookie-photo").append(sticker);
      inView = false;
      touching = false;
      hovered =
        matchMedia("(hover: hover) and (pointer: fine)").matches &&
        slot.matches(":hover");
      clearTimeout(timer);
      if (hovered) hide();
      observer.observe(slot);
    },
    reveal(event) {
      activity();
      if (event.pointerType === "touch" || event.pointerType === "pen") {
        if (!hidden && ++touchTaps >= 2) hide();
      } else hide();
    },
  };
}
function notify(message) {
  const status = $("#status");
  status.textContent = message;
  status.classList.add("visible");
  const feedback = $("#cart-feedback");
  feedback.textContent = cart.open ? message : "";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    status.classList.remove("visible");
    feedback.textContent = "";
  }, 4200);
}
function select(step, instant = false) {
  if (instant) orbit.classList.add("instant");
  turns += step;
  selected = wrap(turns, cookies.length);
  const wheelAngle = -turns * 60 - (mobileWheel.matches ? 90 : 0);
  orbit.style.transform = `rotate(${wheelAngle}deg)`;
  slots.forEach((slot, i) => {
    const distance = wrap(i - selected, 6);
    slot.classList.toggle("is-selected", i === selected);
    slot.classList.toggle("is-neighbor", distance === 1 || distance === 5);
    slot.classList.remove("show-bite");
    slot.style.opacity =
      distance === 0
        ? "1"
        : mobileWheel.matches && (distance === 1 || distance === 5)
          ? ".26"
          : distance === 1
            ? ".38"
            : distance === 5
              ? ".15"
              : ".05";
    slot.querySelector(".cookie-photo").style.transform =
      `rotate(${-wheelAngle}deg)`;
    slot.tabIndex = i === selected ? 0 : -1;
    slot.setAttribute("aria-pressed", String(i === selected));
    slot.setAttribute(
      "aria-label",
      i === selected
        ? `${cookies[i].name}: показать начинку`
        : `Выбрать: ${cookies[i].name}`,
    );
  });
  fillingHint.select(slots[selected]);
  const p = cookies[selected];
  flavorTitle.textContent = p.name;
  flavorDescription.textContent = p.description;
  $("#cookie-price").textContent = money(p.price);
  $("#ingredients-text").textContent = p.ingredients;
  $("#allergens-text").textContent = `Аллергены: ${p.allergens}`;
  $$("[data-flavor-counter]").forEach(
    (counter) =>
      (counter.textContent = `${String(selected + 1).padStart(2, "0")} / 06`),
  );
  $(".bite-toggle").setAttribute("aria-pressed", "false");
  $(".bite-toggle").firstChild.textContent = "Показать начинку ";
  $(".ingredients").open = false;
  $(".wheel-stage").setAttribute(
    "aria-label",
    mobileWheel.matches
      ? "Круговая рулетка из шести вкусов печенья. Выбранный вкус сверху. Листайте влево и вправо"
      : "Шесть вкусов печенья. Переключайте стрелками вверх и вниз",
  );
  if (instant) {
    void orbit.offsetWidth;
    orbit.classList.remove("instant");
  }
}
mobileWheel.addEventListener("change", () => {
  select(0, true);
});
$$(".previous").forEach((button) =>
  button.addEventListener("click", () => select(-1)),
);
$$(".next").forEach((button) =>
  button.addEventListener("click", () => select(1)),
);
$(".bite-toggle").addEventListener("click", () => {
  const show = !slots[selected].classList.contains("show-bite");
  slots[selected].classList.toggle("show-bite", show);
  slots[selected].setAttribute(
    "aria-label",
    `${cookies[selected].name}: ${show ? "показать целое печенье" : "показать начинку"}`,
  );
  $(".bite-toggle").setAttribute("aria-pressed", String(show));
  $(".bite-toggle").firstChild.textContent = show
    ? "Показать целое "
    : "Показать начинку ";
});
$(".wheel-stage").addEventListener("keydown", (e) => {
  let step;
  if (e.key === (mobileWheel.matches ? "ArrowRight" : "ArrowDown")) step = 1;
  else if (e.key === (mobileWheel.matches ? "ArrowLeft" : "ArrowUp")) step = -1;
  else if (e.key === "Home") step = -selected;
  else if (e.key === "End") step = 5 - selected;
  else return;
  e.preventDefault();
  select(step, e.key === "Home" || e.key === "End");
});
$(".wheel-stage").addEventListener("pointerdown", (e) => {
  if (
    !e.isPrimary ||
    e.button !== 0 ||
    (e.pointerType === "mouse" && !mobileWheel.matches)
  )
    return;
  swipeStart = { x: e.clientX, y: e.clientY };
});
$(".wheel-stage").addEventListener("pointerup", (e) => {
  if (!swipeStart) return;
  const dx = e.clientX - swipeStart.x,
    dy = e.clientY - swipeStart.y;
  swipeStart = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
    suppressClick = true;
    select(dx < 0 ? 1 : -1);
    setTimeout(() => (suppressClick = false), 200);
  }
});
$(".wheel-stage").addEventListener("pointercancel", () => (swipeStart = null));
function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    /* Cart still works for this session. */
  }
  renderState();
}
function add(id) {
  if (!changeQuantity(state, id, 1)) {
    notify("Достигнуто максимальное количество этого десерта.");
    return;
  }
  persist();
  notify("Добавлено в корзину");
}
$(".add-cookie").addEventListener("click", () => add(cookies[selected].id));
function renderState() {
  const count = Object.values(state.items).reduce((a, b) => a + b, 0),
    filled = cookieCount(state);
  const bill = pricing(state);
  $("#cart-count").textContent = count;
  $(".cart-trigger").setAttribute(
    "aria-label",
    `Открыть корзину, товаров: ${count}`,
  );
  $("#box-progress").textContent = filled
    ? `Печенья в корзине: ${filled} шт.${bill.discount ? ` · скидка ${money(bill.discount)}` : ""}`
    : "";
  $("#box-progress").hidden = !filled;
  $("#cart-capacity").textContent = count
    ? filled
      ? `Печенье: ${filled} шт. · ${money(cookiePrice)} за штуку`
      : `Десертов в корзине: ${count} шт.`
    : "Печенье можно покупать поштучно или набором.";
  $(".cart-offers").hidden = count > 0 && filled === 0;
  $("#cart-subtotal").textContent = money(bill.subtotal);
  $("#cart-discount").textContent = `−${money(bill.discount)}`;
  $("#discount-row").hidden = !bill.discount;
  $("#subtotal-row").hidden = !bill.discount;
  const applied = cookieBundles
    .filter((bundle) => bill.sets[bundle.size])
    .map(
      (bundle) =>
        `${bill.sets[bundle.size]} × набор ${bundle.size} шт. (−${bundle.discountPercent}%)`,
    );
  $("#cart-bundle-detail").textContent = applied.length
    ? `Применено: ${applied.join(", ")}${bill.singles ? `; отдельно ${bill.singles} шт.` : ""}`
    : "Скидка за набор применяется автоматически к любому сочетанию вкусов.";
  const container = $("#cart-items");
  container.replaceChildren();
  for (const p of products) {
    const n = state.items[p.id];
    if (!n) continue;
    const row = document.createElement("article");
    row.className = "cart-row";
    row.innerHTML = `<img src="${p.image}" alt="" width="82" height="82"><div><h3>${p.name}</h3><div class="quantity"><button type="button" data-delta="-1" aria-label="Убрать одно: ${p.name}"><svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14"/></svg></button><span>${n}</span><button type="button" data-delta="1" aria-label="Добавить одно: ${p.name}">${plusIcon}</button></div><p class="row-price">${money(p.price * n)}</p></div>`;
    row.querySelectorAll("[data-delta]").forEach((button) =>
      button.addEventListener("click", () => {
        const focusDelta = button.dataset.delta;
        if (changeQuantity(state, p.id, Number(focusDelta))) {
          persist();
          const replacement = [...container.children].find(
            (r) => r.querySelector("h3")?.textContent === p.name,
          );
          replacement?.querySelector(`[data-delta="${focusDelta}"]`)?.focus();
          if (!replacement) $("#cart .close-cart").focus();
        } else notify("Не удалось изменить количество.");
      }),
    );
    container.append(row);
  }
  if (!count) {
    const heading = document.createElement("p");
    heading.className = "cart-empty";
    heading.textContent = "Корзина пока пуста";
    const hint = document.createElement("p");
    hint.textContent =
      "Выберите любое печенье по 320 ₽. Можно начать с одной штуки. Для наборов из 4 и 6 действует скидка.";
    container.append(heading, hint);
  }
  $("#cart-total").textContent = money(total(state));
  $("#copy-order").disabled = !count;
}
function openCart() {
  if (cart.open) return;
  lastFocus = document.activeElement;
  cart.showModal();
  document.body.style.overflow = "hidden";
  $(".close-cart").focus();
}
function closeCart() {
  cart.close();
}
$(".cart-trigger").addEventListener("click", openCart);
$(".close-cart").addEventListener("click", closeCart);
cart.addEventListener("close", () => {
  document.body.style.overflow = "";
  $("#order-text").hidden = true;
  lastFocus?.focus();
});
cart.addEventListener("click", (e) => {
  if (e.target === cart) {
    const r = cart.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      closeCart();
  }
});
$("#copy-order").addEventListener("click", async () => {
  const bill = pricing(state);
  const text = `Sweetie\nПеченье: ${cookieCount(state)} шт.\n\n${products
    .filter((p) => state.items[p.id])
    .map(
      (p) =>
        `${p.name} × ${state.items[p.id]} — ${money(p.price * state.items[p.id])}`,
    )
    .join(
      "\n",
    )}\n\n${bill.discount ? `Стоимость без скидки: ${money(bill.subtotal)}\nСкидка на наборы: −${money(bill.discount)}\n` : ""}Итого: ${money(bill.total)}\nДемонстрационный заказ, без оплаты и отправки.`;
  try {
    await navigator.clipboard.writeText(text);
    notify("Состав заказа скопирован");
  } catch {
    const area = $("#order-text");
    area.hidden = false;
    area.value = text;
    area.focus();
    area.select();
    notify("Выделили заказ. Скопируйте текст вручную.");
  }
});
let catalogProducts = [];
function renderCatalog(filter = "all") {
  const grid = $("#product-grid");
  grid.replaceChildren();
  catalogProducts = products.filter(
    (p) =>
      p.category !== "cookies" && (filter === "all" || p.category === filter),
  );
  for (const p of catalogProducts) {
    const card = document.createElement("article");
    card.className = "product-card";
    const image = `<button type="button" class="product-image ${p.category === "cookies" ? "" : "dessert-photo"} ${p.cutaway ? "has-cutaway" : ""}" aria-label="Подробнее: ${p.name}" aria-haspopup="dialog"><img class="dessert-whole" src="${p.image}" alt="${p.name}" loading="lazy" width="800" height="800">${p.cutaway ? `<img class="dessert-cutaway" src="${p.cutaway}" alt="" loading="lazy" width="800" height="800">` : ""}</button>`;
    card.innerHTML = `${image}<h3><button type="button" class="product-title" aria-haspopup="dialog">${p.name}</button></h3><div class="product-meta"><p>${money(p.price)} <span>${p.weight} г</span></p><button class="product-add" aria-label="Добавить: ${p.name}">${plusIcon}</button></div>`;
    card
      .querySelector(".product-add")
      .addEventListener("click", () => add(p.id));
    for (const trigger of card.querySelectorAll(
      ".product-image, .product-title",
    ))
      trigger.addEventListener("click", () => openDessert(p));
    grid.append(card);
  }
}
const dessertDialog = $("#dessert-dialog");
let dessertProduct, dessertTrigger;
function openDessert(product) {
  const alreadyOpen = dessertDialog.open;
  dessertProduct = product;
  if (!alreadyOpen) dessertTrigger = document.activeElement;
  $("#dessert-dialog-title").textContent = product.name;
  $("#dessert-dialog-description").textContent = product.description;
  $("#dessert-dialog-price").textContent = money(product.price);
  $("#dessert-dialog-weight").textContent = `${product.weight} г`;
  $("#dessert-dialog-ingredients").textContent = product.ingredients;
  $("#dessert-dialog-allergens").textContent = product.allergens;
  $("#dessert-dialog-feedback").textContent = "";
  const photos = [
    { src: product.galleryImage || product.image, label: "Целиком" },
  ];
  if (product.cutaway)
    photos.push({
      src: product.galleryCutaway || product.cutaway,
      label: "В разрезе",
    });
  if (product.bitten) photos.push({ src: product.bitten, label: "С начинкой" });
  const thumbnails = $("#dessert-gallery-thumbnails");
  thumbnails.replaceChildren();
  let photoIndex = 0;
  function showPhoto(index) {
    photoIndex = wrap(index, photos.length);
    const photo = photos[photoIndex];
    $("#dessert-dialog-image").src = photo.src;
    $("#dessert-dialog-image").alt =
      `${product.name} — ${photo.label.toLowerCase()}`;
    [...thumbnails.children].forEach((button, i) =>
      button.setAttribute("aria-pressed", String(i === photoIndex)),
    );
  }
  photos.forEach((photo, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", photo.label);
    button.textContent = photo.label;
    button.addEventListener("click", () => showPhoto(index));
    thumbnails.append(button);
  });
  thumbnails.hidden = photos.length < 2;
  $$(".dessert-photo-arrow").forEach(
    (button) => (button.hidden = catalogProducts.length < 2),
  );
  $$(".dessert-composition details").forEach(
    (details, index) => (details.open = index === 0),
  );
  showPhoto(0);
  if (!alreadyOpen) dessertDialog.showModal();
  dessertDialog.scrollTop = 0;
  $(".dessert-dialog-info").scrollTop = 0;
  document.body.style.overflow = "hidden";
  if (!alreadyOpen) dessertDialog.focus({ preventScroll: true });
}
function navigateDessert(direction) {
  const index = catalogProducts.findIndex((p) => p.id === dessertProduct?.id);
  if (index < 0) return;
  openDessert(catalogProducts[wrap(index + direction, catalogProducts.length)]);
}
$(".dessert-photo-previous").addEventListener("click", () =>
  navigateDessert(-1),
);
$(".dessert-photo-next").addEventListener("click", () => navigateDessert(1));
$(".dessert-close").addEventListener("click", () => dessertDialog.close());
dessertDialog.addEventListener("close", () => {
  document.body.style.overflow = "";
  dessertTrigger?.focus({ preventScroll: true });
});
dessertDialog.addEventListener("click", (event) => {
  if (event.target !== dessertDialog) return;
  const r = dessertDialog.getBoundingClientRect();
  if (
    event.clientX < r.left ||
    event.clientX > r.right ||
    event.clientY < r.top ||
    event.clientY > r.bottom
  )
    dessertDialog.close();
});
$("#dessert-dialog-add").addEventListener("click", () => {
  if (!dessertProduct) return;
  const previous = state.items[dessertProduct.id] || 0;
  add(dessertProduct.id);
  $("#dessert-dialog-feedback").textContent =
    (state.items[dessertProduct.id] || 0) > previous
      ? `Добавлено в корзину · ${state.items[dessertProduct.id]} шт.`
      : "Достигнуто максимальное количество этого десерта.";
});
$$("[data-filter]").forEach((button) =>
  button.addEventListener("click", () => {
    $$("[data-filter]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b === button)),
    );
    renderCatalog(button.dataset.filter);
  }),
);
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting)
          $$(".header nav a").forEach((a) => {
            if (a.hash === `#${entry.target.id}`)
              a.setAttribute("aria-current", "location");
            else a.removeAttribute("aria-current");
          });
    },
    { rootMargin: "-20% 0px -50% 0px" },
  );
  ["home", "cookies", "desserts"].forEach((id) =>
    observer.observe(document.getElementById(id)),
  );
}
window.addEventListener("storage", (e) => {
  if (e.key === storageKey) {
    try {
      state = sanitize(JSON.parse(e.newValue));
      renderState();
    } catch {}
  }
});
select(0, true);
renderCatalog();
renderState();
