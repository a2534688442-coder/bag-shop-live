export const defaultSite = {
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

export const defaultProducts = [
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
  }

  if (oldHero) {
    merged.hero = { ...defaultSite.hero };
  }

  delete merged.host;
  delete merged.scripts;

  return merged;
}

function normalizeProducts(products) {
  const list = Array.isArray(products) && products.length ? products : defaultProducts;

  return list.map((product, index) => ({
    ...defaultProducts[index % defaultProducts.length],
    ...product,
    category: Array.isArray(product.category) && product.category.length ? product.category : ["all"],
    colors: Array.isArray(product.colors) && product.colors.length
      ? product.colors
      : [{ name: "默认", hex: "#dce2df" }]
  }));
}

export function normalizeStorefront(storefront = {}) {
  return {
    site: normalizeSite(storefront.site || {}),
    products: normalizeProducts(storefront.products),
    updatedAt: storefront.updatedAt || null
  };
}
