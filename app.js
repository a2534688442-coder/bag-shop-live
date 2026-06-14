const fallbackSite = {
  brandName: "LUNARO",
  brandMark: "L",
  titleSuffix: "包包店铺",
  description: "一个可长期发布和更新的包包店铺网站。",
  currency: "EUR",
  locale: "de-DE",
  tiktokUrl: "https://www.tiktok.com/@yourshop",
  hero: {
    eyebrow: "New handbag edit",
    title: "LUNARO Bags",
    body: "日常通勤、周末出门、直播热卖款，一页集中展示。这里可以替换成你的真实包包照片、价格和库存。"
  },
  host: {
    eyebrow: "TikTok AI Host",
    title: "AI 主播卖包台",
    body: "角色定位：清楚标注为 AI 生成主播，专门介绍材质、容量、搭配和库存，不冒充真人，不使用名人脸或声音。"
  },
  scripts: {
    short:
      "大家好，我是 LUNARO 的 AI 主播。今天这只 L01 肩背包主打通勤：硬挺、不塌、手机钱包都能放。视频里是实拍款式，AI 只负责讲解。想看容量，把“容量”打在评论区。",
    live:
      "欢迎进来，我是 AI 生成的讲解主播，订单由真人客服确认。先看 L02 托特包，帆布拼皮，重量轻，大容量。现在展示内袋和肩带长度，想要米色扣 1，想要绿色扣 2。",
    reply:
      "这款适合 13 英寸以下小平板，日常通勤没有问题。颜色以商品实拍和客服确认为准，我可以继续给你对比 L01 和 L03 的容量。"
  }
};

const fallbackProducts = [
  {
    id: "L01",
    name: "Marina 肩背包",
    tag: "通勤款",
    category: ["all", "work", "live"],
    price: 89,
    image: "assets/structured-shoulder.png",
    description: "硬挺包型，适合手机、钱包、口红和小平板。",
    colors: [
      { name: "焦糖棕", hex: "#9b542f" },
      { name: "黑色", hex: "#232323" },
      { name: "奶油白", hex: "#f2eee4" }
    ]
  },
  {
    id: "L02",
    name: "Mila 托特包",
    tag: "大容量",
    category: ["all", "work", "weekend"],
    price: 76,
    image: "assets/canvas-tote.png",
    description: "帆布拼皮，适合上班、上课、短途旅行。",
    colors: [
      { name: "燕麦米", hex: "#dfd0b3" },
      { name: "橄榄绿", hex: "#657662" },
      { name: "雾蓝", hex: "#91a8b7" }
    ]
  },
  {
    id: "L03",
    name: "Nora 相机包",
    tag: "周末款",
    category: ["all", "weekend", "live"],
    price: 59,
    image: "assets/crossbody.png",
    description: "轻巧斜挎，拉链开合，直播间最容易讲清楚的百搭款。",
    colors: [
      { name: "灰褐色", hex: "#9a8372" },
      { name: "莓果红", hex: "#904e55" },
      { name: "墨绿色", hex: "#334b3f" }
    ]
  }
];

let site = fallbackSite;
let products = fallbackProducts;
let scripts = fallbackSite.scripts;
let orderMessage = "";

const cart = new Map();
const selectedColors = new Map();
const quantities = new Map();

const productGrid = document.querySelector("#productGrid");
const cartDrawer = document.querySelector("#cartDrawer");
const cartItems = document.querySelector("#cartItems");
const cartCount = document.querySelector("#cartCount");
const cartTotal = document.querySelector("#cartTotal");
const checkoutLink = document.querySelector("#checkoutLink");
const copyOrder = document.querySelector("#copyOrder");
const cartStatus = document.querySelector("#cartStatus");
const scriptText = document.querySelector("#scriptText");

async function loadJson(path, fallback) {
  try {
    const response = await fetch(path, { cache: "no-store" });
    if (!response.ok) throw new Error(`${path} returned ${response.status}`);
    return await response.json();
  } catch {
    return fallback;
  }
}

