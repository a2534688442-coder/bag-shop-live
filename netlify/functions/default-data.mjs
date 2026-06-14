export const defaultSite = {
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

export const defaultProducts = [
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
