const defaultRegistry = require("./scrapers");

// Entry point used by the controller:
//   const { mrp_price, sale_price, inStock } = await new PriceScraper(siteName, link).scrape();
// It only picks the right site scraper; the scraping itself lives in ./scrapers.
class PriceScraper {
  constructor(site, url, registry = defaultRegistry) {
    this.site = site;
    this.url = url;
    this.registry = registry;
  }

  async scrape() {
    return this.registry.get(this.site).scrape(this.url);
  }
}

module.exports = PriceScraper;
