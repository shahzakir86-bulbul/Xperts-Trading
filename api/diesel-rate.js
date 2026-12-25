const MIN_HSD_RATE = 240;
const MAX_HSD_RATE = 450;

const SOURCES = [
  'https://psopk.com/en/fuels/fuel-prices',
  'https://www.pakissan.com/english/fuel/fuel.prices.shtml',
  'https://fuelprice.pk/'
];

function extractDieselRate(html) {
  if (!html || typeof html !== 'string') return null;

  const cleanText = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ');

  const patterns = [
    /(?:high\s*speed\s*diesel|hsd|diesel)[^0-9]{0,45}(?:rs\.?|pkr)?\s*([2-4]\d{2}(?:\.\d{1,2})?)/i,
    /(?:rs\.?|pkr)\s*([2-4]\d{2}(?:\.\d{1,2})?)[^a-z0-9]{0,25}(?:high\s*speed\s*diesel|hsd|diesel)/i
  ];

  for (const regex of patterns) {
    const match = cleanText.match(regex);
    if (match && match[1]) {
      const value = Number(match[1]);
      if (Number.isFinite(value) && value >= MIN_HSD_RATE && value <= MAX_HSD_RATE) {
        return value;
      }
    }
  }

  return null;
}

async function fetchWithTimeout(url, timeoutMs = 7000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml'
      }
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=3600');

  for (const source of SOURCES) {
    const html = await fetchWithTimeout(source);
    const rate = extractDieselRate(html);

    if (rate !== null) {
      return res.status(200).json({
        ok: true,
        currency: 'PKR',
        unit: 'liter',
        diesel: rate,
        source,
        updatedAt: new Date().toISOString()
      });
    }
  }

  return res.status(502).json({
    ok: false,
    error: 'Unable to parse valid HSD rate (240-450 PKR) from upstream sources'
  });
}
