const AppError = require("../AppError");

// Maps a stored siteName (e.g. "mdcomputers") to the scraper for that site.
// Adding a site = register one more scraper; nothing else changes.
class ScraperRegistry {
  #scrapers = new Map();

  static #key(siteName) {
    return String(siteName ?? "").trim().toLowerCase();
  }

  register(siteName, scraper) {
    this.#scrapers.set(ScraperRegistry.#key(siteName), scraper);
    return this;
  }

  get(siteName) {
    const scraper = this.#scrapers.get(ScraperRegistry.#key(siteName));
    if (!scraper) {
      throw new AppError(`No scraper available for site "${siteName}"`, 400);
    }
    return scraper;
  }
}

module.exports = ScraperRegistry;
