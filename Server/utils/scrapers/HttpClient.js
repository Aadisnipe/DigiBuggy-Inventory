const { Impit } = require("impit");
const AppError = require("../AppError");

// Statuses that mean "this fingerprint is rate-limited or blocked",
// so another browser fingerprint may still get through.
const BLOCKED = new Set([403, 429]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Fetches pages while impersonating a real browser (TLS + headers), so
// sites behind bot protection treat us like a normal visitor.
// Knows nothing about any particular site.
//
// 429 / 403 workaround: some sites (e.g. Shopify behind Cloudflare) rate-limit
// or block one TLS fingerprint while letting another through. So we keep one
// Impit per browser, fall back to the next on 429/403, and remember per host
// which browser last worked so later requests go straight to it. If every
// fingerprint is rate-limited, we honour a short Retry-After once.
class HttpClient {
  #clients; // [{ browser, impit }]
  #preferred = new Map(); // host -> browser that last succeeded
  #maxRetryWaitMs;

  constructor({
    browsers = ["chrome", "firefox"],
    browser, // kept for backward compatibility: puts it first
    timeout = 10_000,
    maxRetryWaitMs = 5_000,
  } = {}) {
    const order = browser
      ? [browser, ...browsers.filter((b) => b !== browser)]
      : browsers;
    this.#clients = order.map((b) => ({
      browser: b,
      impit: new Impit({ browser: b, timeout }),
    }));
    this.#maxRetryWaitMs = maxRetryWaitMs;
  }

  async getText(url, headers = {}) {
    const host = new URL(url).host;
    let res = await this.#tryAll(url, headers, host);

    // Every fingerprint was rate-limited: wait once if the site asks for a
    // short pause, then try again.
    if (res.status === 429) {
      const waitMs = HttpClient.#retryAfterMs(res);
      if (waitMs <= this.#maxRetryWaitMs) {
        await sleep(waitMs + Math.random() * 500);
        res = await this.#tryAll(url, headers, host);
      }
    }

    if (res.status === 429) {
      const after = res.headers.get("retry-after");
      throw new AppError(
        `${host} is rate-limiting us (HTTP 429)` +
          (after ? `; try again in ${after}s` : "; try again shortly"),
        429,
      );
    }
    if (!res.ok) {
      throw new AppError(`Request to ${url} returned HTTP ${res.status}`, 502);
    }
    return res.text();
  }

  // Try each browser fingerprint, starting with the one that last worked for
  // this host. Returns the first non-blocked response, or the last blocked one.
  async #tryAll(url, headers, host) {
    let last;
    for (const { browser, impit } of this.#orderFor(host)) {
      try {
        last = await impit.fetch(url, { headers });
      } catch (err) {
        throw new AppError(`Request to ${url} failed: ${err.message}`, 502);
      }
      if (!BLOCKED.has(last.status)) {
        this.#preferred.set(host, browser);
        return last;
      }
      await last.text().catch(() => {}); // drain before moving on
    }
    return last;
  }

  #orderFor(host) {
    const pref = this.#preferred.get(host);
    if (!pref) return this.#clients;
    return [
      ...this.#clients.filter((c) => c.browser === pref),
      ...this.#clients.filter((c) => c.browser !== pref),
    ];
  }

  // Retry-After is either seconds or an HTTP date. Default to 2s if missing.
  static #retryAfterMs(res) {
    const value = res.headers.get("retry-after");
    if (!value) return 2_000;
    const secs = Number(value);
    if (Number.isFinite(secs)) return secs * 1000;
    const date = Date.parse(value);
    return Number.isFinite(date) ? Math.max(0, date - Date.now()) : 2_000;
  }
}

module.exports = HttpClient;
