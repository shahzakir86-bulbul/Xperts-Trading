import { getStore } from "@netlify/blobs";

export default async () => {
const store = getStore("fuel-rates");
const data = (await store.get("hsd", { type: "json" })) || {
fuel: "HSD",
rate: 314,
currency: "PKR",
unit: "L",
source: "initial-seed",
status: "cached",
synced_at: null
};

return new Response(JSON.stringify(data), {
status: 200,
headers: {
"Content-Type": "application/json; charset=utf-8",
"Access-Control-Allow-Origin": "*",
"Cache-Control": "public, max-age=60, s-maxage=300"
}
});
};