function normalizeProducts(productData) {
  const list = Array.isArray(productData?.products) ? productData.products : fallbackProducts;

  return list.map((product) => ({
    ...product,
    category: Array.isArray(product.category) ? product.category : ["all"],
    colors: Array.isArray(product.colors) && product.colors.length
      ? product.colors
      : [{ name: "默认", hex: "#dce2df" }]
  }));
}

function initProductState() {
  selectedColors.clear();
  quantities.clear();

  products.forEach((product) => {
    selectedColors.set(product.id, product.colors[0].name);
    quantities.set(product.id, 1);
  });
}

function applySiteSettings() {
  const brandText = document.querySelector(".brand span:last-child");
  const brandMark = document.querySelector(".brand-mark");
  const heroEyebrow = document.querySelector(".hero .eyebrow");
  const heroTitle = document.querySelector("#heroTitle");
  const heroBody = document.querySelector(".hero-copy p:not(.eyebrow)");
  const hostEyebrow = document.querySelector(".host-copy .eyebrow");
  const hostTitle = document.querySelector("#hostTitle");
  const hostBody = document.querySelector(".host-copy > p:not(.eyebrow)");
  const description = document.querySelector('meta[name="description"]');

  document.title = `${site.brandName} | ${site.titleSuffix}`;
  if (description) description.content = site.description;
  if (brandText) brandText.textContent = site.brandName;
  if (brandMark) brandMark.textContent = site.brandMark || site.brandName.slice(0, 1);
  if (heroEyebrow) heroEyebrow.textContent = site.hero?.eyebrow || fallbackSite.hero.eyebrow;
  if (heroTitle) heroTitle.textContent = site.hero?.title || fallbackSite.hero.title;
  if (heroBody) heroBody.textContent = site.hero?.body || fallbackSite.hero.body;
  if (hostEyebrow) hostEyebrow.textContent = site.host?.eyebrow || fallbackSite.host.eyebrow;
  if (hostTitle) hostTitle.textContent = site.host?.title || fallbackSite.host.title;
  if (hostBody) hostBody.textContent = site.host?.body || fallbackSite.host.body;
  if (checkoutLink) checkoutLink.href = site.tiktokUrl || fallbackSite.tiktokUrl;
}

function money(amount) {
  return new Intl.NumberFormat(site.locale || "de-DE", {
    style: "currency",
    currency: site.currency || "EUR",
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);
}

function currentFilter() {
  return document.querySelector("[data-filter].active")?.dataset.filter || "all";
}

function renderProducts(filter = "all") {
  productGrid.innerHTML = "";
  const filtered = products.filter((product) => product.category.includes(filter));

  if (!filtered.length) {
    productGrid.innerHTML = '<p class="cart-empty">这个分类暂时没有商品。</p>';
    return;
  }

  filtered.forEach((product) => {
    const article = document.createElement("article");
    article.className = "product-card";
    article.innerHTML = `
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}">
      </div>
      <div class="product-body">
        <div class="product-meta">
          <div>
            <p>${product.tag} · ${product.id}</p>
            <h3>${product.name}</h3>
          </div>
          <span class="price">${money(product.price)}</span>
        </div>
        <p>${product.description}</p>
        <div class="swatches" aria-label="${product.name} 颜色">
          ${product.colors
            .map(
              (color) => `
                <button
                  class="swatch ${selectedColors.get(product.id) === color.name ? "active" : ""}"
                  type="button"
                  data-product="${product.id}"
                  data-color="${color.name}"
                  aria-label="${color.name}"
                  title="${color.name}"
                  style="background:${color.hex}"
                ></button>`
            )
            .join("")}
        </div>
        <div class="card-actions">
          <button class="add-button" type="button" data-add="${product.id}">加入购物袋</button>
          <div class="quantity-stepper" aria-label="${product.name} 数量">
            <button type="button" data-step="${product.id}" data-dir="-1" aria-label="减少数量">-</button>
            <span>${quantities.get(product.id)}</span>
            <button type="button" data-step="${product.id}" data-dir="1" aria-label="增加数量">+</button>
          </div>
        </div>
      </div>
    `;
    productGrid.appendChild(article);
  });
}

function renderCart() {
  const lines = [...cart.values()];
  const totalItems = lines.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = lines.reduce((sum, item) => sum + item.price * item.quantity, 0);

  cartCount.textContent = totalItems;
  cartTotal.textContent = money(totalPrice);

  if (!lines.length) {
    cartItems.innerHTML = '<p class="cart-empty">购物袋还是空的。</p>';
    orderMessage = "";
    copyOrder.disabled = true;
    cartStatus.textContent = "";
    return;
  }

  cartItems.innerHTML = lines
    .map(
      (item) => `
        <div class="cart-line">
          <img src="${item.image}" alt="${item.name}">
          <div>
            <strong>${item.name}</strong>
            <p>${item.color} · ${item.quantity} 件</p>
            <span>${money(item.price * item.quantity)}</span>
          </div>
          <button class="remove-line" type="button" data-remove="${item.key}" aria-label="移除 ${item.name}">移除</button>
        </div>
      `
    )
    .join("");

  orderMessage = `你好，我想在 ${site.brandName} 下单：${lines
    .map((item) => `${item.id} ${item.name} ${item.color} x${item.quantity}`)
    .join("；")}。合计 ${money(totalPrice)}。`;
  copyOrder.disabled = false;
  cartStatus.textContent = "";
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  const color = selectedColors.get(productId);
  const quantity = quantities.get(productId);
  const key = `${productId}-${color}`;
  const current = cart.get(key);

  cart.set(key, {
    key,
    id: product.id,
    name: product.name,
    color,
    quantity: (current?.quantity || 0) + quantity,
    price: product.price,
    image: product.image
  });

  renderCart();
  openCart();
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-filter]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    renderProducts(button.dataset.filter);
  });
});

