import { getStore } from "@netlify/blobs";
import { defaultStorefront, normalizeStorefront } from "./default-data.mjs";

const headers = {
  "cache-control": "no-store",
  "content-type": "application/json; charset=utf-8"
};

export default async () => {
  const store = getStore("bag-shop");
  const saved = await store.get("storefront", { type: "json" });

  return new Response(JSON.stringify(normalizeStorefront(saved || defaultStorefront())), {
    status: 200,
    headers
  });
};

export const config = {
  path: "/api/storefront"
};
