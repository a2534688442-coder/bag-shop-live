import { getStore } from "@netlify/blobs";
import { defaultStorefront, normalizeStorefront } from "./default-data.mjs";

const jsonHeaders = {
  "cache-control": "no-store",
  "content-type": "application/json; charset=utf-8"
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: jsonHeaders });
}

function isAuthorized(request) {
  const password = process.env.SHOP_ADMIN_PASSWORD;
  const header = request.headers.get("authorization") || "";
  const token = header.replace(/^Bearer\s+/i, "").trim();
  return Boolean(password && token && token === password);
}

function cleanProduct(product, index) {
  const id = String(product.id || `P${index + 1}`).trim();
  const colors = Array.isArray(product.colors) && product.colors.length
    ? product.colors.map((color) => ({
        name: String(color.name || "默认").trim(),
        hex: String(color.hex || "#dce2df").trim()
      }))
    : [{ name: "默认", hex: "#dce2df" }];

  return {
    id,
    name: String(product.name || id).trim(),
    tag: String(product.tag || "商品").trim(),
    category: Array.isArray(product.category) && product.category.length
      ? product.category
      : ["all"],
    price: Number(product.price) || 0,
    image: String(product.image || "assets/hero-smooth-leather-workshop.png").trim(),
    description: String(product.description || "").trim(),
    moq: String(product.moq || "MOQ 按订单确认").trim(),
    material: String(product.material || "按需求确认").trim(),
    leadTime: String(product.leadTime || "报价时确认").trim(),
    colors
  };
}

function cleanPayload(input) {
  const fallback = defaultStorefront();
  const site = {
    ...fallback.site,
    ...(input.site || {}),
    hero: { ...fallback.site.hero, ...(input.site?.hero || {}) }
  };
  const products = Array.isArray(input.products)
    ? input.products.map(cleanProduct)
    : fallback.products;

  return {
    site,
    products,
    updatedAt: new Date().toISOString()
  };
}

export default async (request) => {
  if (!process.env.SHOP_ADMIN_PASSWORD) {
    return json({ error: "SHOP_ADMIN_PASSWORD is not set in Netlify." }, 500);
  }

  if (!isAuthorized(request)) {
    return json({ error: "Wrong password." }, 401);
  }

  const store = getStore("bag-shop");

  if (request.method === "GET") {
    const saved = await store.get("storefront", { type: "json" });
    return json(normalizeStorefront(saved || defaultStorefront()));
  }

  if (request.method === "POST") {
    const payload = normalizeStorefront(cleanPayload(await request.json()));
    await store.setJSON("storefront", payload);
    return json({ ok: true, data: payload });
  }

  return json({ error: "Method not allowed." }, 405);
};

export const config = {
  path: "/api/admin-data"
};
