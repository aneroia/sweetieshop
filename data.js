// Меняйте коллекцию недели здесь. Пути относительные для GitHub Pages.
export const collection = { start: "2026-11-30", end: "2026-12-06" };
export const cookiePrice = 320;
// Демонстрационные скидки: меняются независимо от остального меню.
export const cookieBundles = [
  { size: 4, discountPercent: 10 },
  { size: 6, discountPercent: 15 },
].map((bundle) => ({
  ...bundle,
  price: Math.round(
    (cookiePrice * bundle.size * (100 - bundle.discountPercent)) / 100,
  ),
}));
export const cookies = [
  {
    id: "raspberry-white-chocolate",
    name: "Малина и белый шоколад",
    description:
      "Ванильное тесто, кусочки белого шоколада. Внутри — малиновая начинка.",
    weight: 110,
    ingredients:
      "Пшеничная мука, сливочное масло, сахар, яйцо, белый шоколад, малина, ваниль.",
    allergens: "Глютен, молоко, яйцо, соя.",
  },
  {
    id: "pistachio",
    name: "Фисташка",
    description:
      "Сливочное тесто с фисташками. Внутри — густой фисташковый крем.",
    weight: 110,
    ingredients:
      "Пшеничная мука, сливочное масло, сахар, яйцо, фисташка, сливки, белый шоколад.",
    allergens: "Глютен, молоко, яйцо, фисташка, соя.",
  },
  {
    id: "double-chocolate",
    name: "Двойной шоколад",
    description:
      "Тесто с какао и кусочками тёмного шоколада. Внутри — шоколадный ганаш.",
    weight: 110,
    ingredients:
      "Пшеничная мука, сливочное масло, сахар, яйцо, какао, тёмный шоколад, сливки.",
    allergens: "Глютен, молоко, яйцо, соя.",
  },
  {
    id: "salted-caramel",
    name: "Солёная карамель",
    description:
      "Тесто на сливочном масле, кусочки ириски и мягкая солёная карамель внутри.",
    weight: 110,
    ingredients:
      "Пшеничная мука, сливочное масло, сахар, яйцо, сливки, ириска, морская соль.",
    allergens: "Глютен, молоко, яйцо.",
  },
  {
    id: "strawberry-cheesecake",
    name: "Клубничный чизкейк",
    description:
      "Ванильное печенье с клубникой. Внутри — сливочная начинка и клубничный конфитюр.",
    weight: 110,
    ingredients:
      "Пшеничная мука, сливочное масло, сахар, яйцо, сливочный сыр, клубника, сливки.",
    allergens: "Глютен, молоко, яйцо.",
  },
  {
    id: "cookies-and-cream",
    name: "Печенье и крем",
    description:
      "Ванильное тесто с шоколадной крошкой. Внутри — густой ванильный крем.",
    weight: 110,
    ingredients:
      "Пшеничная мука, сливочное масло, сахар, яйцо, какао, шоколадное печенье, сливки, ваниль.",
    allergens: "Глютен, молоко, яйцо, соя.",
  },
].map((p) => ({
  ...p,
  price: cookiePrice,
  category: "cookies",
  image: `./assets/${p.id}-whole.webp`,
  bitten: `./assets/${p.id}-bitten.webp`,
}));
export const products = [
  ...cookies,
  ...[
    {
      id: "raspberry-cake",
      name: "Малиновый мини-торт",
      description:
        "Ванильный бисквит, сливочный крем и малиновая прослойка. Свежая малина сверху.",
      price: 890,
      weight: 450,
      category: "cakes",
      image: "./assets/raspberry-cake.webp",
      cutaway: "./assets/raspberry-cake-cutaway.webp",
      ingredients:
        "Пшеничная мука, яйца, сахар, сливочное масло, сливки, сливочный сыр, малина, кукурузный крахмал, ваниль, фисташки для декора.",
      allergens: "Глютен, молоко, яйцо, фисташка.",
      galleryImage: "./assets/raspberry-cake-gallery.webp",
      galleryCutaway: "./assets/raspberry-cake-cutaway-gallery.webp",
    },
    {
      id: "vanilla-bento",
      name: "Ванильный бенто",
      description: "Ванильные коржи и нежный сливочный крем.",
      price: 890,
      weight: 450,
      category: "cakes",
      image: "./assets/vanilla-bento.webp",
      cutaway: "./assets/vanilla-bento-cutaway.webp",
      ingredients:
        "Пшеничная мука, яйца, сахар, сливочное масло, молоко, сливки, сливочный сыр, ваниль, пищевой краситель.",
      allergens: "Глютен, молоко, яйцо.",
      galleryImage: "./assets/vanilla-bento-gallery.webp",
      galleryCutaway: "./assets/vanilla-bento-cutaway-gallery.webp",
    },
    {
      id: "chocolate-truffle-cake",
      name: "Шоколадный трюфель",
      description: "Шоколадные коржи, ганаш и тёмный шоколад.",
      price: 990,
      weight: 500,
      category: "cakes",
      image: "./assets/chocolate-truffle-cake.webp",
      cutaway: "./assets/chocolate-truffle-cake-cutaway.webp",
      ingredients:
        "Пшеничная мука, яйца, сахар, сливочное масло, сливки, тёмный шоколад, какао, разрыхлитель.",
      allergens: "Глютен, молоко, яйцо, соя.",
      galleryImage: "./assets/chocolate-truffle-cake-gallery.webp",
      galleryCutaway: "./assets/chocolate-truffle-cake-cutaway-gallery.webp",
    },
    {
      id: "pistachio-choux",
      name: "Фисташковый шу",
      description: "Заварное тесто, хрустящий кракелин и фисташковый крем.",
      price: 310,
      weight: 90,
      category: "pastries",
      image: "./assets/pistachio-choux.webp",
      ingredients:
        "Пшеничная мука, яйца, молоко, сливочное масло, сахар, сливки, фисташковая паста, фисташки, кукурузный крахмал.",
      allergens: "Глютен, молоко, яйцо, фисташка.",
      galleryImage: "./assets/pistachio-choux-gallery.webp",
    },
    {
      id: "lemon-tart",
      name: "Лимонная тарталетка",
      description: "Песочная основа, лимонный курд и обожжённая меренга.",
      price: 340,
      weight: 120,
      category: "pastries",
      image: "./assets/lemon-tart.webp",
      ingredients:
        "Пшеничная мука, сливочное масло, сахар, яйца, лимонный сок и цедра, кукурузный крахмал.",
      allergens: "Глютен, молоко, яйцо.",
      galleryImage: "./assets/lemon-tart-gallery.webp",
    },
    {
      id: "vanilla-eclair",
      name: "Ванильный эклер",
      description: "Заварное тесто, ванильный крем и тонкая сливочная глазурь.",
      price: 290,
      weight: 90,
      category: "pastries",
      image: "./assets/vanilla-eclair.webp",
      cutaway: "./assets/vanilla-eclair-cutaway.webp",
      ingredients:
        "Пшеничная мука, яйца, молоко, сливочное масло, сливки, сахар, кукурузный крахмал, белый шоколад, ваниль.",
      allergens: "Глютен, молоко, яйцо, соя.",
      galleryImage: "./assets/vanilla-eclair-gallery.webp",
      galleryCutaway: "./assets/vanilla-eclair-cutaway-gallery.webp",
    },
    {
      id: "caramel-cheesecake",
      name: "Карамельный чизкейк",
      description:
        "Сливочный чизкейк на песочной основе с солёной карамелью и пеканом.",
      price: 390,
      weight: 150,
      category: "pastries",
      image: "./assets/caramel-cheesecake.webp",
      ingredients:
        "Сливочный сыр, сливки, яйца, сахар, пшеничная мука, сливочное масло, пекан, морская соль.",
      allergens: "Глютен, молоко, яйцо, пекан.",
      galleryImage: "./assets/caramel-cheesecake-gallery.webp",
    },
    {
      id: "tiramisu",
      name: "Тирамису",
      description: "Маскарпоне, кофейная пропитка, савоярди и какао.",
      price: 420,
      weight: 160,
      category: "pastries",
      image: "./assets/tiramisu.webp",
      ingredients:
        "Маскарпоне, сливки, печенье савоярди (пшеничная мука, яйца, сахар), кофе, какао.",
      allergens: "Глютен, молоко, яйцо.",
      galleryImage: "./assets/tiramisu-gallery.webp",
    },
    {
      id: "berry-pavlova",
      name: "Павлова с ягодами",
      description: "Хрустящая меренга, взбитые сливки, малина и голубика.",
      price: 360,
      weight: 110,
      category: "pastries",
      image: "./assets/berry-pavlova.webp",
      ingredients:
        "Яичный белок, сахар, сливки, малина, голубика, кукурузный крахмал, лимонный сок, ваниль.",
      allergens: "Молоко, яйцо.",
      galleryImage: "./assets/berry-pavlova-gallery.webp",
    },
    {
      id: "chocolate-brownie",
      name: "Шоколадный брауни",
      description:
        "Плотный шоколадный брауни с тонкой корочкой и грецким орехом.",
      price: 290,
      weight: 100,
      category: "pastries",
      image: "./assets/chocolate-brownie.webp",
      ingredients:
        "Тёмный шоколад, сливочное масло, сахар, яйца, пшеничная мука, какао, грецкий орех.",
      allergens: "Глютен, молоко, яйцо, соя, грецкий орех.",
      galleryImage: "./assets/chocolate-brownie-gallery.webp",
    },
  ],
];
export const money = (value) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(value);
export function period() {
  const f = new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
  return `${f.format(new Date(collection.start))} — ${f.format(new Date(collection.end))}`;
}
