#!/usr/bin/env node
/**
 * Submit all public URLs of ahgrassandsilage.com to IndexNow
 * (notifies Bing, Yandex, DuckDuckGo, and ChatGPT Search index immediately).
 *
 * Usage: node scripts/ping-indexnow.mjs
 */

const HOST = 'ahgrassandsilage.com';
const KEY = '8f4e2a9c1b7d4e6f9a3c5b8d2e1f4a7c';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const URL_LIST = [
  `https://${HOST}/`,
  `https://${HOST}/mandi-rate`,
  `https://${HOST}/products`,
  `https://${HOST}/export`,
  `https://${HOST}/corn-silage-export`,
  `https://${HOST}/rhodes-grass-export`,
  `https://${HOST}/ar/export`,
  `https://${HOST}/order`,
  `https://${HOST}/whatsapp`,
  `https://${HOST}/bill`,
  `https://${HOST}/tools`,
  `https://${HOST}/about`,
  `https://${HOST}/blog`,
  `https://${HOST}/blog/making-silage-for-better-dairy-returns`,
  `https://${HOST}/blog/how-is-silage-made-step-by-step`,
  `https://${HOST}/blog/quality-silage-nutrition-and-storage-guide`,
];

async function main() {
  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: URL_LIST,
  };

  console.log(`Submitting ${URL_LIST.length} URLs to IndexNow for ${HOST}...`);
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  if (res.ok) {
    console.log(`IndexNow accepted (HTTP ${res.status}). ${text || 'Success!'}`);
  } else {
    console.error(`IndexNow returned HTTP ${res.status}: ${text}`);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('IndexNow submission failed:', err);
  process.exitCode = 1;
});
