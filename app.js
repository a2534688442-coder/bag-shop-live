const fallbackSite = {
  brandName: "IMPENZA",
  brandMark: "I",
  titleSuffix: "真皮手袋工厂",
  description: "IMPENZA 真皮手袋工厂，展示皮料、工艺、包款和定制能力。",
  currency: "EUR",
  locale: "de-DE",
  tiktokUrl: "https://www.tiktok.com/@yourshop",
  hero: {
    eyebrow: "Genuine leather handbag factory",
    title: "IMPENZA Leather Bags",
    body: "专注真皮女包生产，展示皮料、车缝、五金和成品质感。适合品牌、电商、TikTok 卖家选款和定制。",
    image: "assets/hero-smooth-leather-workshop.png",
    imageAlt: "光面真皮手袋、裁片、五金和车缝设备陈列在工厂工作台上"
  }
};

const fallbackProducts = [
  {
    id: "L01",
    name: "Marina 肩背包",
    tag: "光面真皮",
    category: ["all", "work", "live"],
    price: 89,
    image: "assets/structured-shoulder.png",
    description: "光面牛皮、硬挺包型，适合手机、钱包、口红和小平板。",
    colors: [
      { name: "焦糖棕", hex: "#9b542f" },
      { name: "黑色", hex: "#232323" },
      { name: "奶油白", hex: "#f2eee4" }
    ]
  },
  {
    id: "L02",
    name: "Mila 真皮托特包",
    tag: "大容量",
    category: ["all", "work", "weekend"],
    price: 76,
    image: "assets/canvas-tote.png",
    description: "大容量托特结构，可按订单改成全真皮、拼皮或不同五金方案。",
    colors: [
      { name: "燕麦米", hex: "#dfd0b3" },
      { name: "橄榄绿", hex: "#657662" },
      { name: "雾蓝", hex: "#91a8b7" }
    ]
  },
  {
    id: "L03",
    name: "Nora 真皮相机包",
    tag: "周末款",
    category: ["all", "weekend", "live"],
    price: 59,
    image: "assets/crossbody.png",
    description: "轻巧真皮斜挎，拉链开合，适合日常出门和短视频展示。",
    colors: [
      { name: "灰褐色", hex: "#9a8372" },
      { name: "莓果红", hex: "#904e55" },
      { name: "墨绿色", hex: "#334b3f" }
    ]
  }
];

let site = fallbackSite;
let products = fallbackProducts;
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

function normalizeSite(siteData = {}) {
  const merged = {
    ...fallbackSite,
    ...siteData,
    hero: {
      ...fallbackSite.hero,
      ...(siteData.hero || {})
    }
  };

  const oldHero =
    merged.hero.eyebrow === "New handbag edit" ||
    merged.hero.title === "LUNARO Bags" ||
    merged.hero.body?.includes("直播热卖款");

  if (merged.brandName === "LUNARO") {
    merged.brandName = fallbackSite.brandName;
    merged.brandMark = fallbackSite.brandMark;
    merged.titleSuffix = fallbackSite.titleSuffix;
    merged.description = fallbackSite.description;
  }

  if (oldHero) {
    merged.hero = { ...fallbackSite.hero };
  }

  return merged;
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
  const heroImage = document.querySelector("#heroImage");
  const description = document.querySelector('meta[name="description"]');

  document.title = `${site.brandName} | ${site.titleSuffix}`;
  if (description) description.content = site.description;
  if (brandText) brandText.textContent = site.brandName;
  if (brandMark) brandMark.textContent = site.brandMark || site.brandName.slice(0, 1);
  if (heroEyebrow) heroEyebrow.textContent = site.hero?.eyebrow || fallbackSite.hero.eyebrow;
  if (heroTitle) heroTitle.textContent = site.hero?.title || fallbackSite.hero.title;
  if (heroBody) heroBody.textContent = site.hero?.body || fallbackSite.hero.body;
  if (heroImage) {
    heroImage.src = site.hero?.image || fallbackSite.hero.image;
    heroImage.alt = site.hero?.imageAlt || fallbackSite.hero.imageAlt;
  }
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
          <button class="add-button" type="button" data-add="${product.id}">加入询价袋</button>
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
    cartItems.innerHTML = '<p class="cart-empty">询价袋还是空的。</p>';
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

  orderMessage = `你好，我想咨询 ${site.brandName} 的这些包款：${lines
    .map((item) => `${item.id} ${item.name} ${item.color} x${item.quantity}`)
    .join("；")}。参考合计 ${money(totalPrice)}。请帮我确认材质、数量价格和交期。`;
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
    cartStatus.textContent = "询价信息已复制。";
  } catch {
    cartStatus.textContent = orderMessage;
  }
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

  site = normalizeSite(siteData);
  products = normalizeProducts(productData);

  initProductState();
  applySiteSettings();
  renderProducts();
  renderCart();
}

boot();
