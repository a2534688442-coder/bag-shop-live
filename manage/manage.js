const passwordInput = document.querySelector("#passwordInput");
const loginButton = document.querySelector("#loginButton");
const loginPanel = document.querySelector("#loginPanel");
const editor = document.querySelector("#editor");
const shopForm = document.querySelector("#shopForm");
const productsEditor = document.querySelector("#productsEditor");
const addProductButton = document.querySelector("#addProduct");
const statusText = document.querySelector("#statusText");

let state = null;
let password = sessionStorage.getItem("shopAdminPassword") || "";

function field(name) {
  return shopForm.elements.namedItem(name);
}

function getNested(object, path) {
  return path.split(".").reduce((value, key) => value?.[key], object);
}

function setNested(object, path, value) {
  const parts = path.split(".");
  const last = parts.pop();
  const target = parts.reduce((value, key) => {
    value[key] ||= {};
    return value[key];
  }, object);
  target[last] = value;
}

async function requestData(options = {}) {
  const response = await fetch("/api/admin-data", {
    ...options,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${password}`,
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "请求失败");
  return data;
}

function showStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.style.color = isError ? "#b7674b" : "#2f4c41";
}

function fillSettings() {
  const names = [
    "brandName",
    "brandMark",
    "currency",
    "locale",
    "tiktokUrl",
    "paymentUrl",
    "paymentNote",
    "hero.eyebrow",
    "hero.title",
    "hero.body",
    "hero.image",
    "hero.imageAlt"
  ];

  names.forEach((name) => {
    const input = field(name);
    if (input) input.value = getNested(state.site, name) || "";
  });
}

function readSettings() {
  [...shopForm.elements].forEach((input) => {
    if (!input.name || input.closest("[data-product-index]")) return;
    setNested(state.site, input.name, input.value);
  });
}

function renderProducts() {
  productsEditor.innerHTML = "";

  state.products.forEach((product, index) => {
    const card = document.createElement("article");
    card.className = "product-editor";
    card.dataset.productIndex = index;
    card.innerHTML = `
      <div class="product-top">
        <strong>${product.id || `商品 ${index + 1}`}</strong>
        <button class="remove-button" type="button" data-remove-product="${index}">删除商品</button>
      </div>
      <div class="form-grid">
        <label>商品编号<input data-key="id" value="${product.id || ""}"></label>
        <label>商品名称<input data-key="name" value="${product.name || ""}"></label>
        <label>标签<input data-key="tag" value="${product.tag || ""}"></label>
        <label>价格<input data-key="price" type="number" min="0" step="1" value="${product.price || 0}"></label>
        <label class="wide">图片地址<input data-key="image" value="${product.image || ""}"></label>
        <label>MOQ<input data-key="moq" value="${product.moq || ""}"></label>
        <label>材质<input data-key="material" value="${product.material || ""}"></label>
        <label class="wide">交期<input data-key="leadTime" value="${product.leadTime || ""}"></label>
        <label class="wide">分类
          <input data-key="category" value="${(product.category || ["all"]).join(", ")}">
        </label>
        <label class="wide">描述<textarea data-key="description">${product.description || ""}</textarea></label>
        <div class="color-list" data-colors="${index}">
          <label>颜色</label>
          ${(product.colors || [])
            .map(
              (color, colorIndex) => `
                <div class="color-row" data-color-index="${colorIndex}">
                  <input data-color-key="name" value="${color.name || ""}" placeholder="颜色名">
                  <input data-color-key="hex" type="color" value="${color.hex || "#dce2df"}">
                  <button class="secondary" type="button" data-remove-color="${colorIndex}">删除</button>
                </div>
              `
            )
            .join("")}
          <button class="secondary" type="button" data-add-color="${index}">添加颜色</button>
        </div>
      </div>
    `;
    productsEditor.appendChild(card);
  });
}

function readProducts() {
  const cards = [...productsEditor.querySelectorAll("[data-product-index]")];

  state.products = cards.map((card) => {
    const product = {};
    card.querySelectorAll("[data-key]").forEach((input) => {
      if (input.dataset.key === "price") product.price = Number(input.value) || 0;
      else if (input.dataset.key === "category") {
        product.category = input.value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);
        if (!product.category.includes("all")) product.category.unshift("all");
      } else {
        product[input.dataset.key] = input.value.trim();
      }
    });

    product.colors = [...card.querySelectorAll("[data-color-index]")].map((row) => {
      const color = {};
      row.querySelectorAll("[data-color-key]").forEach((input) => {
        color[input.dataset.colorKey] = input.value.trim();
      });
      return color;
    });

    return product;
  });
}

function openEditor(data) {
  state = data;
  fillSettings();
  renderProducts();
  loginPanel.classList.add("hidden");
  editor.classList.remove("hidden");
}

async function login() {
  password = passwordInput.value.trim() || password;
  if (!password) {
    showStatus("请输入管理密码。", true);
    return;
  }

  try {
    showStatus("正在登录...");
    const data = await requestData();
    sessionStorage.setItem("shopAdminPassword", password);
    openEditor(data);
    showStatus("已登录。");
  } catch (error) {
    showStatus(error.message, true);
  }
}

loginButton.addEventListener("click", login);
passwordInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") login();
});

document.querySelectorAll("[data-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-tab]").forEach((item) => item.classList.remove("active"));
    document.querySelectorAll("[data-panel]").forEach((item) => item.classList.add("hidden"));
    button.classList.add("active");
    document.querySelector(`[data-panel="${button.dataset.tab}"]`).classList.remove("hidden");
  });
});

addProductButton.addEventListener("click", () => {
  readProducts();
  state.products.push({
    id: `L${String(state.products.length + 1).padStart(2, "0")}`,
    name: "新包款",
    tag: "新品",
    category: ["all", "live"],
    price: 0,
    image: "assets/hero-smooth-leather-workshop.png",
    description: "",
    moq: "MOQ 按订单确认",
    material: "按需求确认",
    leadTime: "报价时确认",
    colors: [{ name: "默认", hex: "#dce2df" }]
  });
  renderProducts();
});

productsEditor.addEventListener("click", (event) => {
  const removeProduct = event.target.closest("[data-remove-product]");
  const addColor = event.target.closest("[data-add-color]");
  const removeColor = event.target.closest("[data-remove-color]");

  if (removeProduct) {
    readProducts();
    state.products.splice(Number(removeProduct.dataset.removeProduct), 1);
    renderProducts();
  }

  if (addColor) {
    readProducts();
    state.products[Number(addColor.dataset.addColor)].colors.push({ name: "新颜色", hex: "#dce2df" });
    renderProducts();
  }

  if (removeColor) {
    readProducts();
    const productIndex = Number(removeColor.closest("[data-product-index]").dataset.productIndex);
    state.products[productIndex].colors.splice(Number(removeColor.dataset.removeColor), 1);
    renderProducts();
  }
});

shopForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  readSettings();
  readProducts();

  try {
    showStatus("正在保存...");
    await requestData({
      method: "POST",
      body: JSON.stringify(state)
    });
    showStatus("已保存。网站通常会在几秒内更新。");
  } catch (error) {
    showStatus(error.message, true);
  }
});

if (password) {
  passwordInput.value = password;
  login();
}
