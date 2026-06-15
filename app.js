const fallbackSite = {
  brandName: "IMPENZA",
  brandMark: "I",
  titleSuffix: "真皮包批发工厂",
  description: "IMPENZA 真皮包批发工厂，提供女包批发、真皮包 OEM/ODM、样品开发、报价和批量生产。",
  currency: "EUR",
  locale: "de-DE",
  tiktokUrl: "",
  paymentUrl: "",
  paymentNote: "可支持银行转账、PayPal 或 Stripe 付款链接；具体以正式报价单为准。",
  hero: {
    eyebrow: "Wholesale leather bag supplier",
    title: "IMPENZA Leather Bags",
    body: "面向品牌、电商卖家和批发采购客户的真皮包批发页面。选款、填数量、复制询盘，我们按材质、数量、包装和交期给你正式报价。",
    image: "assets/hero-smooth-leather-workshop.png",
    imageAlt: "真皮包、皮料裁片、五金和车缝设备陈列在工厂工作台上"
  }
};

const fallbackProducts = [
  {
    id: "L01",
    name: "Marina 肩背包",
    tag: "光面真皮",
    category: ["all", "work", "live"],
    price: 89,
    image: "assets/hero-smooth-leather-workshop.png",
    description: "光面牛皮、硬挺包型，适合手机、钱包、口红和小平板。",
    moq: "MOQ 按订单确认",
    material: "光面牛皮",
    leadTime: "样品和大货交期另行确认",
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
    image: "assets/hero-smooth-leather-workshop.png",
    description: "大容量托特结构，可按订单改成全真皮、拼皮或不同五金方案。",
    moq: "MOQ 按订单确认",
    material: "可做全真皮或拼皮",
    leadTime: "按数量和包装确认",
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
    image: "assets/hero-smooth-leather-workshop.png",
    description: "轻巧真皮斜挎，拉链开合，适合日常出门和短视频展示。",
    moq: "MOQ 按订单确认",
    material: "真皮",
    leadTime: "按颜色和五金确认",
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
const paymentLink = document.querySelector("#paymentLink");
const paymentNote = document.querySelector("#paymentNote");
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

const legacyProductImages = new Set([
  "assets/structured-shoulder.png",
  "assets/canvas-tote.png",
  "assets/crossbody.png",
  "assets/hero-bags.png",
  "assets/ai-host.png",
  "assets/product-placeholder-leather-workshop.png"
]);

function normalizeProducts(productData) {
  const list = Array.isArray(productData?.products) ? productData.products : fallbackProducts;

  return list.map((product, index) => {
    const fallback = fallbackProducts[index % fallbackProducts.length];
    const merged = {
      ...product,
      category: Array.isArray(product.category) ? product.category : ["all"],
      colors: Array.isArray(product.colors) && product.colors.length
        ? product.colors
        : [{ name: "默认", hex: "#dce2df" }]
    };

    if (legacyProductImages.has(merged.image)) {
      merged.image = fallback.image;
    }

    return merged;
  });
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
    merged.paymentNote = fallbackSite.paymentNote;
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
    quantities.set(product.id, 100);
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
  if (checkoutLink) {
    if (site.tiktokUrl) {
      checkoutLink.href = site.tiktokUrl;
      checkoutLink.textContent = "联系我们";
      checkoutLink.classList.remove("disabled-link");
      checkoutLink.removeAttribute("aria-disabled");
      checkoutLink.setAttribute("target", "_blank");
      checkoutLink.setAttribute("rel", "noreferrer");
    } else {
      checkoutLink.href = "#payment";
      checkoutLink.textContent = "联系链接待确认";
      checkoutLink.classList.add("disabled-link");
      checkoutLink.setAttribute("aria-disabled", "true");
      checkoutLink.removeAttribute("target");
      checkoutLink.removeAttribute("rel");
    }
  }
  if (paymentNote) paymentNote.textContent = site.paymentNote || fallbackSite.paymentNote;
  if (paymentLink) {
    if (site.paymentUrl) {
      paymentLink.href = site.paymentUrl;
      paymentLink.textContent = "打开付款链接";
      paymentLink.classList.remove("disabled-link");
      paymentLink.removeAttribute("aria-disabled");
      paymentLink.setAttribute("target", "_blank");
      paymentLink.setAttribute("rel", "noreferrer");
    } else {
      paymentLink.href = "#payment";
      paymentLink.textContent = "报价确认后发送付款方式";
      paymentLink.classList.add("disabled-link");
      paymentLink.setAttribute("aria-disabled", "true");
      paymentLink.removeAttribute("target");
      paymentLink.removeAttribute("rel");
    }
  }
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
        <dl class="product-specs">
          <div>
            <dt>MOQ</dt>
            <dd>${product.moq || "按订单确认"}</dd>
          </div>
          <div>
            <dt>材质</dt>
            <dd>${product.material || "按需求确认"}</dd>
          </div>
          <div>
            <dt>交期</dt>
            <dd>${product.leadTime || "报价时确认"}</dd>
          </div>
        </dl>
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
          <button class="add-button" type="button" data-add="${product.id}">加入询盘单</button>
          <div class="quantity-stepper" aria-label="${product.name} 采购数量">
            <button type="button" data-step="${product.id}" data-dir="-1" aria-label="减少数量">-</button>
            <input
              type="number"
              min="1"
              max="99999"
              step="10"
              value="${quantities.get(product.id)}"
              data-quantity="${product.id}"
              aria-label="${product.name} 采购数量"
            >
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
    cartItems.innerHTML = '<p class="cart-empty">询盘单还是空的。</p>';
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

  orderMessage = `你好，我想咨询 ${site.brandName} 的批发报价：${lines
    .map((item) => `${item.id} ${item.name} ${item.color} x${item.quantity}`)
    .join("；")}。页面参考金额 ${money(totalPrice)}。请帮我确认 MOQ、材质、样品费、批量单价、付款方式和交期。`;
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
    const next = Math.max(1, Math.min(99999, quantities.get(id) + Number(step.dataset.dir) * 10));
    quantities.set(id, next);
    renderProducts(currentFilter());
  }

  if (add) {
    addToCart(add.dataset.add);
  }
});

productGrid.addEventListener("input", (event) => {
  const input = event.target.closest("[data-quantity]");
  if (!input) return;
  const next = Math.max(1, Math.min(99999, Number(input.value) || 1));
  quantities.set(input.dataset.quantity, next);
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
    cartStatus.textContent = "批发询盘已复制。";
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