productGrid.addEventListener("click", (event) => {
  const swatch = event.target.closest("[data-color]");
  const step = event.target.closest("[data-step]");
  const add = event.target.closest("[data-add]");

  if (swatch) {
    selectedColors.set(swatch.dataset.product, swatch.dataset.color);
    renderProducts(currentFilter());
  }

  if (step) {
    const id = step.dataset.step;
    const next = Math.max(1, Math.min(9, quantities.get(id) + Number(step.dataset.dir)));
    quantities.set(id, next);
    renderProducts(currentFilter());
  }

  if (add) {
    addToCart(add.dataset.add);
  }
});

document.querySelector(".cart-open").addEventListener("click", openCart);
document.querySelector(".cart-close").addEventListener("click", closeCart);
cartDrawer.addEventListener("click", (event) => {
  if (event.target === cartDrawer) closeCart();
});

cartItems.addEventListener("click", (event) => {
  const remove = event.target.closest("[data-remove]");
  if (!remove) return;
  cart.delete(remove.dataset.remove);
  renderCart();
});

document.querySelector("#clearCart").addEventListener("click", () => {
  cart.clear();
  renderCart();
});

copyOrder.addEventListener("click", async () => {
  if (!orderMessage) return;

  try {
    await navigator.clipboard.writeText(orderMessage);
    cartStatus.textContent = "下单信息已复制。";
  } catch {
    cartStatus.textContent = orderMessage;
  }
});

document.querySelectorAll("[data-script]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-script]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    scriptText.textContent = scripts[button.dataset.script] || "";
  });
});

async function boot() {
  const remoteData = await loadJson("/api/storefront", null);
  let siteData = remoteData?.site;
  let productData = remoteData?.products ? { products: remoteData.products } : null;

  if (!siteData || !productData) {
    [siteData, productData] = await Promise.all([
      loadJson("data/site.json", fallbackSite),
      loadJson("data/products.json", { products: fallbackProducts })
    ]);
  }

  site = {
    ...fallbackSite,
    ...siteData,
    hero: { ...fallbackSite.hero, ...siteData.hero },
    host: { ...fallbackSite.host, ...siteData.host },
    scripts: { ...fallbackSite.scripts, ...siteData.scripts }
  };
  scripts = site.scripts;
  products = normalizeProducts(productData);

  initProductState();
  applySiteSettings();
  renderProducts();
  renderCart();
  scriptText.textContent = scripts.short || "";
}

boot();
