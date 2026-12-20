import { getStore } from "@netlify/blobs";

const SOURCES = [
"https://vitalpetroleum.com.pk/price-history"
];

function extractDieselRate(html) {
// Page text/markup ke mutabiq regex ko tune karein; range guard zaroori hai
const match = html.match(/(?:HSD|High\sSpeed\sDiesel)[^0-9]{0,80}(\d{2,3}(?:.\d{1,2})?)/i);
if (!match) return null;
const rate = Number(match[1]);
return Number.isFinite(rate) && rate >= 150 && rate <= 600 ? rate : null;
}

export default async () => {
const store = getStore("fuel-rates");
const existing = await store.get("hsd", { type: "json" });

for (const url of SOURCES) {
try {
const controller = new AbortController();
const timer = setTimeout(() => controller.abort(), 10000);
const res = await fetch(url, {
signal: controller.signal,
headers: {
"User-Agent": "Mozilla/5.0 (compatible; XpertsSyncBot/1.0)",
"Accept": "text/html,application/xhtml+xml"
}
});
clearTimeout(timer);
if (!res.ok) continue;

const html = await res.text();
const rate = extractDieselRate(html);
if (rate !== null) {
const payload = {
fuel: "HSD",
rate,
currency: "PKR",
unit: "L",
source: url,
status: "live",
synced_at: new Date().toISOString()
};
await store.setJSON("hsd", payload);
return new Response(JSON.stringify(payload), { status: 200 });
}
} catch (_) {
// Agla source try hoga
}
}

if (existing?.rate) {
await store.setJSON("hsd", { ...existing, status: "stale_cached" });
}
return new Response(JSON.stringify({ ok: false, fallback: existing ?? null }), { status: 200 });
};