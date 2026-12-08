const AppError = require("../AppError");

// Base class for one website. A subclass only says how to read that site's
// page (`parse`) and, if needed, which headers to send (`headers`).
// Fetching and result checking live here, so every site behaves the same.
//
// Every scraper resolves to: { mrp_price, sale_price, inStock }
class SiteScraper {
  constructor(httpClient) {
    if (new.target === SiteScraper) {
      throw new Error("SiteScraper is abstract; extend it for a specific site");
    }
    this.http = httpClient;
  }

  // Human-readable site name, used in error messages.
  get siteName() {
    throw new Error(`${this.constructor.name} must define siteName`);
  }

  // Extra request headers for this site (optional).
  headers() {
    return {};
  }

  // Turn the response body into { mrp_price, sale_price, inStock }.
  parse(_body) {
    throw new Error(`${this.constructor.name} must implement parse(body)`);
  }

  async scrape(url) {
    const body = await this.http.getText(url, this.headers());
    return this.#validate(this.parse(body));
  }

  #validate({ mrp_price, sale_price, inStock }) {
    if (!Number.isFinite(sale_price)) {
      throw new AppError(
        `Could not read the price from ${this.siteName} (page layout may have changed)`,
        502,
      );
    }
    // No MRP shown (or one below the sale price) -> MRP = sale price,
    // so the model's "sale_price <= mrp_price" rule always holds.
    const mrpOk = Number.isFinite(mrp_price) && mrp_price >= sale_price;
    return {
      mrp_price: mrpOk ? mrp_price : sale_price,
      sale_price,
      inStock: Boolean(inStock),
    };
  }
}

module.exports = SiteScraper;
