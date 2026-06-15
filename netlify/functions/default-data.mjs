export const defaultSite = {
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

export const defaultProducts = [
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
      { name: "灰褐色", "hex": "#9a8372" },
      { name: "莓果红", "hex": "#904e55" },
      { name: "墨绿色", "hex": "#334b3f" }
    ]
  }
];

export function defaultStorefront() {
  return {
    site: defaultSite,
    products: defaultProducts,
    updatedAt: null
  };
}

function normalizeSite(site = {}) {
  const merged = {
    ...defaultSite,
    ...site,
    hero: {
      ...defaultSite.hero,
      ...(site.hero || {})
    }
  };

  const oldHero =
    merged.hero.eyebrow === "New handbag edit" ||
    merged.hero.title === "LUNARO Bags" ||
    merged.hero.body?.includes("直播热卖款");

  if (merged.brandName === "LUNARO") {
    merged.brandName = defaultSite.brandName;
    merged.brandMark = defaultSite.brandMark;
    merged.titleSuffix = defaultSite.titleSuffix;
    merged.description = defaultSite.description;
    merged.paymentNote = defaultSite.paymentNote;
  }

  if (oldHero) {
    merged.hero = { ...defaultSite.hero };
  }

  delete merged.host;
  delete merged.scripts;

  return merged;
}

const legacyProductImages = new Set([
  "assets/structured-shoulder.png",
  "assets/canvas-tote.png",
  "assets/crossbody.png",
  "assets/hero-bags.png",
  "assets/ai-host.png",
  "assets/product-placeholder-leather-workshop.png"
]);

function normalizeProducts(products) {
  const list = Array.isArray(products) && products.length ? products : defaultProducts;

  return list.map((product, index) => {
    const fallback = defaultProducts[index % defaultProducts.length];
    const merged = {
      ...fallback,
      ...product,
      category: Array.isArray(product.category) && product.category.length ? product.category : ["all"],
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

export function normalizeStorefront(storefront = {}) {
  return {
    site: normalizeSite(storefront.site || {}),
    products: normalizeProducts(storefront.products),
    updatedAt: storefront.updatedAt || null
  };
}
